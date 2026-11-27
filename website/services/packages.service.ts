import api from "@/lib/api";

export interface PackageBiomarkerCategory {
    title: string;
    items: string[];
}

export interface PackageBiomarkers {
    totalCount: number;
    categories: PackageBiomarkerCategory[];
}

export interface PackagePreparation {
    title: string;
    points: string[];
}

export interface PackageHomeCollection {
    title: string;
    description: string;
    locations: string[];
}

export interface PackageReports {
    title: string;
    description: string;
    standardTurnaround: string;
    specializedTurnaround: string;
}

export interface PackageInstallment {
    enabled: boolean;
    count: number | null;
    amount: number | null;
    provider: string;
}

export interface PackagePricing {
    amount: number;
    currency: string;
    displayPrice: string;
    billingUnit: string;
    monthlyStartingPrice: number | null;
    installment: PackageInstallment;
}

export interface Package {
    seo?: import("@/lib/cms").Seo;
    id: string;
    slug: string;
    navLabel: string;
    title: string;
    tagline: string;
    heroImage: string;
    iconKey: string;
    category: string;
    description: string;
    biomarkers: PackageBiomarkers;
    preparation: PackagePreparation;
    homeCollection: PackageHomeCollection;
    reports: PackageReports;
    pricing: PackagePricing;
    metaDescription: string;
    status: "draft" | "active" | "inactive";
    featured: boolean;
    displayOrder: number;
    createdAt: string;
    updatedAt: string;
}

export interface PackagesMeta {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export interface PackagesApiResponse {
    success: boolean;
    message: string;
    data: Package[];
    meta?: PackagesMeta;
}

export interface PackageApiResponse {
    success: boolean;
    message: string;
    data: Package;
}

export interface PackageListParams {
    limit?: number;
    search?: string;
    category?: string;
    featured?: boolean;
}

class PackagesService {
    async getPublicPackages(
        params?: PackageListParams,
    ): Promise<Package[]> {
        const { data } = await api.get<PackagesApiResponse>(
            "/packages",
            {
                params,
            },
        );
      
        return data.data;
    }

    async getPublicPackage(
        slug: string,
    ): Promise<Package> {
        const { data } =
            await api.get<PackageApiResponse>(
                `/packages/${encodeURIComponent(slug)}`,
            );

        return data.data;
    }
}

export default new PackagesService();