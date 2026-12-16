import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { jogoHtml } from "./jogo-html";

export const dynamic = "force-dynamic";

/**
 * A página do jogo, um HTML só (fonte em jogos-diarios/). Fica fora de public/ para só quem
 * entrou na área abrir. A página /jogos a mostra numa moldura da mesma origem; o progresso
 * fica no aparelho (primeira versão sem conta e sem ranking).
 */
export const GET = async () => {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json(
      { error: "Não autenticado" },
      { status: 401, headers: { "Cache-Control": "private, no-store" } }
    );
  }
  return new NextResponse(jogoHtml, {
    headers: {
      "Cache-Control": "private, no-cache",
      "Content-Type": "text/html; charset=utf-8",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
};
