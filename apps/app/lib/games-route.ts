/**
 * Jogos do dia. O jogo ocupa a tela inteira: cabeçalho e abas da área saem de cena e a barra
 * lateral fica recolhida como gaveta, aberta pelo botão de menu do próprio jogo.
 */
export const gamesPath = "/jogos";

export const isGamesRoute = (pathname: string) =>
  pathname === gamesPath || pathname.startsWith(`${gamesPath}/`);
