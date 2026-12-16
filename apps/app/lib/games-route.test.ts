import { describe, expect, it } from "vitest";
import { isGamesRoute } from "./games-route";

describe("isGamesRoute", () => {
  it("reconhece a página dos jogos e o que fica dentro dela", () => {
    expect(isGamesRoute("/jogos")).toBe(true);
    expect(isGamesRoute("/jogos/partida")).toBe(true);
  });

  it("não confunde outras rotas", () => {
    expect(isGamesRoute("/")).toBe(false);
    expect(isGamesRoute("/jogosx")).toBe(false);
    expect(isGamesRoute("/comunidade/jogos")).toBe(false);
  });
});
