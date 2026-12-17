import { Container } from "@/components/ui/Container";

export default function StoresLoading() {
  return (
    <main className="pb-12 pt-6">
      <Container>
        <div className="h-4 w-32 animate-pulse rounded bg-ink/10" />
        <div className="mt-3 h-10 w-80 max-w-full animate-pulse rounded-xl bg-ink/10" />
        <div className="mt-6 h-12 max-w-[540px] animate-pulse rounded-full bg-white" />
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="h-[460px] animate-pulse rounded-[24px] bg-white" />
          <div className="h-[460px] animate-pulse rounded-[24px] bg-white" />
        </div>
      </Container>
    </main>
  );
}
