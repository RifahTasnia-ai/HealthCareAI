export type Language = "bn" | "en";
export type RiskStatus = "good" | "watch" | "consult";
export type TrendDirection = "up" | "down" | "stable";
export type HistoryRecordType = "onboarding" | "checkin";
export type SubmissionStatus = "processing" | "sent" | "failed";

export type SessionUser = {
  id: string;
  fullName: string;
  email: string;
  ageGroup: string;
  district: string;
  language: Language;
  onboardingCompleted: boolean;
  gender?: string;
  age?: number;
};

export type PrototypeSession = {
  isLoggedIn: true;
  user: SessionUser;
  createdAt: string;
};

export type StoredUser = SessionUser & {
  createdAt: string;
  onboardingCompleted: boolean;
  reminderCycleDays: number;
  nextCheckinAt: string;
  preferences: {
    preferredLanguage: Language;
    reminderEmailEnabled: boolean;
  };
};

export type HealthMeasurements = {
  heightCm?: number;
  weightKg: number;
  sleepHours: number;
  exerciseDays: number;
  waistCm?: number;
  age?: number;
  sex?: "Male" | "Female" | "Other";
  bloodPressureSystolic?: number;
  bloodPressureDiastolic?: number;
  bloodPressure?: string;
  bloodSugar?: string;
  smoking?: "No" | "Sometimes" | "Yes" | boolean;
  alcohol?: boolean;
  knownConditionsText?: string;
  medicationsText?: string;
  symptomsText?: string;
};

export type HealthHistoryRecord = {
  id: string;
  userId: string;
  type: HistoryRecordType;
  submittedAt: string;
  measurements: HealthMeasurements;
  symptoms: string[];
  existingConditions: string[];
  primarySymptoms: string[];
  medicationChanges?: string;
  notes?: string;
  derived: {
    bmi: number;
    bmiCategory: "Underweight" | "Normal" | "Overweight" | "Obese";
    riskStatus: RiskStatus;
    healthScore: number;
  };
  submission?: {
    requestId: string;
    emailStatus: SubmissionStatus;
    webhookStatusCode?: number;
    webhookTitle?: string;
    webhookMessage?: string;
    webhookOk?: boolean;
    updatedAt: string;
  };
};

export type CheckinResult = {
  id: string;
  userId: string;
  createdAt: string;
  riskStatus: RiskStatus;
  bmi: number;
  symptoms: string[];
  healthScore: number;
  requestId?: string;
  webhookStatus?: SubmissionStatus;
  webhookTitle?: string;
  webhookMessage?: string;
  webhookOk?: boolean;
};

export type AiJobStatusRecord = {
  requestId: string;
  userId: string;
  recordId: string;
  status: SubmissionStatus;
  ok: boolean;
  message?: string;
  title?: string;
  statusCode?: number;
  createdAt: string;
  updatedAt: string;
};

export type HealthSubmitWebhookPayload = {
  requestId: string;
  userId: string;
  email: string;
  fullName: string;
  language: Language;
  age: number | null;
  sex: "Male" | "Female" | "Other" | "";
  heightCm: number | null;
  weightKg: number;
  waistCm: number | null;
  bloodPressureSystolic: number | null;
  bloodPressureDiastolic: number | null;
  sleepHours: number;
  exerciseDaysPerWeek: number;
  smoking: boolean;
  alcohol: boolean;
  symptoms: string;
  knownConditions: string;
  medications: string;
};

export type DoctorProfile = {
  id: string;
  name: string;
  specialty: string;
  hospital: string;
  department: string;
  city: string;
  sourceType: "official" | "verified_manual";
  sourceNote: string;
  contact: {
    phone: string;
    appointment: string;
  };
  availabilityNote: string;
  tags: string[];
};

export type RecommendationMapping = {
  symptomGroup: string;
  preferredSpecialties: string[];
};

export type FutureN8nPayloadPreview = {
  user: {
    fullName: string;
    email: string;
    district: string;
  };
  latestRecord: HealthHistoryRecord | null;
  historySummary: {
    bmiTrend: TrendDirection;
    sleepTrend: TrendDirection;
    riskStatus: RiskStatus;
    flags: string[];
  };
  doctorSuggestionCandidates: Array<{
    name: string;
    specialty: string;
    hospital: string;
  }>;
};

