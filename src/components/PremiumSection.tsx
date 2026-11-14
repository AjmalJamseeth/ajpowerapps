"use client";

import { ReactNode } from "react";

// Extra inputs for a calculator (formerly an "Advanced" tier). Every section
// is open to every visitor; the component only keeps the section layout.
export default function PremiumSection({
  title,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <div className="relative rounded-xl border border-border bg-surface p-6">
      <h2 className="text-base font-semibold text-foreground">{title}</h2>
      <div className="mt-4 grid grid-cols-2 gap-4">{children}</div>
    </div>
  );
}
