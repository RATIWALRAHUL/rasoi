import { Container } from "@/components/ui/Container";

export default function AboutLoading() {
  return (
    <main id="main-content" className="pb-12 pt-6">
      <Container>
        <div className="grid items-center gap-6 md:grid-cols-[43fr_57fr]">
          <div className="space-y-3">
            <div className="h-3 w-28 animate-pulse rounded-full bg-ink/10" />
            <div className="h-14 w-72 animate-pulse rounded-2xl bg-ink/10" />
            <div className="h-4 w-64 animate-pulse rounded-full bg-ink/10" />
            <div className="flex gap-3 pt-2">
              <div className="h-10 w-40 animate-pulse rounded-full bg-sun/60" />
              <div className="h-10 w-28 animate-pulse rounded-full bg-ink/10" />
            </div>
          </div>
          <div className="h-72 w-full animate-pulse rounded-[42px] bg-sun-soft/45" />
        </div>

        <div className="mt-8 grid items-center gap-6 md:grid-cols-2">
          <div className="h-48 w-full animate-pulse rounded-[28px] bg-white/80" />
          <div className="space-y-3">
            <div className="h-8 w-44 animate-pulse rounded-xl bg-ink/10" />
            <div className="h-20 w-full animate-pulse rounded-xl bg-ink/10" />
          </div>
        </div>

        <div className="mt-8 h-28 w-full animate-pulse rounded-[24px] bg-umber/20" />
      </Container>
    </main>
  );
}
