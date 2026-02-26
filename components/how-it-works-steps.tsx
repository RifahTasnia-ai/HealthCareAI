import { SectionContainer } from "@/components/section-container";
import { SectionHeading } from "@/components/section-heading";

type Step = {
  title: string;
  description: string;
};

type HowItWorksStepsProps = {
  title: string;
  steps: Step[];
};

export function HowItWorksSteps({ title, steps }: HowItWorksStepsProps) {
  return (
    <SectionContainer id="how">
      <SectionHeading title={title} align="center" />
      <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {steps.map((step, index) => (
          <article
            key={step.title}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card"
          >
            <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-primary/10 px-2 text-xs font-bold text-primary">
              0{index + 1}
            </span>
            <h3 className="mt-4 text-lg font-semibold text-slate-900">{step.title}</h3>
            <p className="mt-2 text-sm text-slate-600">{step.description}</p>
          </article>
        ))}
      </div>
    </SectionContainer>
  );
}
