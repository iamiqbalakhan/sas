export type DripCategory =
    | "Hydration"
    | "Immune Support"
    | "Skin & Beauty"
    | "Recovery"
    | "Energy & Wellness"
    | "Fitness";

export type Drip = {
    slug: string;
    title: string;
    category: DripCategory;
    description: string;
    tag?: string;
    price?: string; // e.g. "AED 399" - leave undefined to hide
    image?: string;
};

// Change any image here. Domain must be allowed in next.config (see bottom of answer).
export const IMAGES = {
    hero: "https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=1600&q=80",
    standardA:
        "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1200&q=80",
    standardB:
        "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80",
    cta: "https://images.unsplash.com/photo-1631815588090-d4bfec5b1ccb?auto=format&fit=crop&w=1600&q=80",
    categories: {
        Hydration:
            "https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=900&q=80",
        "Immune Support":
            "https://images.unsplash.com/photo-1610348725531-843dff563e2c?auto=format&fit=crop&w=900&q=80",
        "Skin & Beauty":
            "https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&w=900&q=80",
        Recovery:
            "https://images.unsplash.com/photo-1631815588090-d4bfec5b1ccb?auto=format&fit=crop&w=900&q=80",
        "Energy & Wellness":
            "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=900&q=80",
        Fitness:
            "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=80",
    } as Record<DripCategory, string>,
};

export const categories: DripCategory[] = [
    "Hydration",
    "Immune Support",
    "Skin & Beauty",
    "Recovery",
    "Energy & Wellness",
    "Fitness",
];

export const drips: Drip[] = [
    {
        slug: "express-hydration",
        title: "Express Hydration Drip",
        category: "Hydration",
        tag: "Quick session",
        description:
            "A fluid-focused drip designed to help replenish hydration after travel, heat exposure or a busy schedule.",
        image: "https://res.cloudinary.com/xci9qwsr/image/upload/v1790954194/01-express-hydration-drip.svg",
    },
    {
        slug: "classic-hydration",
        title: "Classic Hydration & Vitamins",
        category: "Hydration",
        tag: "Popular",
        description:
            "Hydration fluids combined with commonly used vitamins and minerals, selected by the clinician after assessment.",
        image: "https://res.cloudinary.com/xci9qwsr/image/upload/v1790954195/02-classic-hydration-vitamins.svg",
    },
    {
        slug: "immune-support",
        title: "Immune Support Drip",
        category: "Immune Support",
        tag: "Popular",
        description:
            "A supportive blend often chosen during seasonal changes or periods of increased stress on the body.",
        image: "https://res.cloudinary.com/xci9qwsr/image/upload/v1790954196/03-immune-support-drip.svg",
    },
    {
        slug: "vitamin-c",
        title: "Vitamin C Drip",
        category: "Immune Support",
        description:
            "Vitamin C delivered through a drip, suitable only after your clinician confirms it is appropriate for you.",
        image: "https://res.cloudinary.com/xci9qwsr/image/upload/v1790954197/04-vitamin-c-drip.svg",
    },
    {
        slug: "vitamin-d",
        title: "Vitamin D Support Drip",
        category: "Energy & Wellness",
        description:
            "For people who may benefit from vitamin D support. Blood results and medical history guide the decision.",
        image: "https://res.cloudinary.com/xci9qwsr/image/upload/v1790954198/05-vitamin-d-support-drip.svg",
    },
    {
        slug: "energy-boost",
        title: "Energy Boost Drip",
        category: "Energy & Wellness",
        description:
            "A B-vitamin focused drip commonly requested by people feeling run down or tired.",
        image: "https://res.cloudinary.com/xci9qwsr/image/upload/v1790954199/06-energy-boost-drip.svg",
    },
    {
        slug: "anti-stress",
        title: "Anti-Stress Drip",
        category: "Energy & Wellness",
        description:
            "Magnesium and vitamin support designed to fit into a broader plan for managing stress and rest.",
        image: "https://res.cloudinary.com/xci9qwsr/image/upload/v1790954200/07-anti-stress-drip.svg",
    },
    {
        slug: "glutathione-glow",
        title: "Glutathione Glow Drip",
        category: "Skin & Beauty",
        tag: "Beauty",
        description:
            "An antioxidant-focused drip often chosen as part of a skin and wellness routine.",
        image: "https://res.cloudinary.com/xci9qwsr/image/upload/v1790954201/08-glutathione-glow-drip.svg",
    },
    {
        slug: "skin-hair-nails",
        title: "Skin, Hair & Nails Drip",
        category: "Skin & Beauty",
        description:
            "Vitamins and nutrients commonly associated with skin, hair and nail health, tailored to your assessment.",
        image: "https://res.cloudinary.com/xci9qwsr/image/upload/v1790954202/09-skin-hair-nails-drip.svg",
    },
    {
        slug: "nad-plus",
        title: "NAD+ Drip",
        category: "Skin & Beauty",
        tag: "Assessment required",
        description:
            "A longer-format infusion. Availability, dose and suitability are confirmed by a clinician before booking.",
        image: "https://res.cloudinary.com/xci9qwsr/image/upload/v1790954204/10-nad-drip.svg",
    },
    {
        slug: "hangover-recovery",
        title: "Hangover Recovery Drip",
        category: "Recovery",
        description:
            "Fluids and supportive nutrients aimed at helping you feel more comfortable after a heavy night or long day.",
        image: "https://res.cloudinary.com/xci9qwsr/image/upload/v1790954205/11-hangover-recovery-drip.svg",
    },
    {
        slug: "muscle-recovery",
        title: "Muscle Recovery Drip",
        category: "Fitness",
        description:
            "A recovery-focused blend for active people after intense training, guided by your clinician.",
        image: "https://res.cloudinary.com/xci9qwsr/image/upload/v1790954206/12-muscle-recovery-drip.svg",
    },
    {
        slug: "performance-support",
        title: "Performance Support Drip",
        category: "Fitness",
        description:
            "Hydration and nutrient support for athletes and regular gym-goers, tailored to your needs.",
        image: "https://res.cloudinary.com/xci9qwsr/image/upload/v1790954207/13-performance-support-drip.svg",
    },
];

