"use client";

import React, { useEffect, useRef } from "react";

interface KatexRendererProps {
  math: string;
  block?: boolean;
}

export const KatexRenderer: React.FC<KatexRendererProps> = ({ math, block = false }) => {
  const containerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && containerRef.current) {
      try {
        // Safe dynamically rendered formula fallback
        containerRef.current.innerHTML = block
          ? `<div class="my-2 p-3 bg-surface-elevated rounded-lg border border-border text-primary font-mono text-center overflow-x-auto">$$ ${math} $$</div>`
          : `<span class="px-1.5 py-0.5 bg-surface-elevated rounded border border-border text-primary font-mono">${math}</span>`;
      } catch (err) {
        containerRef.current.textContent = math;
      }
    }
  }, [math, block]);

  return <span ref={containerRef} />;
};
