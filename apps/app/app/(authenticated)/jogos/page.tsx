import type { Metadata } from "next";
import { GamesFrame } from "./games-frame";

export const metadata: Metadata = { title: "Jogos | Interprete" };

export default function GamesPage() {
  return <GamesFrame />;
}
