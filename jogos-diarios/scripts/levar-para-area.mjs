// Leva a página pronta do jogo (dist/index.html, um arquivo só) para a área de membros.
// A rota /jogos/partida serve esse HTML só para quem entrou; ele vira um módulo TypeScript
// para ir junto com o servidor, sem depender de ler arquivo em tempo de execução.
//
// Uso, dentro de jogos-diarios/: npm install && npm run build && npm run levar
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const aqui = dirname(fileURLToPath(import.meta.url));
const pagina = readFileSync(join(aqui, "..", "dist", "index.html"), "utf8");
const destino = join(aqui, "..", "..", "apps", "app", "app", "(authenticated)", "jogos", "partida", "jogo-html.ts");

const modulo = `// Gerado por jogos-diarios/scripts/levar-para-area.mjs. Não editar à mão.
// Fonte: jogos-diarios/ (npm run build && npm run levar).
export const jogoHtml = ${JSON.stringify(pagina)};
`;
writeFileSync(destino, modulo);
console.log(`Página do jogo levada para a área de membros (${Math.round(pagina.length / 1024)} KB).`);
