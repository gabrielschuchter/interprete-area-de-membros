import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { tratar } from "./jogo-api";

export const dynamic = "force-dynamic";

/**
 * Serviço do jogo (fonte em jogos-diarios/src/servidor/). A página em /jogos/partida não leva o
 * banco: pede aqui o desafio do dia, a avaliação de cada palpite e, no fim, a resposta. O dia
 * segue o relógio do servidor no fuso de São Paulo, seja qual for a hora do aparelho. Só leitura,
 * sem banco de dados; GET para funcionar também na prévia "ver como aluno".
 */
export const GET = async (request: Request) => {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json(
      { error: "Não autenticado" },
      { status: 401, headers: { "Cache-Control": "private, no-store" } }
    );
  }
  return tratar(request);
};
