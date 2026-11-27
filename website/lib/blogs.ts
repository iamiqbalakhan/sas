export type BlogBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; text: string }
  | { type: "factGrid"; items: { label: string; value: string }[] }
  | { type: "categoryList"; categories: { title: string; items: string[] }[] }
  | { type: "compareGrid"; columns: { title: string; items: string[] }[] }
  | { type: "steps"; items: { title: string; description: string }[] }
  | {
      type: "cta";
      heading: string;
      phone: string;
      website: string;
      address: string;
    };

export type BlogPost = {
  slug: string;
  title: string;
  date: string;
  author: string;
  excerpt: string;
  image: string;
  promo?: { org: string; location: string; price: string; badge: string };
  body?: BlogBlock[];
};

export const blogs: BlogPost[] = [
  {
    slug: "why-the-diamond-full-body-checkup-is-dubais-best-health-investment",
    title: "Why the Diamond Full Body Checkup Is Dubai's Best Health Investment",
    date: "August 22, 2026",
    author: "SAS Homecares",
    excerpt:
      "Ultimate Guide to Preventive Care: Why the Diamond Full Body Checkup Is Dubai's Best Health Investment.",
    image:
      "https://sashomecares.com/wp-content/uploads/2026/08/ChatGPT-Image-Aug-23-2026-12_14_58-AM.png",
    promo: {
      org: "SILA AL SHIFA HOME HEALTH CARE",
      location: "DUBAI, UAE",
      price: "AED 599",
      badge: "SPECIAL PRICE",
    },
    body: [
      {
        type: "paragraph",
        text: "In today's fast-paced environment, prioritizing health often takes a back seat to daily work demands and personal commitments. However, modern preventive medicine consistently demonstrates that early detection remains the single most effective tool for managing chronic illnesses, identifying metabolic changes, and supporting long-term vitality. To bridge the gap between busy schedules and clinical healthcare, Sila Al Shifa Home Health Care offers the Diamond Full Body Package — a comprehensive diagnostic checkup featuring over 125+ individual tests delivered directly to your home or office in Dubai.",
      },
      {
        type: "factGrid",
        items: [
          { label: "Total Tests", value: "125+ Comprehensive Parameters" },
          { label: "Home Collection", value: "100% Free Service Across Dubai" },
          {
            label: "Accreditation",
            value: "ISO Certified, CAP Accredited, DHA Approved",
          },
          { label: "Consultation", value: "Includes Free Doctor Follow-Up" },
          { label: "Turnaround", value: "Fast Same-Day / Next-Day Reports" },
          {
            label: "Confidentiality",
            value: "Secure & 100% Confidential Digital Delivery",
          },
        ],
      },
      {
        type: "heading",
        text: "What Makes the Diamond Full Body Package Essential?",
      },
      {
        type: "paragraph",
        text: "Unlike basic blood panels that measure only routine markers, the Diamond Full Body Package provides an extensive baseline of your internal health. It evaluates cardiovascular risk, metabolic efficiency, liver and kidney performance, hormonal balance, micronutrient reserves, and early cancer markers.",
      },
      {
        type: "heading",
        text: "Detailed Breakdown of Diagnostic Categories",
      },
      {
        type: "categoryList",
        categories: [
          {
            title: "Heart & Cardiovascular Health",
            items: [
              "Homocysteine — key vascular health marker",
              "Lipoprotein(a) & Apo B — plaque risk indicators",
              "hs-CRP — high-sensitivity inflammation marker",
              "Lipid Profile — Total Cholesterol, HDL, LDL, VLDL, Triglycerides, TC/HDL & LDL/HDL ratio",
            ],
          },
          {
            title: "Diabetes & Metabolic Profile",
            items: [
              "Fasting Blood Sugar (FBS)",
              "HbA1c — 3-month average glucose control",
              "Average Blood Glucose (ABG)",
              "Fasting Insulin & HOMA-IR — early insulin resistance assessment",
            ],
          },
          {
            title: "Hormonal Balance",
            items: [
              "Thyroid Panel — TSH, Free T3, Free T4, Total T3, Total T4",
              "Androgen & Reproductive — Free & Total Testosterone, FSH, LH, Prolactin, Estradiol (E2), Progesterone",
              "Adrenal Care — Cortisol, DHEA-S, SHBG",
            ],
          },
          {
            title: "Organ Health (Liver & Kidney)",
            items: [
              "Liver Function — Bilirubin (Total, Direct, Indirect), SGOT, SGPT, GGT, Alkaline Phosphatase, Total Protein, Albumin, Globulin",
              "Renal Function — BUN, Creatinine, BUN/Creatinine Ratio, eGFR, Uric Acid, Serum Calcium",
            ],
          },
          {
            title: "Nutrition & Micronutrients",
            items: [
              "Vitamin D & Vitamin B12",
              "Iron Profile — Total Iron, Ferritin, TIBC, Saturation %",
              "Essential Minerals — Magnesium, Phosphorus, Folate",
            ],
          },
          {
            title: "Cancer Screening Markers",
            items: [
              "Male Markers — PSA & Free PSA (Prostate)",
              "Female Markers — CA125 (Ovarian), CA15.3 (Breast)",
              "General Markers — AFP (Liver), BHCG, CEA (Colorectal/Pancreatic)",
            ],
          },
          {
            title: "Complete Blood Count (21 Parameters)",
            items: [
              "Hemoglobin, Hematocrit (PCV), Platelet Count",
              "Total WBC & RBC Counts",
              "Differential Count — Neutrophils, Lymphocytes, Monocytes, Eosinophils, Basophils",
              "Red Cell Indices — MCV, MCH, MCHC, RDW-SD, RDW-CV, MPV",
            ],
          },
          {
            title: "Urine, Pancreas & Other Panels",
            items: [
              "Urinogram & Complete Urine Analysis — 20+ parameters",
              "Pancreatic Health — Serum Amylase & Lipase",
              "Arthritis Profile — RA Factor, ANA, Phosphorus",
              "Electrolytes — Sodium, Potassium, Chloride",
              "Infectious & Allergy — TPHA, IgE",
            ],
          },
        ],
      },
      { type: "heading", text: "Why Choose Home Health Care with Sila Al Shifa?" },
      {
        type: "paragraph",
        text: "Navigating Dubai traffic and spending time in clinic waiting rooms can make preventive healthcare feel cumbersome. Sila Al Shifa Home Health Care solves this by bringing certified clinical excellence directly to your home or office.",
      },
      {
        type: "compareGrid",
        columns: [
          {
            title: "Clinical Excellence",
            items: [
              "DHA Certified Medical Staff & Labs",
              "ISO Certified & CAP Accredited",
              "Advanced Diagnostic Technologies",
              "Free Doctor Consultation for Result Review",
            ],
          },
          {
            title: "Convenience & Service",
            items: [
              "Free Home Sample Collection across Dubai",
              "24/7 Service Availability",
              "Fast Same-Day or Next-Day Reports",
              "100% Secure & Confidential Digital Delivery",
            ],
          },
        ],
      },
      { type: "heading", text: "How the Process Works" },
      {
        type: "steps",
        items: [
          {
            title: "Book Your Appointment",
            description:
              "Contact the team via WhatsApp or phone at +971 54 730 6263 or visit sashomecares.com.",
          },
          {
            title: "At-Home Sample Collection",
            description:
              "A DHA-certified healthcare professional visits your location at your preferred time to collect blood and urine samples safely.",
          },
          {
            title: "Laboratory Analysis",
            description:
              "Samples are analyzed using high-precision diagnostic equipment in accredited facilities.",
          },
          {
            title: "Fast Digital Report Delivery",
            description:
              "Receive your confidential digital results within 24 hours.",
          },
          {
            title: "Doctor Consultation",
            description:
              "Discuss your diagnostic findings with a medical doctor to receive actionable recommendations.",
          },
        ],
      },
      {
        type: "cta",
        heading: "Book Your Diamond Full Body Package Today",
        phone: "+971 54 730 6263",
        website: "sashomecares.com",
        address:
          "Office M16, Karama Gold Building (Near Central Bus Station), Al Karama, Bur Dubai, Dubai, UAE",
      },
    ],
  },
  {
    slug: "full-body-check-up-in-dubai-comprehensive-health-screening-sila-al-shifa",
    title:
      "Full Body Check-Up in Dubai | Comprehensive Health Screening | Sila Al Shifa",
    date: "August 5, 2026",
    author: "SAS Homecares",
    excerpt:
      "Full Body Check-Up in Dubai: Your Complete Guide to Preventive Healthcare. Book a comprehensive full body check-up in Dubai with Sila Al Shifa.",
    image:
      "https://sashomecares.com/wp-content/uploads/2026/08/ChatGPT-Image-Aug-23-2026-12_14_58-AM.png",
  },
  {
    slug: "doctor-at-home-in-dubai-professional-medical-care-at-your-doorstep-with-sila-al-shifa",
    title:
      "Doctor at Home in Dubai: Professional Medical Care at Your Doorstep with Sila Al Shifa",
    date: "July 31, 2026",
    author: "SAS Homecares",
    excerpt:
      "Doctor at Home in Dubai: Quality Healthcare Without Leaving Your Home. Getting medical attention shouldn't always require a trip to a clinic or hospital.",
    image:
      "https://sashomecares.com/wp-content/uploads/2026/08/ChatGPT-Image-Aug-23-2026-12_14_58-AM.png",
  },
  {
    slug: "best-nurse-at-home-in-dubai-24-7-home-healthcare-services-sila-al-shifa",
    title:
      "Best Nurse at Home in Dubai | 24/7 Home Healthcare Services | Sila Al Shifa",
    date: "July 30, 2026",
    author: "SAS Homecares",
    excerpt:
      "Best Nurse at Home in Dubai: Trusted Home Healthcare Services by Sila Al Shifa. Looking for the best nurse at home in Dubai?",
    image:
      "https://sashomecares.com/wp-content/uploads/2026/08/ChatGPT-Image-Aug-23-2026-12_14_58-AM.png",
  },
  {
    slug: "why-more-families-in-dubai-are-choosing-healthcare-at-home-in-2026",
    title: "Why More Families in Dubai Are Choosing Healthcare at Home in 2026",
    date: "July 25, 2026",
    author: "SAS Homecares",
    excerpt:
      "Healthcare at Home in Dubai | Benefits of Home Healthcare Services. Discover why more families in Dubai are choosing home healthcare.",
    image:
      "https://sashomecares.com/wp-content/uploads/2026/08/ChatGPT-Image-Aug-23-2026-12_14_58-AM.png",
  },
  {
    slug: "home-blood-test-in-dubai",
    title: "Home Blood Test in Dubai",
    date: "July 18, 2026",
    author: "SAS Homecares",
    excerpt:
      "Home Blood Test in Dubai: Convenient, Accurate & Hassle-Free Healthcare at Your Doorstep.",
    image:
      "https://sashomecares.com/wp-content/uploads/2026/08/ChatGPT-Image-Aug-23-2026-12_14_58-AM.png",
  },
  {
    slug: "food-allergy-intolerance-check-up-in-dubai",
    title: "Food Allergy & Intolerance Check-up in Dubai",
    date: "July 16, 2026",
    author: "SAS Homecares",
    excerpt:
      "Identify Hidden Food Triggers for Better Health. Are certain foods making you feel unwell?",
    image:
      "https://sashomecares.com/wp-content/uploads/2026/08/ChatGPT-Image-Aug-23-2026-12_14_58-AM.png",
  },
  {
    slug: "how-iv-therapy-improves-wellness",
    title: "How IV Therapy Improves Wellness",
    date: "July 9, 2026",
    author: "SAS Homecares",
    excerpt:
      "How IV Therapy Improves Wellness: A Complete Guide to Better Health in Dubai.",
    image:
      "https://sashomecares.com/wp-content/uploads/2026/08/ChatGPT-Image-Aug-23-2026-12_14_58-AM.png",
  },
  {
    slug: "home-healthcare-is-growing-in-dubai",
    title: "Home Healthcare is Growing in Dubai",
    date: "July 7, 2026",
    author: "SAS Homecares",
    excerpt:
      "Why Home Healthcare Is Growing in Dubai: Convenience, Busy Lifestyle, Advanced Technology.",
    image:
      "https://sashomecares.com/wp-content/uploads/2026/08/ChatGPT-Image-Aug-23-2026-12_14_58-AM.png",
  },
];

export function getBlogBySlug(slug: string) {
  return blogs.find((b) => b.slug === slug);
}