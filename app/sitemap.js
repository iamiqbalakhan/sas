const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://sashomecares.com"
).replace(/\/$/, "");

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  "https://sas-homes.vercel.app/api/v1/public"
).replace(/\/$/, "");

export const revalidate = 3600;

const staticPages = [
  { path: "", priority: 1.0, changeFrequency: "weekly" },
  { path: "/about", priority: 0.6, changeFrequency: "monthly" },
  { path: "/blogs", priority: 0.9, changeFrequency: "daily" },
  { path: "/services", priority: 0.9, changeFrequency: "weekly" },
  { path: "/packages", priority: 0.9, changeFrequency: "weekly" },
  { path: "/book-appointment", priority: 0.8, changeFrequency: "monthly" },
  { path: "/contact", priority: 0.7, changeFrequency: "monthly" },
  { path: "/create-your-own-test", priority: 0.8, changeFrequency: "monthly" },
];

async function fetchRecords(endpoint) {
  const url = `${API_URL}${endpoint}`;

  try {
    const response = await fetch(url, {
      next: { revalidate: 3600 },
    });

    if (!response.ok) {
      const errorText = await response.text();

      console.error("Sitemap API failed:", {
        url,
        status: response.status,
        response: errorText.slice(0, 500),
      });

      return [];
    }

    const result = await response.json();

    let records = [];

    if (Array.isArray(result)) {
      records = result;
    } else if (Array.isArray(result.data)) {
      records = result.data;
    } else if (Array.isArray(result.data?.items)) {
      records = result.data.items;
    } else if (Array.isArray(result.items)) {
      records = result.items;
    }

    console.log(`Sitemap fetched ${records.length} records: ${endpoint}`);

    return records;
  } catch (error) {
    console.error("Sitemap fetch error:", {
      url,
      message: error.message,
    });

    return [];
  }
}

function getLastModified(...values) {
  for (const value of values) {
    if (!value) continue;

    const date = new Date(value);

    if (!Number.isNaN(date.getTime())) {
      return date;
    }
  }

  return undefined;
}

function createDynamicUrls(records, options) {
  const { prefix, status, priority, changeFrequency = "monthly" } = options;

  return records
    .filter((item) => item?.slug && item.status === status)
    .map((item) => ({
      url: `${SITE_URL}${prefix}/${encodeURIComponent(item.slug)}`,
      lastModified: getLastModified(
        item.modifiedAt,
        item.updatedAt,
        item.publishedAt,
        item.createdAt,
      ),
      changeFrequency,
      priority,
    }));
}

export default async function sitemap() {
  const [blogs, services, packages] = await Promise.all([
    fetchRecords("/blogs?page=1&limit=100"),
    fetchRecords("/services?limit=50"),
    fetchRecords("/packages?limit=50"),
  ]);

  const staticUrls = staticPages.map((page) => ({
    url: `${SITE_URL}${page.path}`,
    changeFrequency: page.changeFrequency,
    priority: page.priority,
  }));

  const blogUrls = createDynamicUrls(blogs, {
    prefix: "/blogs",
    status: "published",
    priority: 0.8,
    changeFrequency: "weekly",
  });

  const serviceUrls = createDynamicUrls(services, {
    prefix: "/services",
    status: "active",
    priority: 0.9,
    changeFrequency: "monthly",
  });

  const packageUrls = createDynamicUrls(packages, {
    prefix: "/packages",
    status: "active",
    priority: 0.9,
    changeFrequency: "monthly",
  });

  const allUrls = [...staticUrls, ...serviceUrls, ...packageUrls, ...blogUrls];

  const uniqueUrls = [
    ...new Map(allUrls.map((item) => [item.url, item])).values(),
  ];

  console.log("Sitemap URL counts:", {
    apiUrl: API_URL,
    staticPages: staticUrls.length,
    blogs: blogUrls.length,
    services: serviceUrls.length,
    packages: packageUrls.length,
    total: uniqueUrls.length,
  });

  return uniqueUrls;
}
