import api from "@/lib/api";

export interface FAQ {
    id: string;
    question: string;
    answer: string;
    displayOrder: number;
}

export interface FaqApiResponse {
    success: boolean;
    message: string;
    data: FAQ[];
}

class FaqService {
    async getFaqs(): Promise<FAQ[]> {
        const { data } = await api.get<FaqApiResponse>("/faqs");

        return data.data;
    }
}

export default new FaqService();