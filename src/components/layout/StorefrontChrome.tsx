"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function StorefrontChrome({
  header,
  footer,
  children,
}: {
  header: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) {
    return <>{children}</>;
  }

  return (
    <>
      {header}
      <div className="flex flex-1 flex-col xl:pb-6">{children}</div>
      {footer}
    </>
  );
}
