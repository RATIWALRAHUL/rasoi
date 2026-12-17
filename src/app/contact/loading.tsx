import { Container } from "@/components/ui/Container";

export default function ContactLoading() {
  return (
    <main id="main-content" className="py-6 xl:py-10">
      <Container>
        <div className="h-64 animate-pulse rounded-[28px] bg-[#f3e9dc]" />
        <div className="mt-6 grid gap-5 lg:grid-cols-[0.82fr_1.18fr]">
          <div className="space-y-3.5">
            <div className="h-24 animate-pulse rounded-[20px] bg-[#f3e9dc]" />
            <div className="h-24 animate-pulse rounded-[20px] bg-[#f3e9dc]" />
            <div className="h-64 animate-pulse rounded-[22px] bg-[#f3e9dc]" />
          </div>
          <div className="h-[460px] animate-pulse rounded-[26px] bg-[#f3e9dc]" />
        </div>
      </Container>
    </main>
  );
}
