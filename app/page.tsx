"use client";

import { CtaBanner } from "@/components/cta-banner";
import { FeatureGrid } from "@/components/feature-grid";
import { Footer } from "@/components/footer";
import { Hero } from "@/components/hero";
import { HowItWorksSteps } from "@/components/how-it-works-steps";
import { Navbar } from "@/components/navbar";
import { PreviewSplitSection } from "@/components/preview-split-section";
import { SylhetNote } from "@/components/sylhet-note";
import { TrustBadges } from "@/components/trust-badges";
import { AppBackdrop } from "@/components/prototype/ui";
import { usePrototype } from "@/components/providers/prototype-provider";

const landingContent = {
  brand: {
    name: "HealthCareAI"
  },
  navbar: {
    home: {
      bn: "হোম",
      en: "Home"
    },
    how: {
      bn: "কীভাবে কাজ করে",
      en: "How It Works"
    },
    features: {
      bn: "ফিচার",
      en: "Features"
    },
    about: {
      bn: "আমাদের সম্পর্কে",
      en: "About"
    },
    team: {
      bn: "টিম",
      en: "Team"
    },
    contact: {
      bn: "যোগাযোগ",
      en: "Contact"
    }
  },
  hero: {
    headline: {
      bn: "আপনার স্বাস্থ্যের দিকে নজর রাখুন—প্রতি ৩০ দিনে স্মার্ট চেক-ইন",
      en: "Stay on top of your health—smart check-ins every 30 days"
    },
    subheadline: {
      bn: "একবার রেজিস্টার করুন। নির্দিষ্ট সময় পর ইমেইল পাবেন। ক্লিক করে স্বাস্থ্য তথ্য দিন—সিস্টেম আপনাকে প্রাথমিক গাইডলাইন দেখাবে।",
      en: "Register once. Receive a reminder email on schedule. Click, submit your health update, and get preliminary guidance."
    },
    primaryCta: {
      bn: "ফ্রি রেজিস্টার করুন",
      en: "Register Free"
    },
    secondaryCta: {
      bn: "চেক-ইন শুরু করুন",
      en: "Start Check-in"
    },
    tertiaryCta: {
      bn: "কীভাবে কাজ করে",
      en: "How it Works"
    }
  },
  trustBadges: [
    {
      title: {
        bn: "৩০ দিনের রিমাইন্ডার",
        en: "30-Day Reminders"
      },
      description: {
        bn: "নিয়মিত ফলো-আপ",
        en: "Consistent follow-ups"
      }
    },
    {
      title: {
        bn: "১ মিনিটে চেক-ইন",
        en: "1-Minute Check-in"
      },
      description: {
        bn: "সহজ ফর্ম",
        en: "Simple forms"
      }
    },
    {
      title: {
        bn: "প্রাইভেসি-ফার্স্ট",
        en: "Privacy-First"
      },
      description: {
        bn: "প্রোটোটাইপ সেফটি নোট",
        en: "Prototype safety note"
      }
    },
    {
      title: {
        bn: "বাংলাদেশ ফোকাসড",
        en: "Bangladesh-Focused"
      },
      description: {
        bn: "লোকাল গাইড",
        en: "Local guidance"
      }
    }
  ],
  howItWorks: {
    title: {
      bn: "কীভাবে কাজ করে",
      en: "How it Works"
    },
    steps: [
      {
        title: {
          bn: "রেজিস্টার করুন",
          en: "Register"
        },
        description: {
          bn: "আপনার বেসিক তথ্য দিন এবং একাউন্ট তৈরি করুন।",
          en: "Create your profile with basic information."
        }
      },
      {
        title: {
          bn: "রিমাইন্ডার ইমেইল পান",
          en: "Get Reminder Emails"
        },
        description: {
          bn: "প্রতি ৩০ দিনে আপনার ইনবক্সে রিমাইন্ডার যাবে।",
          en: "Receive a reminder in your inbox every 30 days."
        }
      },
      {
        title: {
          bn: "চেক-ইন ফর্ম পূরণ করুন",
          en: "Complete Check-in"
        },
        description: {
          bn: "ওজন, উচ্চতা, ঘুম, ব্যায়াম, উপসর্গ—সহজভাবে দিন।",
          en: "Submit weight, height, sleep, activity, and symptoms."
        }
      },
      {
        title: {
          bn: "প্রাথমিক গাইডলাইন পান",
          en: "Get Guidance"
        },
        description: {
          bn: "তথ্য অনুযায়ী সাধারণ পরামর্শ/পরবর্তী করণীয় দেখাবে।",
          en: "Get general next steps based on your update."
        }
      }
    ]
  },
  features: {
    title: {
      bn: "প্রফেশনাল ফিচারসমূহ",
      en: "Professional Features"
    },
    items: [
      {
        title: {
          bn: "স্মার্ট ৩০-দিন চেক-ইন",
          en: "Smart 30-Day Check-ins"
        },
        description: {
          bn: "স্বাস্থ্য আপডেট রুটিন বজায় রাখতে সাহায্য করে।",
          en: "Helps you keep a consistent health update routine."
        }
      },
      {
        title: {
          bn: "সহজ প্রশ্নমালা",
          en: "Simple Questionnaire"
        },
        description: {
          bn: "জটিল নয়—দ্রুত পূরণ করা যায়।",
          en: "Fast to complete, no complexity."
        }
      },
      {
        title: {
          bn: "বেসিক স্কোরিং (প্রোটোটাইপ)",
          en: "Basic Scoring (Prototype)"
        },
        description: {
          bn: "BMI ও সাধারণ রুল-বেইজড গাইডলাইন।",
          en: "BMI + rule-based preliminary guidance."
        }
      },
      {
        title: {
          bn: "অটোমেশন-রেডি",
          en: "Automation-Ready"
        },
        description: {
          bn: "পরবর্তী ধাপে n8n workflow ইন্টিগ্রেশন।",
          en: "Planned n8n workflow integration."
        }
      },
      {
        title: {
          bn: "ট্রাস্ট-ফার্স্ট UI",
          en: "Trust-First UI"
        },
        description: {
          bn: "ক্লিন ডিজাইন, উচ্চ রিডেবিলিটি।",
          en: "Clean design, high readability."
        }
      },
      {
        title: {
          bn: "লোকাল ইনফো (সিলেট)",
          en: "Local Info (Sylhet)"
        },
        description: {
          bn: "উচ্চ ঝুঁকি হলে উপযুক্ত চিকিৎসা পরামর্শ নোট।",
          en: "Informational note for seeking care if needed."
        }
      }
    ]
  },
  preview: {
    title: {
      bn: "চেক-ইন প্রিভিউ",
      en: "Check-in Preview"
    },
    points: {
      bn: [
        "ওজন (কেজি) ও উচ্চতা (সেমি)",
        "ঘুম ও ব্যায়ামের অভ্যাস",
        "উপসর্গ চেকলিস্ট",
        "অতিরিক্ত মন্তব্য"
      ],
      en: [
        "Weight (kg) and height (cm)",
        "Sleep and exercise habits",
        "Symptoms checklist",
        "Additional notes"
      ]
    },
    bmiCardTitle: {
      bn: "BMI ক্যালকুলেশন (প্রোটোটাইপ)",
      en: "BMI Calculation (Prototype)"
    }
  },
  sylhet: {
    title: {
      bn: "সিলেট সাপোর্ট নোট",
      en: "Sylhet Support Note"
    },
    text: {
      bn: "কিছু উপসর্গ/ঝুঁকি থাকলে সিস্টেম আপনাকে উপযুক্ত চিকিৎসকের পরামর্শ নিতে বলবে। উদাহরণ: Sylhet MAG Osmani Medical College Hospital (ইনফরমেশনাল নোট)।",
      en: "If certain symptoms or risks appear, the system may advise consulting a clinician. Example: Sylhet MAG Osmani Medical College Hospital (informational note)."
    }
  },
  ctaBanner: {
    headline: {
      bn: "আজই শুরু করুন—৩০ দিনের স্বাস্থ্য রুটিন তৈরি করুন",
      en: "Start today—build a 30-day health routine"
    },
    subheadline: {
      bn: "ফ্রি রেজিস্ট্রেশন, দ্রুত চেক-ইন, ক্লিন গাইডলাইন।",
      en: "Free registration, fast check-ins, clean guidance."
    }
  },
  footer: {
    text: {
      bn: "HealthCareAI — প্রোটোটাইপ ডেমো। এটি মেডিকেল ডায়াগনসিস নয়।",
      en: "HealthCareAI — Prototype demo. Not a medical diagnosis."
    }
  },
  disclaimer: {
    bn: "এটি একটি প্রাথমিক স্ক্রিনিং ও গাইডলাইন প্ল্যাটফর্ম—চূড়ান্ত মেডিকেল ডায়াগনসিস নয়। জরুরি উপসর্গ থাকলে দ্রুত চিকিৎসকের পরামর্শ নিন।",
    en: "This is a preliminary screening and guidance platform—NOT a medical diagnosis. If you have urgent symptoms, seek medical care promptly."
  }
} as const;

