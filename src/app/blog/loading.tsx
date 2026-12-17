import { Container } from "@/components/ui/Container";

export default function BlogLoading() {
  return (
    <main className="pb-12 pt-6">
      <Container>
        <div className="h-4 w-28 animate-pulse rounded bg-ink/10" />
        <div className="mt-3 h-10 w-[520px] max-w-full animate-pulse rounded-xl bg-ink/10" />
        <div className="mt-6 h-12 max-w-[540px] animate-pulse rounded-full bg-white" />
        <div className="mt-6 h-[340px] animate-pulse rounded-[22px] bg-white" />
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="h-80 animate-pulse rounded-[22px] bg-white" />
          <div className="h-80 animate-pulse rounded-[22px] bg-white" />
        </div>
      </Container>
    </main>
  );
}
