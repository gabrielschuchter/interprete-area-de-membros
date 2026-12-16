import {
  SidebarProvider,
  useSidebar,
} from "@repo/design-system/components/ui/sidebar";
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GamesFrame } from "./games-frame";

vi.mock("@repo/design-system/hooks/use-mobile", () => ({
  useIsMobile: () => false,
}));

const State = () => {
  const { open } = useSidebar();
  return <output data-testid="open">{String(open)}</output>;
};

const renderFrame = () =>
  render(
    <SidebarProvider defaultOpen={false}>
      <GamesFrame />
      <State />
    </SidebarProvider>
  );

const send = (
  data: unknown,
  source: MessageEventSource | null,
  origin = window.location.origin
) =>
  act(() => {
    window.dispatchEvent(new MessageEvent("message", { data, origin, source }));
  });

describe("GamesFrame", () => {
  afterEach(cleanup);

  it("mostra o jogo numa moldura da própria área, com o botão de menu ligado", () => {
    renderFrame();
    const frame = screen.getByTitle("Jogos do dia") as HTMLIFrameElement;
    expect(frame.getAttribute("src")).toBe("/jogos/partida?menu=1");
  });

  it("abre a barra lateral quando o jogo pede", () => {
    renderFrame();
    const frame = screen.getByTitle("Jogos do dia") as HTMLIFrameElement;
    send(
      { fonte: "interprete-jogos", tipo: "abrir-menu" },
      frame.contentWindow
    );
    expect(screen.getByTestId("open").textContent).toBe("true");
  });

  it("ignora mensagens de outra origem ou de outra janela", () => {
    renderFrame();
    const frame = screen.getByTitle("Jogos do dia") as HTMLIFrameElement;
    send(
      { fonte: "interprete-jogos", tipo: "abrir-menu" },
      frame.contentWindow,
      "https://exemplo.invalid"
    );
    send({ fonte: "interprete-jogos", tipo: "abrir-menu" }, window);
    send({ fonte: "outro", tipo: "abrir-menu" }, frame.contentWindow);
    expect(screen.getByTestId("open").textContent).toBe("false");
  });
});
