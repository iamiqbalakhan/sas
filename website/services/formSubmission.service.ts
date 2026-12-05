import api from "@/lib/api";

export interface CreateContactSubmissionPayload {
    name: string;
    email: string;
    phone: string;
    service: string;
    message: string;
}

export interface CreateContactSubmissionResponse {
    success: boolean;
    message: string;
    data: {
        id: string;
    };
}

export interface AppointmentPackage {
    id: string | null;
    slug: string | null;
    title: string | null;
    amount: number;
    currency: string | null;
}

export interface AppointmentAddOnTest {
    id?: string;
    name: string;
    shortDescription?: string | null;
    price: number;
    discountPrice: number;
    finalPrice: number;
}

export interface AppointmentLocation {
    latitude: number;
    longitude: number;
    accuracy: number | null;
    source: string;
    capturedAt: string;
}

export interface CreateAppointmentSubmissionPayload {
    appointment: string;
    name: string;
    phone: string;
    email?: string;
    address?: string;
    appointmentDate?: string;
    appointmentTime?: string;
    timezone?: string;
    addOnTests?: {
        name: string;
        shortDescription?: string | null;
        price: number;
        discountPrice: number;
        finalPrice?: number;
    }[];
    location?: {
        latitude: number;
        longitude: number;
        accuracy: number | null;
        source?: string;
        capturedAt: string;
    };
    package?: {
        id: string;
        slug: string;
        title: string;
        amount: number;
        currency: string;
    };
}

export interface CreateAppointmentSubmissionResponse {
    success: boolean;
    message: string;
    data: {
        id: string;
        status: string;
    };
}

export interface TestBookingTest {
    id: string;
}

export interface TestBookingLocation {
    latitude: number;
    longitude: number;
    accuracy: number | null;
    source: string;
    capturedAt: string;
}


export interface CreateTestBookingSubmissionPayload {
    name: string;
    phone: string;
    email?: string;
    appointmentDate: string;
    appointmentTime: string;
    tests: TestBookingTest[];
    address?: string;
    location?: TestBookingLocation | null;
}


export interface CreateTestBookingSubmissionResponse {
    success: boolean;
    message: string;
    data: {
        id: string;
        status: string;
    };
}

export interface CreateQuickLeadPayload {
    name: string;
    phone: string;
    source: "whatsapp" | "popup";
    service?: string;
    message?: string;
    page?: string;
    utm?: Record<string, string>;
    website?: string;
}

class FormSubmissionService {
    async createContactSubmission(
        payload: CreateContactSubmissionPayload,
    ): Promise<CreateContactSubmissionResponse> {
        const { data } = await api.post<CreateContactSubmissionResponse>(
            "/contact",
            payload,
        );

        return data;
    }

    async createAppointmentSubmission(
        payload: CreateAppointmentSubmissionPayload,
    ): Promise<CreateAppointmentSubmissionResponse> {
        const { data } = await api.post<CreateAppointmentSubmissionResponse>(
            "/appointments",
            payload,
        );

        return data;
    }

    async createTestBookingSubmission(
        payload: CreateTestBookingSubmissionPayload,
    ): Promise<CreateTestBookingSubmissionResponse> {
        const { data } =
            await api.post<CreateTestBookingSubmissionResponse>(
                "/test-bookings",
                payload,
            );

        return data;
    }
}

export default new FormSubmissionService();