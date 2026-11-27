import api from "@/lib/api";

export interface GetTestsParams {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
}

export interface Category {
    slug: string;
    name: string;
    totalTests: number;
}

export interface Test {
    id: string;
    name: string;
    slug: string;
    categorySlug: string;
    price: number;
    discountPrice: number;
    duration: string;
    reportTime: string;
    sampleType: string;
    popular: boolean;
    featured: boolean;
    homeCollection: boolean;
    shortDescription: string;
    description: string;
    thumbnail: string;
    banner: string;
    gallery: string[];
    status: string;
    displayOrder: number;
}

export interface PaginationMeta {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}
export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
    meta: PaginationMeta;
}

class TestService {
    async getCategories(): Promise<Category[]> {
        const { data } = await api.get<ApiResponse<Category[]>>(
            "/test-categories"
        );

        return data.data;
    }

    async getTests(params: GetTestsParams = {}) {
        const { data } = await api.get<ApiResponse<Test[]>>("/tests", {
            params,
        });

        return data;
    }

    async getTest(id: string): Promise<Test> {
        const { data } = await api.get<ApiResponse<Test>>(`/tests/${id}`);

        return data.data;
    }
}

export default new TestService();