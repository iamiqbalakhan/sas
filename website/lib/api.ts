import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";

const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL,
    timeout: 30000,
    headers: {
        "Content-Type": "application/json",
    },
});

// The CMS runs on shared hosting with a small MySQL connection limit, so bursts (a build
// prerendering every page, or many pages revalidating at once) get short-lived 500s.
// Retry GET requests on 5xx / network errors with backoff before giving up.
const RETRY_DELAYS_MS = [700, 2000, 5000];

api.interceptors.response.use(undefined, async (error: AxiosError) => {
    const config = error.config as (InternalAxiosRequestConfig & { _retry?: number }) | undefined;
    const status = error.response?.status;
    const retryable = !status || status >= 500 || status === 429;
    if (!config || (config.method ?? "get").toLowerCase() !== "get" || !retryable) throw error;

    const attempt = config._retry ?? 0;
    if (attempt >= RETRY_DELAYS_MS.length) throw error;
    config._retry = attempt + 1;
    await new Promise((resolve) => setTimeout(resolve, RETRY_DELAYS_MS[attempt] * (1 + Math.random() * 0.3)));
    return api.request(config);
});

export default api;
