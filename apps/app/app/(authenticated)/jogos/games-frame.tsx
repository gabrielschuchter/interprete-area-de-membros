"use client";

import { useSidebar } from "@repo/design-system/components/ui/sidebar";
import { useEffect, useRef } from "react";

/** Pedido que o jogo manda quando o botão de menu dele é tocado. */
const isOpenMenuRequest = (data: unknown) =>
  typeof data === "object" &&
  data !== null &&
  (data as { fonte?: unknown }).fonte === "interprete-jogos" &&
  (data as { tipo?: unknown }).tipo === "abrir-menu";

/**
 * O jogo ocupa a tela inteira. A barra lateral da área fica recolhida; o botão de menu do
 * jogo pede para abri-la, e só mensagens desta mesma moldura e origem são aceitas.
 */
export const GamesFrame = () => {
  const frame = useRef<HTMLIFrameElement>(null);
  const { isMobile, setOpen, setOpenMobile } = useSidebar();

  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (
        event.origin !== window.location.origin ||
        event.source !== frame.current?.contentWindow ||
        !isOpenMenuRequest(event.data)
      ) {
        return;
      }
      if (isMobile) {
        setOpenMobile(true);
      } else {
        setOpen(true);
      }
    };
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, [isMobile, setOpen, setOpenMobile]);

  return (
    <div className="flex min-h-0 flex-1">
      <iframe
        className="block h-svh w-full border-0"
        ref={frame}
        src="/jogos/partida?menu=1"
        title="Jogos do dia"
      />
    </div>
  );
};
