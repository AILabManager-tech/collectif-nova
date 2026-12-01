import type { Metadata } from "next";
import { EcranMesures } from "@/modeles/m5/Mesures";

export const metadata: Metadata = { title: "Mesures" };

export default function Page() {
  return <EcranMesures />;
}
