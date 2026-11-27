import api from "@/lib/api";

export interface HomepageTrustPoint {
    text: string;
    isActive: boolean;
}

export interface HomepageFeatureCard {
    title: string;
    description: string;
    linkText: string;
    link: string;
    image: string;
    icon: string;
    theme: "dark" | "light";
    isActive: boolean;
}

export interface HomepageBadge {
    title: string;
    subtitle: string;
    icon: string;
    isActive: boolean;
}

export interface HomepageStatistic {
    label: string;
    value: string;
}

export interface HomepageData {
    heroHeading: string;
    heroHighlight: string;
    heroDescription: string;
    heroImage: string;
    appointmentText: string;
    appointmentLink: string;
    whatsappText: string;
    whatsappNumber: string;
    trustPoints: HomepageTrustPoint[];
    featureCards: HomepageFeatureCard[];
    badges: HomepageBadge[];
    ctaText: string;
    ctaLink: string;
    statistics: HomepageStatistic[];
    updatedAt: string;
}

export interface HomepageApiResponse {
    success: boolean;
    message: string;
    data: HomepageData;
}

class HomepageService {
    async getHomepage(): Promise<HomepageApiResponse> {
        const { data } = await api.get<HomepageApiResponse>("/website/homepage");
        return data;
    }
}

export default new HomepageService();
