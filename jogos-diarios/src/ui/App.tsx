// Raiz da tela (plano visual, seção 2). Sem página de início: o endereço vazio abre o primeiro
// jogo ainda não terminado hoje, na ordem Evidência, Nutrição, Medicina, Psicologia.
// "#pbe", "#nutricao"... abrem um jogo direto. As folhas entram no histórico, então o voltar
// do Android fecha a folha em vez de sair da página.
import { useCallback, useEffect, useRef, useState } from "react";
import type { Sessao } from "../app/sessao";
import { dataSP } from "../motor/dia";
import { JOGOS, type JogoId } from "../motor/tipos";
import { Abertura, chaveAbertura } from "./Abertura";
import { ComoJogar, Estatisticas, Importar, type QualFolha } from "./Folhas";
import { JogosDoDia } from "./JogosDoDia";
import { useModoDaTela } from "./layout";
import { TelaJogo } from "./TelaJogo";
import { ORDEM } from "./textos";

function rotaDoEndereco(): JogoId | null {
  const h = (typeof location !== "undefined" ? location.hash : "").replace(/^#\/?/, "");
  return (JOGOS as readonly string[]).includes(h) ? (h as JogoId) : null;
}

function primeiroAberto(sessao: Sessao): JogoId {
  return (
    ORDEM.find((j) => {
      const s = sessao.resumoDeHoje(j).status;
      return s === "novo" || s === "jogando";
    }) ?? "pbe"
  );
}

// Dentro de um iframe (o artefato publicado, a área de membros), mexer no histórico mexe no
// histórico da página de fora: o voltar pode recarregar o jogo ou trocar de jogo sozinho.
// Lá as janelas e a troca de jogo vivem só no estado da tela.
function podeUsarHistorico(): boolean {
  try {
    return typeof window !== "undefined" && typeof history !== "undefined" && window.top === window.self;
  } catch {
    return false;
  }
}

function jaViuAberturaHoje(agora: Date): boolean {
  try {
    return localStorage.getItem(chaveAbertura(dataSP(agora))) === "1";
  } catch {
    return true;
  }
}

export function App({
  sessao,
  agora = () => new Date(),
  abertura = true,
}: {
  sessao: Sessao;
  agora?: () => Date;
  abertura?: boolean;
}) {
  useModoDaTela();
  const [rota, setRota] = useState<JogoId>(() => rotaDoEndereco() ?? primeiroAberto(sessao));
  const [folha, setFolha] = useState<QualFolha>(null);
  const [altoContraste, setAltoContraste] = useState(() => sessao.preferencias().altoContraste);
  const [versaoConta, setVersaoConta] = useState(0); // reabre o jogo quando a conta muda
  const [, setTique] = useState(0);
  const [mostrarAbertura, setMostrarAbertura] = useState(() => abertura && !jaViuAberturaHoje(agora()));
  const [historico] = useState(podeUsarHistorico);
  // Jogo escolhido na folha enquanto o voltar ainda fecha a folha: aplicado no popstate.
  const pendente = useRef<JogoId | null>(null);

  // Endereço trocado à mão ou pelo voltar.
  useEffect(() => {
    const f = () => {
      const r = rotaDoEndereco();
      if (r) setRota(r);
    };
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);

  // Folha aberta ocupa uma entrada no histórico; o voltar a fecha.
  useEffect(() => {
    const f = () => {
      setFolha(null);
      const j = pendente.current;
      if (j) {
        pendente.current = null;
        trocarEndereco(j);
        setRota(j);
      }
    };
    window.addEventListener("popstate", f);
    return () => window.removeEventListener("popstate", f);
  }, []);

  const abrirFolha = useCallback((f: Exclude<QualFolha, null>) => {
    setFolha((atual) => {
      if (atual === null && historico) {
        try {
          history.pushState({ folha: f }, "");
        } catch {
          /* sem histórico: a folha abre do mesmo jeito */
        }
      }
      return f;
    });
  }, [historico]);

  const naFolhaDoHistorico = () => {
    if (!historico) return false;
    const st = history.state as { folha?: string } | null;
    return Boolean(st?.folha);
  };

  const fechar = useCallback(() => {
    if (naFolhaDoHistorico()) history.back();
    else setFolha(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [historico]);

  function trocarEndereco(j: JogoId) {
    if (!historico) return;
    try {
      history.replaceState(history.state, "", `#${j}`);
    } catch {
      /* ambiente sem endereço */
    }
  }

  // Primeira visita: Como jogar abre sozinho uma vez (E26), depois da abertura.
  useEffect(() => {
    if (mostrarAbertura) return;
    const pref = sessao.preferencias();
    if (!pref.viuComoJogar) {
      sessao.gravarPreferencias({ viuComoJogar: true });
      if (sessao.resumoDeHoje(rota).status === "novo") abrirFolha("ajuda");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mostrarAbertura]);

  useEffect(() => {
    document.documentElement.classList.toggle("alto-contraste", altoContraste);
  }, [altoContraste]);

  const irPara = useCallback((j: JogoId) => {
    trocarEndereco(j);
    setRota(j);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [historico]);

  const escolher = (j: JogoId) => {
    // Com a folha no histórico, o voltar a fecha e o popstate troca o jogo depois, já na entrada
    // certa; trocar antes faria o voltar trazer o endereço do jogo anterior de volta.
    if (naFolhaDoHistorico()) {
      pendente.current = j;
      history.back();
      return;
    }
    setFolha(null);
    irPara(j);
  };

  const entrar = () => {
    const quantas = sessao.partidasParaImportar();
    sessao.entrar();
    setVersaoConta((v) => v + 1);
    if (quantas > 0) {
      if (folha) setFolha("importar");
      else abrirFolha("importar");
    } else fechar();
  };
  const sair = () => {
    sessao.sair();
    setVersaoConta((v) => v + 1);
    fechar();
  };

  return (
    <>
      <TelaJogo
        key={`${rota}-${versaoConta}`}
        sessao={sessao}
        jogo={rota}
        versao={versaoConta}
        abrirFolha={abrirFolha}
        irPara={irPara}
        aoEntrar={entrar}
        agora={agora}
        aoTerminar={() => setTique((t) => t + 1)}
      />
      {folha === "ajuda" && <ComoJogar fechar={fechar} altoContraste={altoContraste} />}
      {folha === "numeros" && <Estatisticas fechar={fechar} sessao={sessao} jogo={rota} agora={agora} />}
      {folha === "jogos" && (
        <JogosDoDia
          fechar={fechar}
          sessao={sessao}
          agora={agora}
          atual={rota}
          escolher={escolher}
          altoContraste={altoContraste}
          mudarContraste={(v) => {
            setAltoContraste(v);
            sessao.gravarPreferencias({ altoContraste: v });
          }}
          comoJogar={() => setFolha("ajuda")}
        />
      )}
      {folha === "importar" && (
        <Importar
          fechar={() => {
            fechar();
            setVersaoConta((v) => v + 1);
          }}
          quantas={sessao.partidasParaImportar()}
          importar={() => sessao.importar()}
        />
      )}
      {mostrarAbertura && (
        <Abertura
          aoSair={() => {
            try {
              localStorage.setItem(chaveAbertura(dataSP(agora())), "1");
            } catch {
              /* sem armazenamento: aparece de novo, sem problema */
            }
            setMostrarAbertura(false);
          }}
        />
      )}
    </>
  );
}
