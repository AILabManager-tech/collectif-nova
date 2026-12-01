import type { Metadata } from "next";
import { EcranSoumettre } from "@/modeles/m5/Soumettre";

export const metadata: Metadata = { title: "Soumettre une mesure" };

export default function Page() {
  return <EcranSoumettre />;
}
