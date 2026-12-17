import type { ComponentProps } from "react";

export function SectionHeading({ className = "", ...props }: ComponentProps<"h2">) {
  return (
    <h2
      className={`font-display text-[clamp(20px,2.1vw,23px)] xl:text-[26px] font-extrabold uppercase leading-[0.98] tracking-[-0.015em] text-ink ${className}`}
      {...props}
    />
  );
}
