import type { Metadata } from "next";
import { EcranComparer } from "@/modeles/m5/Comparer";

export const metadata: Metadata = { title: "Comparer" };

export default function Page() {
  return <EcranComparer />;
}
