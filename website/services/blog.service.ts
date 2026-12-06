import api from "@/lib/api";

export interface BlogCategory {
    id: number;
    name: string;
    slug: string;
    parent?: number;
}

export interface BlogTag {
    id: number;
    name: string;
    slug: string;
}

export interface BlogAuthor {
    id?: number;
    name?: string;
    slug?: string;
    url?: string;
}

export interface BlogImage {
    originalUrl: string;
    cloudinaryUrl: string;
    publicId?: string | null;
    assetId?: string | null;
    alt?: string;
    width?: number | null;
    height?: number | null;
    format?: string | null;
    bytes?: number | null;
}

export interface BlogFeaturedImageMeta {
    wordpressMediaId?: number;
    originalUrl?: string;
    cloudinaryUrl?: string;
    publicId?: string | null;
    assetId?: string | null;
    alt?: string;
    caption?: string;
    title?: string;
    width?: number;
    height?: number;
    format?: string | null;
    bytes?: number | null;
}

export interface Blog {
    id: string;
    wordpressId?: number;
    title: string;
    slug: string;
    content?: string;
    excerpt: string;
    plainTextContent?: string;
    featuredImage?: string | null;
    featuredMediaId?: number | null;
    featuredImageMeta?: BlogFeaturedImageMeta | null;
    images?: BlogImage[];
    imageCount?: number;
    category?: string;
    categoryName?: string | null;
    readMinutes?: number;
    categories?: BlogCategory[];
    tags?: BlogTag[];
    author?: BlogAuthor | null;
    status?: string;
    publishedAt?: string | null;
    modifiedAt?: string | null;
    wordpressUrl?: string | null;
    seo?: {
        title?: string;
        description?: string;
        canonical?: string;
        robots?: unknown;
        ogImage?: string | null;
        noindex?: boolean;
    };
}

export interface BlogPagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export interface BlogsApiResponse {
    success: boolean;
    message: string;
    data: Blog[];
    meta: BlogPagination;
}

export interface BlogApiResponse {
    success: boolean;
    message: string;
    data: Blog;
}

class BlogService {
    async getBlogs(params?: {
        page?: number;
        limit?: number;
        search?: string;
        category?: string;
        sortBy?: string;
        sortOrder?: number;
    }): Promise<BlogsApiResponse> {
        const { data } = await api.get<BlogsApiResponse>("/blogs", {
            params,
        });

        return data;
    }

    async getBlogBySlug(slug: string): Promise<Blog | null> {
        try {
            const { data } = await api.get<BlogApiResponse>(
                `/blogs/${encodeURIComponent(slug)}`,
            );

            return data.data;
        } catch (error: any) {
            if (error?.response?.status === 404) {
                return null;
            }

            throw error;
        }
    }
}

export default new BlogService();