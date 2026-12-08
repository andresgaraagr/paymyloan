import type { Metadata } from "next";

// Vista previa sin enlazar desde ningun menu: fuera de buscadores.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function CommitmentPreviewLayout({ children }: { children: React.ReactNode }) {
  return children;
}
