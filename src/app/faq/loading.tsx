import { Container } from "@/components/ui/Container";

export default function FaqLoading() {
  return (
    <main className="pb-12 pt-6">
      <Container>
        <div className="h-4 w-32 animate-pulse rounded bg-ink/10" />
        <div className="mt-3 h-10 w-80 max-w-full animate-pulse rounded-xl bg-ink/10" />
        <div className="mt-6 h-12 animate-pulse rounded-full bg-white" />
        <div className="mt-6 space-y-3">
          <div className="h-28 animate-pulse rounded-[18px] bg-white" />
          <div className="h-16 animate-pulse rounded-[18px] bg-white" />
          <div className="h-16 animate-pulse rounded-[18px] bg-white" />
        </div>
      </Container>
    </main>
  );
}
