export interface Testimonial {
  id: string | number;
  name: string;
  quote: string;
  rating: number;
  role?: string;
  source: string;
}

interface CmsConfig {
  provider: string;
  endpoint: string;
  categorySlug: string;
}

interface WordPressCategory {
  id: number;
  slug: string;
}

interface WordPressPost {
  id: number;
  title?: { rendered?: string };
  content?: { rendered?: string };
  excerpt?: { rendered?: string };
  meta?: {
    testimonial_rating?: string | number;
    testimonial_source?: string;
  };
  acf?: {
    rating?: string | number;
    source?: string;
  };
}

type GenericTestimonialResponse =
  | GenericTestimonial[]
  | { items?: GenericTestimonial[]; testimonials?: GenericTestimonial[] };

interface GenericTestimonial {
  id?: string | number;
  name?: string;
  quote?: string;
  rating?: number | string;
  role?: string;
  source?: string;
}

const DEFAULT_WORDPRESS_API =
  "https://public-api.wordpress.com/wp/v2/sites/259596257";

const config: CmsConfig = {
  provider: (import.meta.env.TESTIMONIALS_CMS_PROVIDER || "wordpress")
    .trim()
    .toLowerCase(),
  endpoint:
    import.meta.env.TESTIMONIALS_CMS_ENDPOINT || DEFAULT_WORDPRESS_API,
  categorySlug: import.meta.env.TESTIMONIALS_CMS_CATEGORY || "testimonials",
};

function cleanText(value = ""): string {
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&#8217;|&#x2019;/g, "’")
    .replace(/&#8216;|&#x2018;/g, "‘")
    .replace(/&#8220;|&#x201C;/g, "“")
    .replace(/&#8221;|&#x201D;/g, "”")
    .replace(/&amp;|&#038;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeRating(value: unknown): number {
  const parsed = Number(value ?? 5);
  return Number.isFinite(parsed)
    ? Math.min(5, Math.max(1, Math.round(parsed)))
    : 5;
}

function normalizeGenericTestimonials(
  response: GenericTestimonialResponse,
): Testimonial[] {
  const records = Array.isArray(response)
    ? response
    : response.items ?? response.testimonials ?? [];

  return records
    .map((item, index) => ({
      id: item.id ?? index,
      name: cleanText(item.name ?? ""),
      quote: cleanText(item.quote ?? ""),
      rating: normalizeRating(item.rating),
      role: cleanText(item.role ?? ""),
      source: cleanText(item.source || "HOOPSKLUB"),
    }))
    .filter((item) => item.name && item.quote);
}

async function getWordPressTestimonials(
  endpoint: string,
  categorySlug: string,
): Promise<Testimonial[]> {
  const categoriesUrl = new URL(`${endpoint.replace(/\/$/, "")}/categories`);
  categoriesUrl.searchParams.set("slug", categorySlug);
  categoriesUrl.searchParams.set("per_page", "1");

  const categoryResponse = await fetch(categoriesUrl, {
    headers: { Accept: "application/json" },
  });
  if (!categoryResponse.ok) {
    throw new Error(`WordPress category lookup failed (${categoryResponse.status})`);
  }

  const categories: WordPressCategory[] = await categoryResponse.json();
  const category = categories[0];
  if (!category) return [];

  const postsUrl = new URL(`${endpoint.replace(/\/$/, "")}/posts`);
  postsUrl.searchParams.set("categories", String(category.id));
  postsUrl.searchParams.set("per_page", "100");
  postsUrl.searchParams.set("orderby", "date");
  postsUrl.searchParams.set("order", "desc");

  const postsResponse = await fetch(postsUrl, {
    headers: { Accept: "application/json" },
  });
  if (!postsResponse.ok) {
    throw new Error(`WordPress testimonials request failed (${postsResponse.status})`);
  }

  const posts: WordPressPost[] = await postsResponse.json();

  return posts
    .map((post) => ({
      id: post.id,
      name: cleanText(post.title?.rendered ?? ""),
      quote: cleanText(post.content?.rendered ?? ""),
      rating: normalizeRating(
        post.acf?.rating ?? post.meta?.testimonial_rating,
      ),
      role: cleanText(post.excerpt?.rendered ?? ""),
      source: cleanText(
        post.acf?.source || post.meta?.testimonial_source || "HOOPSKLUB",
      ),
    }))
    .filter((item) => item.name && item.quote);
}

async function getRestTestimonials(endpoint: string): Promise<Testimonial[]> {
  if (!endpoint) {
    throw new Error("TESTIMONIALS_CMS_ENDPOINT is required for the rest provider");
  }

  const response = await fetch(endpoint, {
    headers: { Accept: "application/json" },
  });
  if (!response.ok) {
    throw new Error(`Testimonials CMS request failed (${response.status})`);
  }

  const data: GenericTestimonialResponse = await response.json();
  return normalizeGenericTestimonials(data);
}

export async function getTestimonials(): Promise<{
  testimonials: Testimonial[];
  cmsAvailable: boolean;
}> {
  try {
    let testimonials: Testimonial[];

    switch (config.provider) {
      case "wordpress":
        testimonials = await getWordPressTestimonials(
          config.endpoint,
          config.categorySlug,
        );
        break;
      case "rest":
        testimonials = await getRestTestimonials(config.endpoint);
        break;
      default:
        throw new Error(
          `Unsupported testimonials CMS provider "${config.provider}". Add a provider adapter in src/lib/cms/testimonials.ts.`,
        );
    }

    return { testimonials, cmsAvailable: true };
  } catch (error) {
    console.error(
      `Unable to load testimonials from the "${config.provider}" CMS:`,
      error,
    );
    return { testimonials: [], cmsAvailable: false };
  }
}
