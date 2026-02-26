import { CheckCircle2 } from "lucide-react";
import { SectionContainer } from "@/components/section-container";

type TrustBadgeItem = {
  title: string;
  description: string;
};

type TrustBadgesProps = {
  items: TrustBadgeItem[];
};

export function TrustBadges({ items }: TrustBadgesProps) {
  return (
    <SectionContainer className="pt-4 md:pt-8">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <article
            key={item.title}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card"
          >
            <div className="flex items-start gap-3">
              <span className="mt-0.5 text-teal-600">
                <CheckCircle2 className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-1 text-xs text-slate-600">{item.description}</p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </SectionContainer>
  );
}