export const standards = [
    {
        step: "01",
        eyebrow: "Sterile fluids",
        title: "Hospital-grade fluids and single-use equipment.",
        text: "Each session begins with sterile fluids and single-use, sealed equipment that is checked in front of you before anything is opened.",
        image: "https://res.cloudinary.com/xci9qwsr/image/upload/v1790954910/Sterile_Fluids.png",
    },
    {
        step: "02",
        eyebrow: "Clinician-guided",
        title: "Your drip is chosen after assessment, not before.",
        text: "A healthcare professional reviews your health history, medications and goals, then confirms which drip, if any, is appropriate.",
        image: "https://res.cloudinary.com/xci9qwsr/image/upload/v1790954976/clinical-guided.png",
    },
    {
        step: "03",
        eyebrow: "Safe handling",
        title: "Sealed, labelled and handled with care.",
        text: "Products are stored and transported with appropriate handling, and labels and expiry details are verified before use.",
        image: "https://res.cloudinary.com/xci9qwsr/image/upload/v1790955104/safe-handeling.png",
    },
    {
        step: "04",
        eyebrow: "Trained hands",
        title: "Administered by qualified nurses.",
        text: "A trained healthcare professional places the cannula, monitors you during the session and explains aftercare before leaving.",
        image: "https://res.cloudinary.com/xci9qwsr/image/upload/v1790955224/trained-hamnds.png",
    },
];

export const comparison = [
    { label: "Administered at your home or hotel", us: true, other: false },
    { label: "No travel or waiting room", us: true, other: false },
    { label: "Assessment before treatment", us: true, other: true },
    { label: "Qualified healthcare professional", us: true, other: true },
    { label: "Flexible appointment times", us: true, other: false },
    { label: "Care guidance after your session", us: true, other: false },
];

export const faqs = [
    {
        q: "How does an at-home IV drip session work?",
        a: "You request an appointment, our team contacts you to understand your needs, and a healthcare professional completes an assessment. If a drip is suitable, a nurse visits at your chosen time and location.",
    },
    {
        q: "How long does a session take?",
        a: "Session length depends on the drip selected and your individual needs. Our team will give you an estimate when confirming your appointment.",
    },
    {
        q: "Is IV therapy suitable for everyone?",
        a: "No. Suitability depends on your health history, current medications and clinical assessment. The healthcare professional makes the final decision.",
    },
    {
        q: "How do I know which drip is right for me?",
        a: "You do not need to decide alone. Tell us your goals when you request an appointment and the clinician will recommend suitable options after assessment.",
    },
    {
        q: "What if I have a medical condition or take medication?",
        a: "Please tell our team when booking. Some conditions and medicines affect whether IV therapy is appropriate, and the clinician will advise you.",
    },
    {
        q: "Can I book for a group, event or hotel stay?",
        a: "Yes, contact our team with the number of people, location and preferred time, and we will check what can be arranged.",
    },
];

export const fallbackSteps = [
    {
        number: "01",
        title: "Request an appointment",
        detail:
            "Send your preferred date, location and contact details, and tell us which drip interests you.",
    },
    {
        number: "02",
        title: "Speak with our team",
        detail:
            "We contact you to understand your needs and explain the next steps.",
    },
    {
        number: "03",
        title: "Assessment and care",
        detail:
            "A qualified healthcare professional assesses your suitability before any treatment.",
    },
];