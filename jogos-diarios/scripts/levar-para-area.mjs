// Leva o jogo para a área de membros, em dois módulos TypeScript que vão junto com o servidor,
// sem depender de ler arquivo em tempo de execução:
// - a página pronta (dist/index.html, um arquivo só), servida em /jogos/partida;
// - o serviço do jogo (src/servidor/, com o banco dentro), servido em /jogos/partida/api.
// A página não leva o banco: pergunta ao serviço o desafio do dia e a avaliação de cada palpite,
// e o dia segue o relógio do servidor no fuso de São Paulo.
//
// Uso, dentro de jogos-diarios/: npm install && npm run build && npm run levar
// O teste testes/api-http.test.ts confere se o serviço levado está em dia com as fontes.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { assinaturaDasFontes } from "./assinatura-api.mjs";

const aqui = dirname(fileURLToPath(import.meta.url));
const raiz = join(aqui, "..");
const partida = join(raiz, "..", "apps", "app", "app", "(authenticated)", "jogos", "partida");

const pagina = readFileSync(join(raiz, "dist", "index.html"), "utf8");
writeFileSync(
  join(partida, "jogo-html.ts"),
  `// Gerado por jogos-diarios/scripts/levar-para-area.mjs. Não editar à mão.
// Fonte: jogos-diarios/ (npm run build && npm run levar).
export const jogoHtml = ${JSON.stringify(pagina)};
`,
);

const r = await build({
  stdin: {
    contents: 'import { tratadorDoJogo } from "./src/servidor/jogo";\nexport const tratar = tratadorDoJogo();\n',
    resolveDir: raiz,
    loader: "ts",
    sourcefile: "servico-da-area.ts",
  },
  bundle: true,
  format: "esm",
  platform: "neutral",
  target: "es2022",
  write: false,
  legalComments: "none",
});
writeFileSync(
  join(partida, "api", "jogo-api.ts"),
  `// Gerado por jogos-diarios/scripts/levar-para-area.mjs. Não editar à mão.
// fontes: ${assinaturaDasFontes(raiz)}
// @ts-nocheck
${r.outputFiles[0].text}`,
);
console.log(
  `Jogo levado para a área de membros: página ${Math.round(pagina.length / 1024)} KB, serviço ${Math.round(r.outputFiles[0].text.length / 1024)} KB.`,
);
