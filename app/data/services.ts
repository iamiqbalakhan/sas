import {
    Stethoscope,
    Syringe,
    Activity,
    HeartPulse,
    FlaskConical,
    Baby,
    Users,
    type LucideIcon,
} from "lucide-react";

export interface ServicePoint {
    title: string;
    detail: string;
}

export interface ProcessStep {
    number: string;
    title: string;
    detail: string;
}

export interface OfferingItem {
    title: string;
    detail: string;
    image: string;
}

export interface Service {
    slug: string;
    /** Short label used in nav menus / homepage service cards */
    navLabel: string;
    /** Full page title, e.g. "Doctor At Home Services" */
    title: string;
    /** One-line tagline under the hero title */
    tagline: string;
    heroImage: string;
    icon: LucideIcon;

    intro: {
        eyebrow: string;
        heading: string;
        paragraph: string;
        image: string;
        ctaLabel: string;
        ctaHref: string;
    };

    whyChoose: {
        eyebrow: string;
        heading: string;
        points: ServicePoint[];
        ctaLabel: string;
        ctaHref: string;
    };

    process: {
        eyebrow: string;
        heading: string;
        paragraph: string;
        steps: ProcessStep[];
    };

    offerings: {
        eyebrow: string;
        heading: string;
        paragraph: string;
        items: OfferingItem[];
    };

    /** Used in generateMetadata for SEO */
    metaDescription: string;
}

