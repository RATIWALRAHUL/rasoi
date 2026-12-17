import type { ReactNode } from "react";

const paths = {
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m20 20-4.2-4.2" />
    </>
  ),
  heart: (
    <path d="M12 20.4s-6.8-4.4-9.1-8.7A5.1 5.1 0 0 1 12 6.4a5.1 5.1 0 0 1 9.1 5.3c-2.3 4.3-9.1 8.7-9.1 8.7z" />
  ),
  cart: (
    <>
      <path d="M2.5 4h2.1l2.3 10.5h10.2l2.1-7.5H6.2" />
      <circle cx="9.2" cy="19.2" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="16.5" cy="19.2" r="1.1" fill="currentColor" stroke="none" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8.2" r="3.6" />
      <path d="M4.8 20.2c0-3.6 3.2-5.4 7.2-5.4s7.2 1.8 7.2 5.4" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s6.2-5.8 6.2-10.3a6.2 6.2 0 0 0-12.4 0C5.8 15.2 12 21 12 21z" />
      <circle cx="12" cy="10.5" r="2.2" />
    </>
  ),
  leaf: (
    <>
      <path d="M5 19C5 10 11.5 5 19.5 5c0 8.5-5 14-14.5 14z" />
      <path d="M5 19c3-4.5 6.5-7.5 10.5-9.5" />
    </>
  ),
  hat: (
    <>
      <path d="M7.2 13.5a3.8 3.8 0 1 1 1.4-7.3 4 4 0 0 1 6.8 0 3.8 3.8 0 1 1 1.4 7.3V18H7.2z" />
      <path d="M7.2 16h9.6" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8.5" r="2.7" />
      <path d="M3.8 19.2c0-3.1 2.3-4.6 5.2-4.6s5.2 1.5 5.2 4.6" />
      <circle cx="16.4" cy="9.2" r="2.2" />
      <path d="M16.4 14.3c2.3 0 3.8 1.2 3.8 3.7" />
    </>
  ),
  store: (
    <>
      <path d="M4 9.2 5.5 4.8h13L20 9.2" />
      <path d="M4.5 9.2v10h15v-10M4 9.2h16M9.4 19.2v-5.5h5.2v5.5" />
    </>
  ),
  cloche: (
    <>
      <path d="M3.5 16.8h17" />
      <path d="M5.2 16.8a6.8 6.8 0 0 1 13.6 0" />
      <path d="M12 7.2V9.8M10.2 7.2h3.6" />
    </>
  ),
  "chevron-down": <path d="m6.5 9.5 5.5 5 5.5-5" />,
  "chevron-left": <path d="m14.5 6.5-5.5 5.5 5.5 5.5" />,
  "chevron-right": <path d="m9.5 6.5 5.5 5.5-5.5 5.5" />,
  arrow: <path d="M5 12h13.5M13.5 7l5 5-5 5" />,
  "arrow-up-right": <path d="M7 17 17 7M9 7h8v8" />,
  mail: (
    <>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2.5" />
      <path d="m4.2 6.8 7.8 5.8 7.8-5.8" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="9.5" rx="2.5" />
      <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
      <circle cx="12" cy="15.2" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  phone: (
    <path d="M6.6 4.2h3.1l1.4 3.6-1.9 1.5a13.2 13.2 0 0 0 5.5 5.5l1.5-1.9 3.6 1.4v3.1a2 2 0 0 1-2.1 2A14.5 14.5 0 0 1 4.6 6.3a2 2 0 0 1 2-2.1z" />
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5v4.8l3.2 2" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12s3.4-6 9.5-6 9.5 6 9.5 6-3.4 6-9.5 6-9.5-6-9.5-6z" />
      <circle cx="12" cy="12" r="2.6" />
    </>
  ),
  "eye-off": (
    <>
      <path d="M17.9 17.9A10.6 10.6 0 0 1 12 19.5C5.9 19.5 2.5 12 2.5 12a18 18 0 0 1 5.1-5.9M9.9 5.3A9.4 9.4 0 0 1 12 4.5c6.1 0 9.5 7.5 9.5 7.5a18.2 18.2 0 0 1-2.5 3.6" />
      <path d="M14.1 14.1a3 3 0 0 1-4.2-4.2" />
      <path d="m3 3 18 18" />
    </>
  ),
  close: <path d="M18 6 6 18M6 6l12 12" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  minus: <path d="M5 12h14" />,
  plus: <path d="M12 5v14M5 12h14" />,
  trash: (
    <>
      <path d="M4.5 7h15M9.5 4.2h5M8 7v11.5a1.5 1.5 0 0 0 1.5 1.5h5A1.5 1.5 0 0 0 16 18.5V7" />
      <path d="M10.5 10.5v5.2M13.5 10.5v5.2" />
    </>
  ),
  pencil: (
    <>
      <path d="M15.2 5.2 18.8 8.8 8.6 19H5v-3.6Z" />
      <path d="m13 7.4 3.6 3.6" />
    </>
  ),
  history: (
    <>
      <path d="M4 12a8 8 0 1 0 2.3-5.6L4 8.7" />
      <path d="M4 4.5v4.2h4.2" />
      <path d="M12 8v4.2l2.8 1.7" />
    </>
  ),
  bike: (
    <>
      <circle cx="6.2" cy="16.5" r="2.6" />
      <circle cx="17.8" cy="16.5" r="2.6" />
      <path d="M6.2 16.5H12l2.2-6h2.8M11 10.5h3.2M15.5 6.5h2.2l1.1 4M4.5 11.5h4.2l1.3 2H5z" />
    </>
  ),
  wallet: (
    <>
      <rect x="3.5" y="6" width="17" height="12.5" rx="2.5" />
      <path d="M15.5 11h5v3h-5a1.5 1.5 0 0 1 0-3z" />
      <path d="M6 6V4.8a1 1 0 0 1 1-1h10" />
    </>
  ),
  star: (
    <path d="m12 3.8 2.5 5.1 5.6.8-4.1 4 .9 5.6-4.9-2.6-4.9 2.6.9-5.6-4.1-4 5.6-.8Z" />
  ),
  logout: (
    <>
      <path d="M10 5H6.5A2 2 0 0 0 4.5 7v10a2 2 0 0 0 2 2H10" />
      <path d="M15.5 8.5 19.5 12l-4 3.5M10 12h9.2" />
    </>
  ),
  receipt: (
    <>
      <path d="M6 4h12v16l-2.2-1.4-1.9 1.4-1.9-1.4-1.9 1.4-1.9-1.4L6 20Z" />
      <path d="M9 8.5h6M9 12h6M9 15.5h4" />
    </>
  ),
  refresh: (
    <>
      <path d="M19.2 10A7.5 7.5 0 0 0 6.5 6.8L4.5 9M4.8 14A7.5 7.5 0 0 0 17.5 17.2l2-2.2" />
      <path d="M4.5 5v4h4M19.5 19v-4h-4" />
    </>
  ),
  compass: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2" />
      <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
    </>
  ),
  crown: (
    <path
      d="M3.5 17.5h17l1-9.5-5 4-4.5-6-4.5 6-5-4 1 9.5z"
      fill="currentColor"
      stroke="none"
    />
  ),
  diamond: (
    <>
      <path d="M6.2 4.8h11.6L21 9.8 12 19.6 3 9.8Z" />
      <path d="M3.3 9.8h17.4M8.5 4.8l3.5 14.8M15.5 4.8 12 19.6" strokeWidth="1.4" />
    </>
  ),
  rosette: (
    <>
      <circle cx="12" cy="10" r="5.5" />
      <path d="m9.5 10 1.8 1.8 3.2-3.4" />
      <path d="m9.2 14.8-1.4 5 4.2-2 4.2 2-1.4-5" />
    </>
  ),
  copy: (
    <>
      <rect x="9" y="9" width="11" height="11" rx="2.2" />
      <path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5V4.5A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5" />
    </>
  ),
  bookmark: (
    <path d="M6.5 4.5A1.5 1.5 0 0 1 8 3h8a1.5 1.5 0 0 1 1.5 1.5v16l-5.5-3.4-5.5 3.4Z" />
  ),
  "trending-up": (
    <>
      <path d="m3.5 16.5 6-6 4 4 7-7" />
      <path d="M15.5 7.5h5v5" />
    </>
  ),
  briefcase: (
    <>
      <rect x="3.5" y="7" width="17" height="12.5" rx="2.2" />
      <path d="M9 7V5.2A1.2 1.2 0 0 1 10.2 4h3.6A1.2 1.2 0 0 1 15 5.2V7" />
      <path d="M3.5 12h17" />
    </>
  ),
  upload: (
    <>
      <path d="M12 15V4.5" />
      <path d="m7.5 9 4.5-4.5L16.5 9" />
      <path d="M4.5 15.5v2.5A2 2 0 0 0 6.5 20h11a2 2 0 0 0 2-2v-2.5" />
    </>
  ),
  play: (
    <polygon points="7.5 5.5 18.5 12 7.5 18.5 7.5 5.5" />
  ),
  "message-circle": (
    <path d="M20 11.5a7.5 7.5 0 0 1-11.2 6.5L4.5 19.5l1.3-4A7.5 7.5 0 1 1 20 11.5Z" />
  ),
  instagram: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="4.5" />
      <circle cx="12" cy="12" r="3.6" />
      <circle cx="16.8" cy="7.2" r="0.9" fill="currentColor" stroke="none" />
    </>
  ),
  facebook: (
    <path
      d="M14.2 8.2h2V5h-2.5c-2.6 0-3.7 1.5-3.7 3.8V11H8v3h2v6h3.2v-6h2.6l.5-3h-3.1V9.1c0-.6.3-.9 1-.9z"
      fill="currentColor"
      stroke="none"
    />
  ),
  youtube: (
    <>
      <rect x="3" y="6" width="18" height="12" rx="3.5" fill="currentColor" stroke="none" />
      <path d="m10.5 9.5 4.8 2.5-4.8 2.5z" fill="#402117" stroke="none" />
    </>
  ),
  pinterest: (
    <path
      d="M12 4a8 8 0 0 0-2.9 15.4c0-.6.1-1.4.3-2l1-4.1s-.2-.5-.2-1.2c0-1.1.7-2 1.5-2 .7 0 1 .5 1 1.2 0 .7-.5 1.8-.7 2.8-.2.8.4 1.5 1.2 1.5 1.5 0 2.5-1.9 2.5-4.1 0-1.7-1.1-3-3.2-3-2.3 0-3.7 1.7-3.7 3.6 0 .6.2 1.1.5 1.5.1.1.1.2.1.3l-.2.7c0 .2-.1.2-.3.1-1-.4-1.5-1.5-1.5-2.8 0-2.1 1.7-4.5 5.1-4.5 2.7 0 4.5 2 4.5 4.2 0 2.8-1.6 4.9-3.9 4.9-.8 0-1.5-.4-1.8-.9l-.5 1.9c-.2.7-.6 1.5-1 2A8 8 0 1 0 12 4z"
      fill="currentColor"
      stroke="none"
    />
  ),
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof paths;

export function Icon({
  name,
  className = "size-4",
  filled = false,
}: {
  name: IconName;
  className?: string;
  filled?: boolean;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={className}
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}
