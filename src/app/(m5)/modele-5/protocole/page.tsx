import type { Metadata } from "next";
import { EcranProtocole } from "@/modeles/m5/Protocole";

export const metadata: Metadata = { title: "Protocole de mesure" };

export default function Page() {
  return <EcranProtocole />;
}
