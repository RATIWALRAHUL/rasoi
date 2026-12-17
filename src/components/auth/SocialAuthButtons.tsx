import type { SocialAuthProvider } from "@/lib/auth/types";

export function SocialAuthButtons({
  dividerLabel,
  onSelectProvider,
}: {
  dividerLabel: string;
  onSelectProvider: (provider: SocialAuthProvider) => void;
}) {
  return (
    <div className="mt-4">
      <div className="flex items-center gap-3 text-[12px] font-medium text-body/70">
        <span aria-hidden="true" className="h-px flex-1 bg-ink/12" />
        <span>{dividerLabel}</span>
        <span aria-hidden="true" className="h-px flex-1 bg-ink/12" />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={() => onSelectProvider("google")}
          className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-full border border-[#e6dcd2] bg-white px-4 text-[13px] font-semibold text-ink shadow-[0_2px_6px_rgb(42_15_12/0.04)] transition-colors hover:border-ink/30 hover:bg-cream/60"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 shrink-0">
            <path
              fill="#EA4335"
              d="M12 5c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 1.09 14.97 0 12 0 7.31 0 3.26 2.69 1.29 6.61l3.67 2.84C5.83 6.86 8.66 5 12 5z"
            />
            <path
              fill="#4285F4"
              d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.52-1.14 2.81-2.4 3.68l3.72 2.89c2.18-2.01 3.7-4.97 3.7-8.81z"
            />
            <path
              fill="#FBBC05"
              d="M4.96 14.55A7.01 7.01 0 0 1 4.6 12c0-.88.16-1.74.36-2.55L1.29 6.61A11.97 11.97 0 0 0 0 12c0 1.94.46 3.77 1.29 5.39l3.67-2.84z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.72-2.89c-1.08.72-2.45 1.15-4.21 1.15-3.34 0-6.17-1.86-7.04-4.45l-3.67 2.84C3.26 21.31 7.31 24 12 24z"
            />
          </svg>
          <span>Google</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectProvider("apple")}
          className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-full border border-[#e6dcd2] bg-white px-4 text-[13px] font-semibold text-ink shadow-[0_2px_6px_rgb(42_15_12/0.04)] transition-colors hover:border-ink/30 hover:bg-cream/60"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 shrink-0 fill-ink">
            <path d="M16.37 12.66c-.03-2.52 2.06-3.74 2.15-3.8-1.18-1.72-3.01-1.95-3.65-1.98-1.54-.16-3.03.92-3.82.92-.8 0-2.01-.9-3.31-.87-1.69.03-3.26 1-4.13 2.52-1.78 3.09-.45 7.64 1.25 10.13.85 1.22 1.84 2.58 3.14 2.53 1.27-.05 1.75-.81 3.29-.81 1.53 0 1.97.81 3.31.78 1.37-.02 2.23-1.23 3.06-2.46.98-1.42 1.38-2.81 1.4-2.88-.03-.01-2.66-1.02-2.69-4.08zM13.86 5.21c.68-.84 1.15-2 1.02-3.16-.99.04-2.21.67-2.92 1.5-.62.72-1.18 1.9-1.04 3.03 1.11.09 2.26-.55 2.94-1.37z" />
          </svg>
          <span>Apple</span>
        </button>
      </div>
    </div>
  );
}
