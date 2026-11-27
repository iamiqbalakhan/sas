import api from "@/lib/api";

export interface ServiceIntro {
    eyebrow: string;
    heading: string;
    paragraph: string;
    image: string;
    ctaLabel: string;
    ctaHref: string;
}

export interface ServicePoint {
    title: string;
    detail: string;
}

export interface ServiceWhyChoose {
    eyebrow: string;
    heading: string;
    points: ServicePoint[];
    ctaLabel: string;
    ctaHref: string;
}

export interface ServiceStep {
    number: string;
    title: string;
    detail: string;
}

export interface ServiceProcess {
    eyebrow: string;
    heading: string;
    paragraph: string;
    steps: ServiceStep[];
}

export interface ServiceOffering {
    title: string;
    detail: string;
    image: string;
}

export interface ServiceOfferings {
    eyebrow: string;
    heading: string;
    paragraph: string;
    items: ServiceOffering[];
}

export interface Service {
    seo?: import("@/lib/cms").Seo;
    id: string;
    slug: string;
    navLabel: string;
    title: string;
    tagline: string;
    heroImage: string;
    iconKey: string;
    intro: ServiceIntro;
    whyChoose: ServiceWhyChoose;
    process: ServiceProcess;
    offerings: ServiceOfferings;
    metaDescription: string;
    status: "draft" | "active" | "inactive";
    featured: boolean;
    displayOrder: number;
    createdAt: string;
    updatedAt: string;
}

export interface ServicesMeta {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export interface ServicesApiResponse {
    success: boolean;
    message: string;
    data: Service[];
    meta?: ServicesMeta;
}

export interface ServiceApiResponse {
    success: boolean;
    message: string;
    data: Service;
}

export interface ServiceListParams {
    page?: number;
    limit?: number;
    search?: string;
    status?: "draft" | "active" | "inactive";
    featured?: boolean;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
}

class ServicesService {
    async getPublicServices(
        params?: {
            limit?: number;
            search?: string;
            featured?: boolean;
        }
    ): Promise<Service[]> {
        const { data } = await api.get<ServicesApiResponse>(
            "/services",
            { params }
        );

        return data.data;
    }

    async getPublicService(slug: string): Promise<Service> {
        const { data } = await api.get<ServiceApiResponse>(
            `/services/${encodeURIComponent(slug)}`
        );

        return data.data;
    }
}

export default new ServicesService();