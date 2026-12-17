import type { ReactNode } from "react";
import type { MenuNavIcon } from "@/lib/menu/types";

const glyphPaths: Record<MenuNavIcon, ReactNode> = {
  "all-menu": (
    <>
      <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
    </>
  ),
  thali: (
    <>
      <path d="M3.5 16.5h17" />
      <path d="M5 16.5a7 7 0 0 1 14 0" />
      <path d="M12 6.8v2.6M10.3 6.8h3.4" />
      <path d="M4.5 19h15" />
    </>
  ),
  "main-course": (
    <>
      <path d="M5.5 4v5.5a2.5 2.5 0 0 0 5 0V4M8 4v16" />
      <path d="M16.5 4c2 0 2.5 2.4 2.5 5.2 0 1.8-.8 3-2.5 3.3V20" />
      <path d="M4.5 19.5 19.5 4.5" opacity="0" />
    </>
  ),
  breads: (
    <>
      <path d="M5 13c0-3.8 3.1-6.5 7-6.5s7 2.7 7 6.5" />
      <path d="M4.5 13h15v3.2a2.3 2.3 0 0 1-2.3 2.3H6.8a2.3 2.3 0 0 1-2.3-2.3Z" />
      <path d="M9.5 9.8l1.2 1.8M13.5 9.8l1 1.8" />
    </>
  ),
  "rice-biryani": (
    <>
      <path d="M4.5 13.5h15a7.5 7.5 0 0 1-15 0Z" />
      <path d="M6.2 13.5c.8-2.6 3-4 5.8-4s5 1.4 5.8 4" />
      <path d="M9 19.8h6" />
      <path d="M9.5 5.5c0-1 .7-1.6.7-2.2M12 5.2c0-1 .7-1.6.7-2.2M14.5 5.5c0-1 .7-1.6.7-2.2" />
    </>
  ),
  starters: (
    <>
      <path d="M4 17.5 8.5 7.5l4.5 10Z" />
      <path d="M11 17.5 15.2 8.5l4.3 9Z" />
      <circle cx="8.5" cy="14" r="0.6" fill="currentColor" stroke="none" />
      <circle cx="15.2" cy="14.5" r="0.6" fill="currentColor" stroke="none" />
    </>
  ),
  desserts: (
    <>
      <path d="M4.5 13.5h15c-.6 4-3.8 6.5-7.5 6.5s-6.9-2.5-7.5-6.5Z" />
      <circle cx="9.2" cy="11.2" r="2.2" />
      <circle cx="14.6" cy="11.4" r="2" />
      <circle cx="12" cy="8.2" r="1.9" />
    </>
  ),
  beverages: (
    <>
      <path d="M7.5 8.5h9l-1 11.5h-7Z" />
      <path d="M6.8 8.5h10.4" />
      <path d="M12.8 8.5 15.2 4l2.3-.8" />
      <path d="M8.5 13.5h7" />
    </>
  ),
};

export function MenuCategoryIcon({
  icon,
  className = "size-5",
}: {
  icon: MenuNavIcon;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {glyphPaths[icon]}
    </svg>
  );
}

/** Faint radial lotus mandala motif embedded diagonally in category & panel corners. */
export function MandalaWatermark({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 120 120" fill="none" stroke="currentColor" className={className}>
      <circle cx="60" cy="60" r="18" strokeWidth="1" />
      <circle cx="60" cy="60" r="34" strokeWidth="0.9" strokeDasharray="3 3" />
      <circle cx="60" cy="60" r="50" strokeWidth="0.85" />
      {Array.from({ length: 12 }).map((_, idx) => (
        <path
          key={idx}
          d="M60 42 C66 28 66 20 60 12 C54 20 54 28 60 42 Z"
          strokeWidth="0.9"
          transform={`rotate(${idx * 30} 60 60)`}
        />
      ))}
    </svg>
  );
}

/** Standard green pure-vegetarian mark used across Indian pure-veg menus. */
export function PureVegMark({ className = "size-3.5" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      className={className}
    >
      <rect x="1.2" y="1.2" width="13.6" height="13.6" rx="2.6" stroke="#1b7a3d" strokeWidth="1.4" fill="#ffffff" />
      <circle cx="8" cy="8" r="4" fill="#1b7a3d" />
    </svg>
  );
}
