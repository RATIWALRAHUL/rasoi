import { Icon } from "@/components/ui/Icon";

/**
 * Jaipur delivery route preview map (dummy street grid pending live Maps integration).
 * Shows the restaurant dispatch point, live courier scooter marker, and customer destination pin.
 */
export function ProfileRouteMap({
  destinationLabel,
}: {
  destinationLabel: string;
}) {
  return (
    <div
      aria-label={`Delivery route preview map toward ${destinationLabel}`}
      className="relative min-h-[196px] overflow-hidden rounded-xl border border-border bg-[#f4ece0]"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 320 200"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 size-full"
      >
        <rect width="320" height="200" fill="#f3ebe0" />
        {/* Parks and city blocks */}
        <rect x="20" y="20" width="60" height="44" rx="6" fill="#e8dfd2" />
        <rect x="180" y="18" width="90" height="46" rx="6" fill="#e4ead5" />
        <rect x="24" y="120" width="70" height="58" rx="6" fill="#e8dfd2" />
        <rect x="195" y="114" width="92" height="56" rx="6" fill="#e8dfd2" />

        {/* Street network */}
        <g stroke="#fffdf9" strokeWidth="7" strokeLinecap="round">
          <path d="M-10 48 L330 76" />
          <path d="M-10 118 L330 92" />
          <path d="M-10 165 L330 148" />
          <path d="M84 -10 L62 210" />
          <path d="M168 -10 L146 210" />
          <path d="M254 -10 L276 210" />
        </g>

        {/* Subtle main avenue */}
        <path d="M-10 82 L330 62" stroke="#f7e3a4" strokeWidth="5.5" fill="none" />

        {/* Delivery route path */}
        <path
          d="M72 152 L116 144 L132 104 L234 94"
          fill="none"
          stroke="#2d1612"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M234 94 L244 74"
          fill="none"
          stroke="#e85d22"
          strokeWidth="3"
          strokeDasharray="4 4"
          strokeLinecap="round"
        />

        {/* Origin dot */}
        <circle cx="72" cy="152" r="5" fill="#fffdf9" stroke="#2d1612" strokeWidth="2.5" />
      </svg>

      {/* Moving courier marker */}
      <div
        aria-hidden="true"
        className="absolute left-[18%] bottom-[22%] flex items-center gap-1 rounded-full border border-border bg-saffron px-2.5 py-1 text-[10px] font-bold text-brand shadow-card"
      >
        <Icon name="bike" className="size-3.5" />
        <span>Kitchen</span>
      </div>

      {/* Live scooter mid-route */}
      <div
        aria-hidden="true"
        className="absolute left-[46%] top-[44%] grid size-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-white bg-brand text-saffron shadow-md"
      >
        <Icon name="bike" className="size-4" />
      </div>

      {/* Destination pin */}
      <div className="absolute right-[13%] top-[24%] flex flex-col items-center">
        <span className="mb-0.5 rounded-full bg-white/95 px-2 py-0.5 text-[9.5px] font-extrabold text-ink shadow-xs">
          {destinationLabel}
        </span>
        <span
          aria-hidden="true"
          className="grid size-7 place-items-center rounded-full border-2 border-white bg-[#e85d22] text-white shadow-md"
        >
          <Icon name="pin" className="size-3.5" />
        </span>
      </div>

      <span className="absolute bottom-2 right-2 rounded-full bg-white/90 px-2 py-0.5 text-[9.5px] font-semibold text-body/80 shadow-2xs">
        Route Preview
      </span>
    </div>
  );
}
