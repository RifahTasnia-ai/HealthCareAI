import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SectionContainer } from "@/components/section-container";
import { Button } from "@/components/ui/button";

type CtaBannerProps = {
  headline: string;
  subheadline: string;
  primaryLabel: string;
  secondaryLabel: string;
  secondaryHref?: string;
};

export function CtaBanner({
  headline,
  subheadline,
  primaryLabel,
  secondaryLabel,
  secondaryHref = "/checkin"
}: CtaBannerProps) {
  return (
    <SectionContainer className="pb-8">
      <div className="relative overflow-hidden rounded-[1.7rem] border border-slate-200 bg-gradient-to-r from-sky-50 to-teal-50 p-8 shadow-card md:p-10">
        <div className="absolute -right-14 -top-14 h-36 w-36 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h3 className="text-balance text-2xl font-bold text-slate-900 md:text-3xl">{headline}</h3>
            <p className="mt-2 text-slate-600">{subheadline}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button asChild size="lg">
              <Link href="/register">
                {primaryLabel}
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="secondary" size="lg">
              <Link href={secondaryHref}>{secondaryLabel}</Link>
            </Button>
          </div>
        </div>
      </div>
    </SectionContainer>
  );
}