export const services: Service[] = [
    {
        slug: "doctor-at-home",
        navLabel: "Doctor At Home",
        title: "Doctor At Home Services",
        tagline:
            "Bringing clinical expertise to the comfort of your home for safer, faster recovery and ongoing health management.",
        heroImage:
            "https://sashomecares.com/wp-content/uploads/2026/05/Doctor-At-Home.webp",
        icon: Stethoscope,

        intro: {
            eyebrow: "We are Sila Al Shifa Home Healthcare",
            heading: "Professional Medical Care, Right at Your Doorstep.",
            paragraph:
                "When visiting a clinic or hospital becomes difficult due to mobility issues or health fragility, SAS Homecare brings the doctor to you. Our Doctor At Home service provides professional medical consultations, diagnostic monitoring, and personalized treatment plans in the most comfortable environment possible — your own home.",
            image:
                "https://sashomecares.com/wp-content/uploads/2026/05/Doctor-At-Home.webp",
            ctaLabel: "Book an Appointment",
            ctaHref: "/book-appointment",
        },

        whyChoose: {
            eyebrow: "Why Choose Sila Al Shifa Home Healthcare",
            heading: "Why Choose Our Doctor At Home Service?",
            points: [
                {
                    title: "Reduced Hospital Risk",
                    detail:
                        "Avoid the stress of travel and the risk of exposure to infections in busy clinic waiting rooms.",
                },
                {
                    title: "Personalized Attention",
                    detail:
                        "Without the rush of a busy clinic, our doctors have the time to listen, explain, and coordinate care with your family.",
                },
                {
                    title: "Comfort & Dignity",
                    detail:
                        "Receiving care at home reduces anxiety for seniors, leading to better cooperation and faster health improvements.",
                },
                {
                    title: "Seamless Coordination",
                    detail:
                        "Our doctors work directly with our caregivers to ensure medical advice is immediately integrated into your daily care routine.",
                },
            ],
            ctaLabel: "Contact Us Now",
            ctaHref: "/contact",
        },

        process: {
            eyebrow: "Our Process",
            heading: "Our Appointment Booking Procedure",
            paragraph:
                "We have designed a simple, three-step procedure to help us understand your family's unique requirements and match you with the right specialist quickly.",
            steps: [
                {
                    number: "1",
                    title: "Initial Triage",
                    detail:
                        "Call our team to describe your symptoms or medical needs so we can send the right specialist.",
                },
                {
                    number: "2",
                    title: "Home Visit",
                    detail:
                        "A qualified doctor arrives at your home with the necessary equipment for a thorough examination.",
                },
                {
                    number: "3",
                    title: "Treatment Plan",
                    detail:
                        "A clear, written plan is provided to you and your caregiver, outlining medications, next steps, and follow-up requirements.",
                },
            ],
        },

        offerings: {
            eyebrow: "Our Offerings",
            heading: "What We Provide",
            paragraph:
                "We offer a range of medical services tailored for home-bound patients:",
            items: [
                {
                    title: "General Check-ups",
                    detail:
                        "Regular health monitoring for chronic conditions like hypertension, diabetes, and heart disease.",
                    image:
                        "https://sashomecares.com/wp-content/uploads/2026/05/Doctor-At-Home.webp",
                },
                {
                    title: "Post-Operative Care",
                    detail:
                        "Monitoring surgical sites, managing pain, and ensuring a smooth recovery after hospital discharge.",
                    image:
                        "https://sashomecares.com/wp-content/uploads/2026/05/Doctor-At-Home.webp",
                },
                {
                    title: "Diagnostic Services",
                    detail:
                        "On-site blood pressure monitoring, glucose testing, and basic vitals assessment.",
                    image:
                        "https://sashomecares.com/wp-content/uploads/2026/05/Doctor-At-Home.webp",
                },
                {
                    title: "Medication Management",
                    detail:
                        "Reviewing prescriptions to prevent errors and ensure your loved one is on the correct dosage.",
                    image:
                        "https://sashomecares.com/wp-content/uploads/2026/05/Doctor-At-Home.webp",
                },
                {
                    title: "Coordination with Specialists",
                    detail:
                        "We act as your primary liaison, communicating with your specialists to ensure a unified health strategy.",
                    image:
                        "https://sashomecares.com/wp-content/uploads/2026/05/Doctor-At-Home.webp",
                },
            ],
        },

        metaDescription:
            "Doctor At Home in Dubai — DHA-licensed doctors for consultations, diagnostics, and treatment plans delivered at your doorstep.",
    },

    // -----------------------------------------------------------------------
    // TODO: The 6 services below are scaffolded with the SAME shape as
    // "doctor-at-home" above so the [slug] page renders correctly for all of
    // them, but the copy is placeholder. Replace text/images with real content
    // from each corresponding WordPress page when ready — the structure
    // (intro / whyChoose / process / offerings) does not need to change.
    // -----------------------------------------------------------------------
    {
        slug: "nurse-at-home",
        navLabel: "Nurse at Home",
        title: "Nurse At Home Services",
        tagline:
            "Skilled, compassionate nursing care delivered wherever you feel most comfortable.",
        heroImage:
            "https://sashomecares.com/wp-content/uploads/2026/06/nurse-at-home-img.jpg",
        icon: Syringe,
        intro: {
            eyebrow: "We are Sila Al Shifa Home Healthcare",
            heading: "Skilled Nursing Care, Delivered to Your Home.",
            paragraph:
                "Our licensed nurses provide hands-on clinical support — from wound care to medication administration — so your loved one recovers safely without leaving home.",
            image:
                "https://sashomecares.com/wp-content/uploads/2026/05/Doctor-At-Home.webp",
            ctaLabel: "Book an Appointment",
            ctaHref: "/book-appointment",
        },
        whyChoose: {
            eyebrow: "Why Choose Sila Al Shifa Home Healthcare",
            heading: "Why Choose Our Nurse At Home Service?",
            points: [
                {
                    title: "DHA-Licensed Nurses",
                    detail:
                        "Every nurse is certified and background-verified before entering your home.",
                },
                {
                    title: "Continuity of Care",
                    detail:
                        "The same nurse is assigned to your case wherever possible, for consistency and trust.",
                },
                {
                    title: "Flexible Scheduling",
                    detail:
                        "From single visits to round-the-clock shifts, care is scheduled around your needs.",
                },
                {
                    title: "Family Involvement",
                    detail:
                        "We keep family members informed and involved in every step of the care plan.",
                },
            ],
            ctaLabel: "Contact Us Now",
            ctaHref: "/contact",
        },
        process: {
            eyebrow: "Our Process",
            heading: "How Nursing Care Is Arranged",
            paragraph:
                "A simple three-step process to get the right nurse to your door quickly.",
            steps: [
                {
                    number: "1",
                    title: "Initial Assessment",
                    detail:
                        "Tell us about the care required so we can match the right nurse.",
                },
                {
                    number: "2",
                    title: "Home Visit",
                    detail: "A qualified nurse arrives fully equipped for the visit.",
                },
                {
                    number: "3",
                    title: "Ongoing Care Plan",
                    detail:
                        "A documented plan is shared with your family and updated as needed.",
                },
            ],
        },
        offerings: {
            eyebrow: "Our Offerings",
            heading: "What We Provide",
            paragraph: "Nursing services tailored for home-bound patients:",
            items: [
                {
                    title: "Wound Care & Dressing",
                    detail: "Sterile wound management and dressing changes at home.",
                    image:
                        "https://sashomecares.com/wp-content/uploads/2026/05/Doctor-At-Home.webp",
                },
                {
                    title: "Medication Administration",
                    detail: "Injections, IV lines, and medication schedules managed safely.",
                    image:
                        "https://sashomecares.com/wp-content/uploads/2026/05/Doctor-At-Home.webp",
                },
                {
                    title: "Vitals Monitoring",
                    detail: "Routine checks of blood pressure, oxygen, and glucose levels.",
                    image:
                        "https://sashomecares.com/wp-content/uploads/2026/05/Doctor-At-Home.webp",
                },
            ],
        },
        metaDescription:
            "Nurse At Home in Dubai — DHA-licensed nursing care including wound care, medication administration, and vitals monitoring.",
    },

    {
        slug: "iv-therapy-at-home",
        navLabel: "IV Therapy at Home",
        title: "IV Therapy At Home Services",
        tagline: "Hydration, vitamin, and recovery drips administered safely at home.",
        heroImage:
            "https://sashomecares.com/wp-content/uploads/2026/06/iv-therapy-at-home-img.jpg",
        icon: Activity,
        intro: {
            eyebrow: "We are Sila Al Shifa Home Healthcare",
            heading: "IV Therapy, Without the Clinic Visit.",
            paragraph:
                "From rehydration to vitamin infusions, our licensed nurses administer IV therapy in your home under strict clinical protocols.",
            image:
                "https://sashomecares.com/wp-content/uploads/2026/05/Doctor-At-Home.webp",
            ctaLabel: "Book an Appointment",
            ctaHref: "/book-appointment",
        },
        whyChoose: {
            eyebrow: "Why Choose Sila Al Shifa Home Healthcare",
            heading: "Why Choose Our IV Therapy Service?",
            points: [
                {
                    title: "Certified Clinicians",
                    detail: "IV lines are placed and monitored by licensed nurses only.",
                },
                {
                    title: "Sterile Protocols",
                    detail: "Hospital-grade hygiene standards followed on every visit.",
                },
                {
                    title: "Fast Recovery",
                    detail: "Rehydration and nutrient support to speed up recovery time.",
                },
                {
                    title: "Comfortable Setting",
                    detail: "No waiting rooms — treatment happens on your own schedule.",
                },
            ],
            ctaLabel: "Contact Us Now",
            ctaHref: "/contact",
        },
        process: {
            eyebrow: "Our Process",
            heading: "How IV Therapy Is Arranged",
            paragraph: "A simple three-step process to get your drip started safely.",
            steps: [
                { number: "1", title: "Consultation", detail: "We assess your needs and suitability for IV therapy." },
                { number: "2", title: "Home Visit", detail: "A nurse arrives with sterile equipment and the prescribed formula." },
                { number: "3", title: "Monitoring", detail: "Vitals are monitored throughout and after the infusion." },
            ],
        },
        offerings: {
            eyebrow: "Our Offerings",
            heading: "What We Provide",
            paragraph: "IV therapy options available at home:",
            items: [
                { title: "Hydration Drips", detail: "Fluid and electrolyte replacement for dehydration.", image: "https://sashomecares.com/wp-content/uploads/2026/05/Doctor-At-Home.webp" },
                { title: "Vitamin Infusions", detail: "Immunity and energy-boosting vitamin blends.", image: "https://sashomecares.com/wp-content/uploads/2026/05/Doctor-At-Home.webp" },
                { title: "Recovery Drips", detail: "Post-illness or post-exertion recovery support.", image: "https://sashomecares.com/wp-content/uploads/2026/05/Doctor-At-Home.webp" },
            ],
        },
        metaDescription:
            "IV Therapy at Home in Dubai — hydration, vitamin, and recovery drips administered by licensed nurses.",
    },

    {
        slug: "physiotherapy-at-home",
        navLabel: "Physiotherapy At Home",
        title: "Physiotherapy At Home Services",
        tagline: "Guided rehabilitation and mobility support in your own space.",
        heroImage:
            "https://sashomecares.com/wp-content/uploads/2026/06/physiotherapy-at-home-img.webp",
        icon: HeartPulse,
        intro: {
            eyebrow: "We are Sila Al Shifa Home Healthcare",
            heading: "Physiotherapy That Comes to You.",
            paragraph:
                "Our licensed physiotherapists design and deliver rehabilitation programs at home, helping patients regain mobility and independence faster.",
            image:
                "https://sashomecares.com/wp-content/uploads/2026/06/physiotherapy-at-home-img.webp",
            ctaLabel: "Book an Appointment",
            ctaHref: "/book-appointment",
        },
        whyChoose: {
            eyebrow: "Why Choose Sila Al Shifa Home Healthcare",
            heading: "Why Choose Our Physiotherapy Service?",
            points: [
                { title: "Tailored Programs", detail: "Every plan is built around the patient's specific condition and goals." },
                { title: "Faster Recovery", detail: "Familiar surroundings help patients engage more consistently with therapy." },
                { title: "Equipped Therapists", detail: "Our team brings the tools needed for a full session at home." },
                { title: "Progress Tracking", detail: "Sessions are logged so improvement is visible and measurable." },
            ],
            ctaLabel: "Contact Us Now",
            ctaHref: "/contact",
        },
        process: {
            eyebrow: "Our Process",
            heading: "How Physiotherapy Is Arranged",
            paragraph: "A simple three-step process to start your recovery plan.",
            steps: [
                { number: "1", title: "Initial Assessment", detail: "A physiotherapist evaluates mobility and pain points." },
                { number: "2", title: "Home Sessions", detail: "Structured sessions are delivered on a set schedule." },
                { number: "3", title: "Progress Review", detail: "Plans are adjusted as strength and mobility improve." },
            ],
        },
        offerings: {
            eyebrow: "Our Offerings",
            heading: "What We Provide",
            paragraph: "Physiotherapy services tailored for home recovery:",
            items: [
                { title: "Post-Surgical Rehab", detail: "Structured recovery plans following orthopedic or major surgery.", image: "https://sashomecares.com/wp-content/uploads/2026/06/physiotherapy-at-home-img.webp" },
                { title: "Stroke Rehabilitation", detail: "Mobility and motor-function recovery support.", image: "https://sashomecares.com/wp-content/uploads/2026/06/physiotherapy-at-home-img.webp" },
                { title: "Pain Management", detail: "Targeted therapy for chronic back, joint, or muscle pain.", image: "https://sashomecares.com/wp-content/uploads/2026/06/physiotherapy-at-home-img.webp" },
            ],
        },
        metaDescription:
            "Physiotherapy at Home in Dubai — licensed physiotherapists delivering rehabilitation and mobility support at your doorstep.",
    },

    {
        slug: "specialized-care",
        navLabel: "Specialized Care",
        title: "Specialized Care Services",
        tagline: "Advanced, condition-specific care for complex medical needs.",
        heroImage:
            "https://sashomecares.com/wp-content/uploads/2026/06/specialized-care-services_.webp",
        icon: Users,
        intro: {
            eyebrow: "We are Sila Al Shifa Home Healthcare",
            heading: "Specialized Care for Complex Conditions.",
            paragraph:
                "For patients with chronic or complex conditions, we coordinate specialized care teams that manage everything from palliative support to disease-specific protocols.",
            image:
                "https://sashomecares.com/wp-content/uploads/2026/05/Doctor-At-Home.webp",
            ctaLabel: "Book an Appointment",
            ctaHref: "/book-appointment",
        },
        whyChoose: {
            eyebrow: "Why Choose Sila Al Shifa Home Healthcare",
            heading: "Why Choose Our Specialized Care Service?",
            points: [
                { title: "Condition-Specific Expertise", detail: "Care teams experienced with the specific diagnosis at hand." },
                { title: "Multi-Disciplinary Coordination", detail: "Doctors, nurses, and therapists work as one coordinated team." },
                { title: "Compassionate Approach", detail: "Dignity and comfort remain central to every care decision." },
                { title: "Family Support", detail: "Guidance and updates provided to family throughout care." },
            ],
            ctaLabel: "Contact Us Now",
            ctaHref: "/contact",
        },
        process: {
            eyebrow: "Our Process",
            heading: "How Specialized Care Is Arranged",
            paragraph: "A simple three-step process to build the right care team.",
            steps: [
                { number: "1", title: "Case Review", detail: "We review medical history and current condition in detail." },
                { number: "2", title: "Team Assignment", detail: "A specialized care team is matched to the case." },
                { number: "3", title: "Care Delivery", detail: "Ongoing care is delivered and monitored at home." },
            ],
        },
        offerings: {
            eyebrow: "Our Offerings",
            heading: "What We Provide",
            paragraph: "Specialized care programs available at home:",
            items: [
                { title: "Palliative Care", detail: "Comfort-focused care for advanced or terminal illness.", image: "https://sashomecares.com/wp-content/uploads/2026/05/Doctor-At-Home.webp" },
                { title: "Chronic Disease Management", detail: "Ongoing support for diabetes, cardiac, and respiratory conditions.", image: "https://sashomecares.com/wp-content/uploads/2026/05/Doctor-At-Home.webp" },
                { title: "Dementia & Alzheimer's Care", detail: "Specialized support for cognitive decline and memory conditions.", image: "https://sashomecares.com/wp-content/uploads/2026/05/Doctor-At-Home.webp" },
            ],
        },
        metaDescription:
            "Specialized Care at Home in Dubai — coordinated, condition-specific care teams for complex medical needs.",
    },

    {
        slug: "lab-test-at-home",
        navLabel: "Lab Test at Home",
        title: "Lab Test At Home Services",
        tagline: "Accurate diagnostics collected at home, results you can trust.",
        heroImage:
            "https://sashomecares.com/wp-content/uploads/2026/06/lab-test-at-home-img.webp",
        icon: FlaskConical,
        intro: {
            eyebrow: "We are Sila Al Shifa Home Healthcare",
            heading: "Lab Testing, Without Leaving Home.",
            paragraph:
                "Our trained phlebotomists collect samples at your home and coordinate with accredited labs, so you get accurate results without a clinic visit.",
            image:
                "https://sashomecares.com/wp-content/uploads/2026/05/Doctor-At-Home.webp",
            ctaLabel: "Book an Appointment",
            ctaHref: "/book-appointment",
        },
        whyChoose: {
            eyebrow: "Why Choose Sila Al Shifa Home Healthcare",
            heading: "Why Choose Our Lab Test Service?",
            points: [
                { title: "Accredited Labs", detail: "Samples are processed through certified diagnostic laboratories." },
                { title: "Trained Phlebotomists", detail: "Safe, comfortable sample collection every time." },
                { title: "Fast Turnaround", detail: "Digital results delivered as soon as they're ready." },
                { title: "Doctor Follow-Up", detail: "Results can be reviewed directly with our home-visit doctors." },
            ],
            ctaLabel: "Contact Us Now",
            ctaHref: "/contact",
        },
        process: {
            eyebrow: "Our Process",
            heading: "How Lab Testing Is Arranged",
            paragraph: "A simple three-step process to get tested at home.",
            steps: [
                { number: "1", title: "Book a Test", detail: "Tell us which tests are needed, or share a doctor's referral." },
                { number: "2", title: "Home Collection", detail: "A phlebotomist visits to collect the required samples." },
                { number: "3", title: "Digital Results", detail: "Results are shared securely once processing is complete." },
            ],
        },
        offerings: {
            eyebrow: "Our Offerings",
            heading: "What We Provide",
            paragraph: "Diagnostic services available at home:",
            items: [
                { title: "Blood Panels", detail: "Full blood count, lipid profile, and metabolic panels.", image: "https://sashomecares.com/wp-content/uploads/2026/05/Doctor-At-Home.webp" },
                { title: "Diabetes Screening", detail: "Glucose and HbA1c testing for diabetes monitoring.", image: "https://sashomecares.com/wp-content/uploads/2026/05/Doctor-At-Home.webp" },
                { title: "Custom Test Panels", detail: "Build a personalized panel based on your doctor's recommendation.", image: "https://sashomecares.com/wp-content/uploads/2026/05/Doctor-At-Home.webp" },
            ],
        },
        metaDescription:
            "Lab Test at Home in Dubai — accredited diagnostic testing with home sample collection and fast digital results.",
    },

    {
        slug: "new-born-babysitting",
        navLabel: "New Born & Babysitting",
        title: "New Born & Babysitting Services",
        tagline: "Trusted, trained care for newborns and infants at home.",
        heroImage:
            "https://sashomecares.com/wp-content/uploads/2026/06/new-born-babysitting-img.webp",
        icon: Baby,
        intro: {
            eyebrow: "We are Sila Al Shifa Home Healthcare",
            heading: "Caring Support for New Parents.",
            paragraph:
                "From newborn care essentials to overnight babysitting, our trained caregivers give new parents peace of mind and hands-on support at home.",
            image:
                "https://sashomecares.com/wp-content/uploads/2026/05/Doctor-At-Home.webp",
            ctaLabel: "Book an Appointment",
            ctaHref: "/book-appointment",
        },
        whyChoose: {
            eyebrow: "Why Choose Sila Al Shifa Home Healthcare",
            heading: "Why Choose Our Newborn & Babysitting Service?",
            points: [
                { title: "Trained Caregivers", detail: "Certified in newborn care, hygiene, and safety practices." },
                { title: "Flexible Hours", detail: "Day, night, or round-the-clock support available." },
                { title: "Parental Guidance", detail: "Practical support and guidance for first-time parents." },
                { title: "Background-Verified", detail: "Every caregiver is vetted before being matched to a family." },
            ],
            ctaLabel: "Contact Us Now",
            ctaHref: "/contact",
        },
        process: {
            eyebrow: "Our Process",
            heading: "How Newborn Care Is Arranged",
            paragraph: "A simple three-step process to get trusted support at home.",
            steps: [
                { number: "1", title: "Tell Us Your Needs", detail: "Share your schedule and the type of support required." },
                { number: "2", title: "Caregiver Match", detail: "We match you with a suitable, background-verified caregiver." },
                { number: "3", title: "Ongoing Support", detail: "Care continues on your schedule, with regular check-ins." },
            ],
        },
        offerings: {
            eyebrow: "Our Offerings",
            heading: "What We Provide",
            paragraph: "Care services for newborns and infants:",
            items: [
                { title: "Newborn Care", detail: "Feeding, bathing, and daily care routines for infants.", image: "https://sashomecares.com/wp-content/uploads/2026/05/Doctor-At-Home.webp" },
                { title: "Overnight Babysitting", detail: "Trusted overnight support so parents can rest.", image: "https://sashomecares.com/wp-content/uploads/2026/05/Doctor-At-Home.webp" },
                { title: "Postpartum Support", detail: "Care and guidance for mothers during recovery.", image: "https://sashomecares.com/wp-content/uploads/2026/05/Doctor-At-Home.webp" },
            ],
        },
        metaDescription:
            "New Born & Babysitting care in Dubai — trained, background-verified caregivers for infants at home.",
    },
];

export function getServiceBySlug(slug: string): Service | undefined {
    return services.find((s) => s.slug === slug);
}

export function getAllServiceSlugs(): string[] {
    return services.map((s) => s.slug);
}