export default function HomePage() {
  const { lang, setLang, isLoggedIn } = usePrototype();
  const startCheckinHref = isLoggedIn ? "/checkin" : "/register";

  return (
    <AppBackdrop>
      <main className={lang === "bn" ? "bn scroll-smooth" : "en scroll-smooth"}>
        <Navbar
          brand={landingContent.brand.name}
          lang={lang}
          onLangChange={setLang}
          ctaLabel={landingContent.hero.primaryCta[lang]}
          navItems={[
            { label: landingContent.navbar.home[lang], href: "#home" },
            { label: landingContent.navbar.how[lang], href: "#how" },
            { label: landingContent.navbar.features[lang], href: "#features" },
            { label: landingContent.navbar.about[lang], href: "#about" },
            { label: landingContent.navbar.team[lang], href: "/team" },
            { label: landingContent.navbar.contact[lang], href: "#contact" }
          ]}
        />

        <Hero
          headline={landingContent.hero.headline[lang]}
          subheadline={landingContent.hero.subheadline[lang]}
          primaryCta={landingContent.hero.primaryCta[lang]}
          secondaryCta={landingContent.hero.secondaryCta[lang]}
          tertiaryCta={landingContent.hero.tertiaryCta[lang]}
          secondaryHref={startCheckinHref}
        />

        <TrustBadges
          items={landingContent.trustBadges.map((badge) => ({
            title: badge.title[lang],
            description: badge.description[lang]
          }))}
        />

        <HowItWorksSteps
          title={landingContent.howItWorks.title[lang]}
          steps={landingContent.howItWorks.steps.map((step) => ({
            title: step.title[lang],
            description: step.description[lang]
          }))}
        />

        <FeatureGrid
          title={landingContent.features.title[lang]}
          items={landingContent.features.items.map((item) => ({
            title: item.title[lang],
            description: item.description[lang]
          }))}
        />

        <PreviewSplitSection
          title={landingContent.preview.title[lang]}
          points={landingContent.preview.points[lang]}
          bmiCardTitle={landingContent.preview.bmiCardTitle[lang]}
          disclaimer={landingContent.disclaimer[lang]}
        />

        <SylhetNote title={landingContent.sylhet.title[lang]} text={landingContent.sylhet.text[lang]} />

        <CtaBanner
          headline={landingContent.ctaBanner.headline[lang]}
          subheadline={landingContent.ctaBanner.subheadline[lang]}
          primaryLabel={landingContent.hero.primaryCta[lang]}
          secondaryLabel={landingContent.hero.secondaryCta[lang]}
          secondaryHref={startCheckinHref}
        />

        <Footer
          brand={landingContent.brand.name}
          text={landingContent.footer.text[lang]}
          contactLabel={landingContent.navbar.contact[lang]}
        />
      </main>
    </AppBackdrop>
  );
}
