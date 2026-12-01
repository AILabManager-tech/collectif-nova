import type { Metadata } from "next";
import { EcranCalculateur } from "@/modeles/m5/Calculateur";

export const metadata: Metadata = { title: "Calculateur de mémoire" };

export default function Page() {
  return <EcranCalculateur />;
}
