import { Container } from "@/components/ui/Container";

export default function MenuLoading() {
  return (
    <main id="main-content" className="pb-12 pt-6">
      <Container>
        <div className="grid items-center gap-6 md:grid-cols-[43fr_57fr]">
          <div className="space-y-3">
            <div className="h-3 w-32 animate-pulse rounded-full bg-ink/10" />
            <div className="h-12 w-72 animate-pulse rounded-2xl bg-ink/10" />
            <div className="h-4 w-64 animate-pulse rounded-full bg-ink/10" />
          </div>
          <div className="h-60 w-full animate-pulse rounded-[36px] bg-sun-soft/45" />
        </div>

        <div className="mt-6 grid grid-cols-4 gap-3 lg:grid-cols-8">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-[24px] bg-white/80" />
          ))}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-44 animate-pulse rounded-[18px] bg-white/80" />
          ))}
        </div>
      </Container>
    </main>
  );
}
