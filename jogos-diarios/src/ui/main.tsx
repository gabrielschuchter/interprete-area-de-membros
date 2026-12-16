// Monta a página: servidor local (no protótipo o "servidor" roda no navegador), armazenamento
// do aparelho, "nuvem" simulada e a tela.
import { createRoot } from "react-dom/client";
import { Sessao } from "../app/sessao";
import bancoJson from "virtual:banco-pagina";
import { ServidorLocal } from "../motor/servidor";
import type { Banco } from "../motor/tipos";
import { ArmazenamentoNavegador } from "../persistencia/armazenamento";
import { CHAVE } from "../persistencia/formato";
import { App } from "./App";
import "./tokens.css";
import "./estilos.css";

/** Dia do #1. Escolhido para o protótipo começar no dia em que foi feito. */
export const LANCAMENTO = "2026-12-16";

const banco = bancoJson as unknown as Banco;
const api = new ServidorLocal({ banco, lancamento: LANCAMENTO });
const sessao = new Sessao(api, new ArmazenamentoNavegador(CHAVE), new ArmazenamentoNavegador(`${CHAVE}.conta-simulada`));

createRoot(document.getElementById("raiz")!).render(<App sessao={sessao} />);
