export interface Coach {
  id: string | number;
  name: string;
  role: string;
  description: string;
  image?: string;
  imageAlt: string;
}

interface CmsConfig {
  provider: string;
  endpoint: string;
  category: string;
}

interface WordPressPost {
  id: number;
  title?: { rendered?: string };
  excerpt?: { rendered?: string };
  jetpack_featured_media_url?: string;
  meta?: { coach_role?: string };
  acf?: { role?: string };
  _embedded?: {
    "wp:featuredmedia"?: Array<{
      source_url?: string;
      alt_text?: string;
    }>;
  };
}

interface GenericCoach {
  id?: string | number;
  name?: string;
  role?: string;
  description?: string;
  image?: string;
  imageAlt?: string;
}

type GenericCoachResponse =
  | GenericCoach[]
  | { items?: GenericCoach[]; coaches?: GenericCoach[] };

const DEFAULT_WORDPRESS_API =
  "https://public-api.wordpress.com/wp/v2/sites/259596257";

const config: CmsConfig = {
  provider: (import.meta.env.COACHES_CMS_PROVIDER || "wordpress")
    .trim()
    .toLowerCase(),
  endpoint: import.meta.env.COACHES_CMS_ENDPOINT || DEFAULT_WORDPRESS_API,
  category: import.meta.env.COACHES_CMS_CATEGORY || "34134",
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

function normalizeCoach(
  item: GenericCoach,
  index: number,
): Coach | null {
  const name = cleanText(item.name ?? "");
  const description = cleanText(item.description ?? "");
  const image = item.image?.trim();

  if (!name) return null;

  return {
    id: item.id ?? index,
    name,
    role: cleanText(item.role ?? "") || "HOOPSKLUB COACH",
    description,
    image: image || undefined,
    imageAlt: cleanText(item.imageAlt ?? "") || `Portrait of ${name}`,
  };
}

function normalizeGenericCoaches(
  response: GenericCoachResponse,
): Coach[] {
  const records = Array.isArray(response)
    ? response
    : response.items ?? response.coaches ?? [];

  return records
    .map((item, index) => normalizeCoach(item, index))
    .filter((coach): coach is Coach => coach !== null);
}

async function getWordPressCoaches(
  endpoint: string,
  category: string,
): Promise<Coach[]> {
  if (!endpoint || !category) {
    throw new Error("COACHES_CMS_ENDPOINT and COACHES_CMS_CATEGORY are required");
  }

  const postsUrl = new URL(`${endpoint.replace(/\/$/, "")}/posts`);
  postsUrl.searchParams.set("_embed", "1");
  postsUrl.searchParams.set("per_page", "100");
  postsUrl.searchParams.set("categories", category);
  postsUrl.searchParams.set("orderby", "date");
  postsUrl.searchParams.set("order", "asc");

  const response = await fetch(postsUrl, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`WordPress coaches request failed (${response.status})`);
  }

  const posts: WordPressPost[] = await response.json();

  return posts
    .map((post) => {
      const featuredImage = post._embedded?.["wp:featuredmedia"]?.[0];
      const name = cleanText(post.title?.rendered ?? "");

      return {
        id: post.id,
        name: name || "Coach",
        role:
          cleanText(post.acf?.role || post.meta?.coach_role || "") ||
          "HOOPSKLUB COACH",
        description: cleanText(post.excerpt?.rendered ?? ""),
        image:
          featuredImage?.source_url || post.jetpack_featured_media_url || undefined,
        imageAlt:
          cleanText(featuredImage?.alt_text ?? "") ||
          `Portrait of ${name || "HoopsKlub coach"}`,
      };
    })
    .filter((coach) => coach.name !== "Coach");
}

async function getRestCoaches(endpoint: string): Promise<Coach[]> {
  if (!endpoint) {
    throw new Error("COACHES_CMS_ENDPOINT is required for the rest provider");
  }

  const response = await fetch(endpoint, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Coaches CMS request failed (${response.status})`);
  }

  const data: GenericCoachResponse = await response.json();
  return normalizeGenericCoaches(data);
}

export async function getCoaches(): Promise<{
  coaches: Coach[];
  cmsAvailable: boolean;
}> {
  try {
    let coaches: Coach[];

    switch (config.provider) {
      case "wordpress":
        coaches = await getWordPressCoaches(config.endpoint, config.category);
        break;
      case "rest":
        coaches = await getRestCoaches(config.endpoint);
        break;
      default:
        throw new Error(
          `Unsupported coaches CMS provider "${config.provider}". Add a provider adapter in src/lib/cms/coaches.ts.`,
        );
    }

    return { coaches, cmsAvailable: true };
  } catch (error) {
    console.error(
      `Unable to load coaches from the "${config.provider}" CMS:`,
      error,
    );
    return { coaches: [], cmsAvailable: false };
  }
}
