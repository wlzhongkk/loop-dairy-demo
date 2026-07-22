import type { ReactNode } from "react";

export type ProductBadgeTone = "confirmed" | "proposed" | "assumption" | "sample";

export function ProductBadge({
  tone = "sample",
  children,
}: {
  tone?: ProductBadgeTone;
  children: ReactNode;
}) {
  return <span className={`product-badge product-badge--${tone}`}>{children}</span>;
}
