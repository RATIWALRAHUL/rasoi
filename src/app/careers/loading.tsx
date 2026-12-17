import { Container } from "@/components/ui/Container";

export default function CareersLoading() {
  return (
    <main className="pb-12 pt-6">
      <Container>
        <div className="mx-auto h-4 w-28 animate-pulse rounded bg-ink/10" />
        <div className="mx-auto mt-3 h-10 w-[480px] max-w-full animate-pulse rounded-xl bg-ink/10" />
        <div className="mt-7 h-72 animate-pulse rounded-[24px] bg-white" />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="h-44 animate-pulse rounded-[20px] bg-white" />
          <div className="h-44 animate-pulse rounded-[20px] bg-white" />
          <div className="h-44 animate-pulse rounded-[20px] bg-white" />
          <div className="h-44 animate-pulse rounded-[20px] bg-white" />
        </div>
      </Container>
    </main>
  );
}
