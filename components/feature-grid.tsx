import { Activity, BellRing, Bot, MapPin, Shield, Stethoscope } from "lucide-react";
import { SectionContainer } from "@/components/section-container";
import { SectionHeading } from "@/components/section-heading";

type Feature = {
  title: string;
  description: string;
};

type FeatureGridProps = {
  title: string;
  items: Feature[];
};

const icons = [BellRing, Activity, Stethoscope, Bot, Shield, MapPin];

export function FeatureGrid({ title, items }: FeatureGridProps) {
  return (
    <SectionContainer id="features" className="bg-white/80">
      <SectionHeading title={title} align="center" />
      <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {items.map((feature, index) => {
          const Icon = icons[index % icons.length];
          return (
            <article
              key={feature.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-primary">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-lg font-semibold text-slate-900">{feature.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{feature.description}</p>
            </article>
          );
        })}
      </div>
    </SectionContainer>
  );
}
