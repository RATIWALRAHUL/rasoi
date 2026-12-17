import { Container } from "@/components/ui/Container";

export default function ProfileLoading() {
  return (
    <main id="main-content" className="py-6 xl:py-8">
      <Container>
        <div className="h-24 animate-pulse rounded-[20px] bg-[#f3e9dc]" />
        <div className="mt-4 h-20 animate-pulse rounded-[22px] bg-[#f3e9dc]" />
        <div className="mt-6 grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
          <div className="space-y-4">
            <div className="h-64 animate-pulse rounded-[24px] bg-[#f3e9dc]" />
            <div className="h-72 animate-pulse rounded-[24px] bg-[#f3e9dc]" />
          </div>
          <div className="space-y-5">
            <div className="h-72 animate-pulse rounded-[24px] bg-[#f3e9dc]" />
            <div className="h-44 animate-pulse rounded-[22px] bg-[#f3e9dc]" />
          </div>
        </div>
      </Container>
    </main>
  );
}