export const SESSION_STORAGE_KEY = "shastho_session";
export const USER_STORE_KEY = "shastho_users";
export const HISTORY_STORE_KEY = "shastho_history_by_user";
export const CHECKIN_RESULT_STORAGE_KEY = "shastho_checkin_result";
export const AI_JOB_STATUS_STORE_KEY = "shastho_ai_status_by_request";
export const LANGUAGE_STORAGE_KEY = "shastho_lang";



export const defaultPrototypeUser: StoredUser = {
  id: "usr_001",
  fullName: "Rahim Uddin",
  email: "rahim@example.com",
  ageGroup: "26-35",
  district: "Sylhet",
  language: "bn",
  gender: "Male",
  createdAt: "2026-02-25T10:00:00.000Z",
  onboardingCompleted: true,
  reminderCycleDays: 30,
  nextCheckinAt: "2026-03-27T00:00:00.000Z",
  preferences: {
    preferredLanguage: "bn",
    reminderEmailEnabled: true
  }
};

export const ageGroups = ["18-25", "26-35", "36-45", "46-60", "60+"] as const;
export const genderOptions = ["Male", "Female", "Other"] as const;
export const existingConditionOptions = [
  "Diabetes",
  "Hypertension",
  "Asthma",
  "Heart Disease",
  "Thyroid",
  "None"
] as const;
export const symptomOptions = [
  "None",
  "Fever",
  "Cough",
  "Chest Pain",
  "Breathing Issue",
  "Dizziness",
  "Weakness"
] as const;

export const recommendationMappings: RecommendationMapping[] = [
  {
    symptomGroup: "chest_pain_or_breathing",
    preferredSpecialties: ["Cardiology", "Medicine", "Emergency"]
  },
  {
    symptomGroup: "persistent_fever_or_cough",
    preferredSpecialties: ["Medicine", "Respiratory Medicine"]
  },
  {
    symptomGroup: "dizziness_or_weakness",
    preferredSpecialties: ["Medicine", "Neuromedicine"]
  }
];

