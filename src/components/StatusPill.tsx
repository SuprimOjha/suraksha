import type { ReactNode } from "react";
export default function StatusPill({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "good" | "warn" | "danger" }) {
  return <span className={`status-pill ${tone}`}>{children}</span>;
}