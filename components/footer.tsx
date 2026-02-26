import Link from "next/link";
import { SectionContainer } from "@/components/section-container";

type FooterProps = {
  brand: string;
  text: string;
  contactLabel: string;
};

export function Footer({ brand, text, contactLabel }: FooterProps) {
  return (
    <SectionContainer id="contact" className="pt-8">
      <footer className="border-t border-slate-200 py-10">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <p className="font-semibold text-slate-900">{brand}</p>
            <p className="mt-1 text-sm text-slate-600">{text}</p>
          </div>
          <div className="flex flex-wrap gap-4 text-sm text-slate-600">
            <Link
              href="#home"
              className="transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Home
            </Link>
            <Link
              href="#features"
              className="transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Features
            </Link>
            <Link
              href="#contact"
              className="transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              {contactLabel}
            </Link>
          </div>
        </div>
      </footer>
    </SectionContainer>
  );
}