export const prototypeContent = {
  global: {
    brandName: "HealthCareAI",
    prototypeBadge: {
      bn: "প্রোটোটাইপ ডেমো",
      en: "Prototype Demo"
    },
    logoutSuccess: {
      bn: "সফলভাবে লগআউট হয়েছে",
      en: "Logged out successfully"
    },
    labels: {
      dashboard: {
        bn: "ড্যাশবোর্ড",
        en: "Dashboard"
      },
      checkin: {
        bn: "চেক-ইন",
        en: "Check-in"
      },
      history: {
        bn: "হিস্টোরি",
        en: "History"
      },
      profile: {
        bn: "প্রোফাইল",
        en: "Profile"
      },
      doctors: {
        bn: "ডাক্তার ডিরেক্টরি",
        en: "Doctor Directory"
      },
      logout: {
        bn: "লগআউট",
        en: "Logout"
      },
      onboarding: {
        bn: "স্বাস্থ্য প্রোফাইল শুরু করুন",
        en: "Start Health Profile"
      },
      analytics: {
        bn: "অ্যানালিটিক্স",
        en: "Analytics"
      },
      backHome: {
        bn: "হোমে ফিরে যান",
        en: "Back to Home"
      }
    },
    disclaimer: {
      bn: "এটি একটি প্রাথমিক স্ক্রিনিং ও গাইডলাইন প্ল্যাটফর্ম। এটি মেডিকেল ডায়াগনসিস নয়।",
      en: "This is a preliminary screening and guidance platform. It is not a medical diagnosis."
    }
  },
  landing: {
    headline: {
      bn: "স্বাস্থ্য ট্রেন্ড বুঝুন, ৩০ দিনে স্মার্ট চেক-ইন সম্পন্ন করুন",
      en: "Understand your health trends with smart 30-day check-ins"
    },
    subheadline: {
      bn: "HealthCareAI আপনার বেসলাইন স্বাস্থ্য ডেটা, পর্যায়ক্রমিক আপডেট এবং ট্রেন্ড অ্যানালিটিক্স এক জায়গায় দেখায়।",
      en: "HealthCareAI brings baseline health data, periodic updates, and trend analytics into one workspace."
    },
    registerCta: {
      bn: "ফ্রি রেজিস্টার করুন",
      en: "Register Free"
    },
    checkinCta: {
      bn: "চেক-ইন শুরু করুন",
      en: "Start Check-in"
    }
  },
  register: {
    title: {
      bn: "রেজিস্ট্রেশন",
      en: "Registration"
    },
    headline: {
      bn: "১ মিনিটে রেজিস্ট্রেশন করুন, শক্তিশালী স্বাস্থ্য অ্যানালিটিক্স শুরু করুন",
      en: "Register in 1 minute to start your health analytics journey"
    },
    subheadline: {
      bn: "একই ইমেইলে একটিই অ্যাকাউন্ট থাকবে। নতুন রেজিস্ট্রেশনের পর স্বাস্থ্য প্রোফাইল অনবোর্ডিং শুরু হবে।",
      en: "Each email keeps a single account. After registration, health profile onboarding starts immediately."
    },
    duplicateTitle: {
      bn: "এই ইমেইল দিয়ে অ্যাকাউন্ট আছে",
      en: "Account already exists for this email"
    },
    duplicateBody: {
      bn: "নতুন অ্যাকাউন্ট তৈরি করা হয়নি। আপনার আগের প্রোফাইল দিয়ে কন্টিনিউ করা হচ্ছে।",
      en: "No duplicate account was created. Continuing with your existing profile."
    },
    formTitle: {
      bn: "আপনার তথ্য দিন",
      en: "Enter Your Details"
    },
    formSub: {
      bn: "শুরু করতে প্রয়োজনীয় ন্যূনতম তথ্য",
      en: "Minimum required details to get started"
    },
    helperText: {
      bn: "রেজিস্ট্রেশনের পর সরাসরি বেসলাইন স্বাস্থ্য প্রোফাইল পূরণ করতে হবে",
      en: "After registration you will complete a baseline health profile"
    },
    fields: {
      fullName: {
        label: {
          bn: "পূর্ণ নাম",
          en: "Full Name"
        },
        placeholder: {
          bn: "আপনার নাম লিখুন",
          en: "Enter your full name"
        }
      },
      email: {
        label: {
          bn: "ইমেইল",
          en: "Email"
        },
        placeholder: {
          bn: "আপনার ইমেইল দিন",
          en: "Enter your email"
        }
      },
      ageGroup: {
        label: {
          bn: "বয়সের গ্রুপ",
          en: "Age Group"
        },
        placeholder: {
          bn: "একটি গ্রুপ নির্বাচন করুন",
          en: "Select an age group"
        }
      },
      gender: {
        label: {
          bn: "লিঙ্গ (ঐচ্ছিক)",
          en: "Gender (optional)"
        },
        placeholder: {
          bn: "নির্বাচন করুন",
          en: "Select gender"
        }
      },
      district: {
        label: {
          bn: "জেলা",
          en: "District"
        },
        placeholder: {
          bn: "যেমন: Sylhet",
          en: "e.g. Sylhet"
        }
      }
    },
    consent: {
      bn: "আমি বুঝেছি এটি মেডিকেল ডায়াগনসিস নয়, একটি প্রাথমিক গাইডলাইন প্রোটোটাইপ।",
      en: "I understand this is a prototype guidance tool, not a medical diagnosis."
    },
    submit: {
      bn: "রেজিস্ট্রেশন সম্পন্ন করুন",
      en: "Complete Registration"
    },
    validation: {
      fullName: {
        bn: "পূর্ণ নাম দিন",
        en: "Full name is required"
      },
      email: {
        bn: "সঠিক ইমেইল দিন",
        en: "Enter a valid email"
      },
      ageGroup: {
        bn: "বয়সের গ্রুপ নির্বাচন করুন",
        en: "Age group is required"
      },
      consent: {
        bn: "সম্মতি দেওয়া প্রয়োজন",
        en: "Consent is required"
      }
    },
    emailSending: {
      title: {
        bn: "ইমেইল পাঠানো হচ্ছে...",
        en: "Sending confirmation email..."
      },
      subtitle: {
        bn: "দয়া করে ২ সেকেন্ড অপেক্ষা করুন",
        en: "Please wait 2 seconds"
      },
      success: {
        bn: "ইমেইল পাঠানো হয়েছে ✅",
        en: "Email sent ✅"
      },
      fail: {
        bn: "রেজিস্ট্রেশন সম্পন্ন হয়েছে, কিন্তু ইমেইল এখন পাঠানো যায়নি",
        en: "Registration completed, but email could not be sent right now"
      }
    }
  },
  onboarding: {
    title: {
      bn: "স্বাস্থ্য প্রোফাইল শুরু করুন",
      en: "Start Health Profile"
    },
    subtitle: {
      bn: "এটি আপনার বেসলাইন স্বাস্থ্য প্রোফাইল। পরবর্তী অ্যানালিটিক্স এর ওপর ভিত্তি করে গণনা হবে।",
      en: "This is your baseline profile. Future analytics will build on this baseline."
    },
    submit: {
      bn: "অনবোর্ডিং সম্পন্ন করুন",
      en: "Complete Onboarding"
    }
  },
  dashboard: {
    greeting: {
      bn: "সুপ্রভাত, {name}",
      en: "Good morning, {name}"
    },
    subtitle: {
      bn: "আজ আপনার স্বাস্থ্য ট্রেন্ড, রিস্ক স্ট্যাটাস ও রেকমেন্ডেশন প্রস্তুতি দেখুন",
      en: "See your health trends, risk status, and recommendation readiness today"
    },
    nextCheckinTitle: {
      bn: "পরবর্তী চেক-ইন",
      en: "Next Check-in"
    },
    startCheckin: {
      bn: "চেক-ইন শুরু করুন",
      en: "Start Check-in"
    },
    viewHistory: {
      bn: "হিস্টোরি দেখুন",
      en: "View History"
    },
    updateProfile: {
      bn: "প্রোফাইল আপডেট",
      en: "Update Profile"
    },
    riskStatus: {
      good: {
        bn: "ভালো",
        en: "Good"
      },
      watch: {
        bn: "মনোযোগ প্রয়োজন",
        en: "Watch"
      },
      consult: {
        bn: "ডাক্তার দেখান",
        en: "Consult Doctor"
      }
    },
    healthScore: {
      bn: "হেলথ স্কোর",
      en: "Health Score"
    },
    alertsTitle: {
      bn: "অ্যালার্ট ও ওয়াচ ফ্ল্যাগ",
      en: "Alerts & Watch Flags"
    },
    doctorRecommendationTitle: {
      bn: "ডাক্তার রেকমেন্ডেশন প্রস্তুতি",
      en: "Doctor Recommendation Readiness"
    },
    emailPreviewTitle: {
      bn: "ফিউচার ইমেইল প্রিভিউ (n8n-ready)",
      en: "Future Email Preview (n8n-ready)"
    }
  },
  checkin: {
    title: {
      bn: "পিরিয়ডিক চেক-ইন",
      en: "Periodic Check-in"
    },
    subtitle: {
      bn: "নিয়মিত আপডেট দিন, অ্যানালিটিক্স অটো-আপডেট হবে",
      en: "Submit periodic updates and let analytics auto-refresh"
    },
    submit: {
      bn: "সাবমিট করুন",
      en: "Submit Check-in"
    }
  },
  result: {
    title: {
      bn: "চেক-ইন ফলাফল",
      en: "Check-in Result"
    },
    backDashboard: {
      bn: "ড্যাশবোর্ডে ফিরে যান",
      en: "Back to Dashboard"
    },
    newCheckin: {
      bn: "আরেকটি চেক-ইন",
      en: "Start New Check-in"
    }
  },
  history: {
    title: {
      bn: "হেলথ হিস্টোরি",
      en: "Health History"
    },
    subtitle: {
      bn: "সব অনবোর্ডিং ও চেক-ইন রেকর্ড দেখুন",
      en: "View all onboarding and check-in records"
    }
  },
  doctors: {
    title: {
      bn: "সিলেট ডাক্তার ডিরেক্টরি",
      en: "Sylhet Doctor Directory"
    },
    subtitle: {
      bn: "স্পেশালটি ও লক্ষণ অনুযায়ী চিকিৎসক ব্রাউজ করুন",
      en: "Browse doctors by specialty and symptom relevance"
    }
  },
  profile: {
    title: {
      bn: "প্রোফাইল",
      en: "Profile"
    },
    subtitle: {
      bn: "প্রোফাইল, রিমাইন্ডার সেটিংস এবং প্রিফারেন্স আপডেট করুন",
      en: "Update profile, reminder settings, and preferences"
    }
  }
} as const;
