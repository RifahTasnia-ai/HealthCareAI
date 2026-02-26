import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { SectionContainer } from "@/components/section-container";
import { SectionHeading } from "@/components/section-heading";

type PreviewSplitSectionProps = {
  title: string;
  points: readonly string[];
  bmiCardTitle: string;
  disclaimer: string;
};

export function PreviewSplitSection({
  title,
  points,
  bmiCardTitle,
  disclaimer
}: PreviewSplitSectionProps) {
  return (
    <SectionContainer id="about">
      <SectionHeading title={title} />
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <ul className="space-y-3">
            {points.map((point) => (
              <li key={point} className="flex items-start gap-3 text-slate-700">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-teal-600" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 shadow-sm">
          <p className="text-sm font-semibold text-slate-900">{bmiCardTitle}</p>
          <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-5">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-slate-500">Weight</p>
                <p className="font-semibold text-slate-900">68 kg</p>
              </div>
              <div>
                <p className="text-slate-500">Height</p>
                <p className="font-semibold text-slate-900">170 cm</p>
              </div>
            </div>
            <p className="mt-4 text-xs font-medium uppercase tracking-[0.12em] text-slate-500">Calculated BMI</p>
            <p className="mt-1 text-3xl font-bold text-primary">23.5</p>
          </div>
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <p className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{disclaimer}</span>
            </p>
          </div>
        </div>
      </div>
    </SectionContainer>
  );
}
