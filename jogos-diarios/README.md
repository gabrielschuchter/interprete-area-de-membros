# Jogos do dia

Quatro jogos diários (Evidência: Prática baseada em evidências, Nutrição, Medicina, Psicologia): um termo por dia, seis tentativas, uma dica do Crivo por tentativa e, no fim, a explicação com referências.

Esta pasta é a fonte do jogo. Ela não faz parte dos workspaces do monorepo: tem React 18, Vite e Vitest próprios e gera um HTML de arquivo único. A área de membros serve esse HTML em `/jogos/partida` (só para quem entrou) e o mostra em `/jogos`, numa moldura da mesma origem.

Primeira versão sem conta e sem ranking: o progresso fica no `localStorage` do aparelho.


## Servidor do jogo

A página não leva o banco. Ela pede a `GET /jogos/partida/api?acao=...` (rota do Next, só para quem entrou) o desafio do dia, a avaliação de cada palpite e, só no fim, a resposta e a explicação. O dia segue o relógio do servidor no fuso de São Paulo, seja qual for o fuso ou a hora do aparelho; dia futuro não abre. Sem banco de dados. O código fica em `src/servidor/` (só `Request` e `Response`) e `npm run levar` gera, além de `jogo-html.ts`, o `partida/api/jogo-api.ts` com o banco dentro. Usa GET porque a prévia "ver como aluno" barra POST fora da Gestão.

## Atualizar o jogo na área

```sh
cd jogos-diarios
npm install
npm test          # testes do motor, do conteúdo e da tela
npm run tipos     # TypeScript
npm run build     # gera dist/index.html
npm run levar     # grava apps/app/app/(authenticated)/jogos/partida/jogo-html.ts
```

## Pastas

| Pasta | O quê |
|---|---|
| `src/motor/` | Regras: cores, acentos, molde do termo, dia de São Paulo, sequência, estatística |
| `src/app/sessao.ts` | Liga tela, salvamento e o dia: retomar partida, gravar palpite, meia-noite |
| `src/persistencia/` | Salvamento no aparelho; o cliente das rotas remotas existe mas está desligado |
| `src/ui/` | Tela em React; tokens em `src/ui/tokens.css` |
| `src/conteudo/banco.json` | Banco de desafios e referências (gerado por `scripts/montar-banco.py` a partir do pacote de conteúdo, que não está neste repositório) |
| `tools/crivo_svg.py` | Gera o contorno com pelagem do Crivo usado em `src/ui/icones.tsx` |

## Dentro da área

- Rodando numa moldura, o jogo não mexe no histórico do navegador (o voltar da página de fora não troca de jogo nem recarrega).
- Com `?menu=1` e dentro de moldura, aparece um botão de menu antes do brasão; ele manda `{ fonte: "interprete-jogos", tipo: "abrir-menu" }` à página de fora, que só aceita a mensagem da própria moldura e origem.
