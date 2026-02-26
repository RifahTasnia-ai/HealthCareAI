import type { DoctorProfile } from "@/lib/prototype-data";

export const sylhetDoctorsSeed: DoctorProfile[] = [
  {
    id: "doc_001",
    name: "Cardiology Team (Placeholder)",
    specialty: "Cardiology",
    hospital: "Sylhet MAG Osmani Medical College Hospital",
    department: "Cardiology",
    city: "Sylhet",
    sourceType: "verified_manual",
    sourceNote: "Placeholder seed for UI prototype",
    contact: {
      phone: "+8801711000001",
      appointment: "Call hospital desk"
    },
    availabilityNote: "Morning outdoor clinic",
    tags: ["heart", "chest_pain", "breathing_issue"]
  },
  {
    id: "doc_002",
    name: "Medicine Team (Placeholder)",
    specialty: "Medicine",
    hospital: "Jalalabad Ragib-Rabeya Medical College Hospital",
    department: "Medicine",
    city: "Sylhet",
    sourceType: "verified_manual",
    sourceNote: "Placeholder seed for UI prototype",
    contact: {
      phone: "+8801711000002",
      appointment: "Hospital online desk"
    },
    availabilityNote: "Evening consultation",
    tags: ["fever", "cough", "weakness"]
  },
  {
    id: "doc_003",
    name: "Respiratory Team (Placeholder)",
    specialty: "Respiratory Medicine",
    hospital: "North East Medical College Hospital",
    department: "Respiratory Medicine",
    city: "Sylhet",
    sourceType: "verified_manual",
    sourceNote: "Placeholder seed for UI prototype",
    contact: {
      phone: "+8801711000003",
      appointment: "Phone booking"
    },
    availabilityNote: "Mon-Thu",
    tags: ["cough", "breathing_issue", "chest_pain"]
  },
  {
    id: "doc_004",
    name: "Neuromedicine Team (Placeholder)",
    specialty: "Neuromedicine",
    hospital: "Sylhet Women's Medical College Hospital",
    department: "Neuromedicine",
    city: "Sylhet",
    sourceType: "verified_manual",
    sourceNote: "Placeholder seed for UI prototype",
    contact: {
      phone: "+8801711000004",
      appointment: "Call chamber"
    },
    availabilityNote: "Weekend clinic",
    tags: ["dizziness", "weakness"]
  },
  {
    id: "doc_005",
    name: "Emergency Team (Placeholder)",
    specialty: "Emergency",
    hospital: "Sylhet MAG Osmani Medical College Hospital",
    department: "Emergency",
    city: "Sylhet",
    sourceType: "verified_manual",
    sourceNote: "Placeholder seed for UI prototype",
    contact: {
      phone: "+8801711000005",
      appointment: "Emergency desk"
    },
    availabilityNote: "24/7 hospital team",
    tags: ["chest_pain", "breathing_issue", "fever"]
  },
  {
    id: "doc_006",
    name: "Endocrinology Team (Placeholder)",
    specialty: "Endocrinology",
    hospital: "Mount Adora Hospital",
    department: "Endocrinology",
    city: "Sylhet",
    sourceType: "verified_manual",
    sourceNote: "Placeholder seed for UI prototype",
    contact: {
      phone: "+8801711000006",
      appointment: "Reception booking"
    },
    availabilityNote: "By appointment",
    tags: ["diabetes", "thyroid", "weight_change"]
  }
];
