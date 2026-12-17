import Link from "next/link";
import type { ComponentProps } from "react";

export function Button({ className = "", ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={`inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-saffron px-6 text-[13px] font-semibold text-brand shadow-[0_4px_14px_rgb(255_210_51/0.3)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-saffron-hover ${className}`}
      {...props}
    />
  );
}
