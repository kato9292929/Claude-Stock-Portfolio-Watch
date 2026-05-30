// Reusable rich-gold glowing wordmark/text. Wraps children in the shared
// `.gold-glow` gradient-clip treatment, with optional subtle shimmer.

import { type ElementType, type ReactNode } from "react";

export default function GoldGlow({
  children,
  as: Tag = "span",
  animated = false,
  className = "",
}: {
  children: ReactNode;
  as?: ElementType;
  animated?: boolean;
  className?: string;
}) {
  return (
    <Tag
      className={`gold-glow ${animated ? "gold-glow-animated" : ""} ${className}`.trim()}
    >
      {children}
    </Tag>
  );
}
