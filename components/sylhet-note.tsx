import { Hospital } from "lucide-react";
import { SectionContainer } from "@/components/section-container";
import { SectionHeading } from "@/components/section-heading";

type SylhetNoteProps = {
  title: string;
  text: string;
};

export function SylhetNote({ title, text }: SylhetNoteProps) {
  return (
    <SectionContainer>
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <SectionHeading title={title} className="mb-4" />
        <p className="flex items-start gap-3 text-slate-700">
          <Hospital className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
          <span>{text}</span>
        </p>
      </div>
    </SectionContainer>
  );
}
