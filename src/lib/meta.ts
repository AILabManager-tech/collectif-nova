import type { Metadata } from "next";

/** Site d'essai au contenu fictif : jamais indexé. Pour réindexer, changer cette ligne. */
export const ROBOTS: Metadata["robots"] = { index: false, follow: false };
