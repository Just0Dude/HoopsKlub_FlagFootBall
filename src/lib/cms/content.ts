/** 
 * CMS-agnostic content layer.
 *
 * Components consume these normalized models and never need to know which CMS
 * supplied the records. The first adapter is WordPress.com; any CMS exposing
 * the same JSON shapes can use the REST adapter.
 */

export interface HeroContent {
  image: string;
  imageAlt: string;
  imagePosition: string;
}

export interface WhoWeAreStat {
  value: string;
  label: string;
}

export interface WhoWeAreContent {
  eyebrow: string;
  description: string;
  stats: WhoWeAreStat[];
}

export interface Program {
  id: string;
  location: string;
  title: string;
  day: string;
  price: string;
  classes: string;
  grades: string;
  registerUrl: string;
  cardImage?: string;
  cardImageAlt?: string;
  perClassNote: string;
  schedule: string;
  scheduleNote: string;
  schools: string;
  pickupNote: string;
  eligibility: string;
  dates: string;
  exclusions: string;
  address: string;
  mapUrl: string;
  paymentTitle: string;
  paymentDetails: string;
  jerseyIncluded: boolean;
}

export interface Location {
  id: string;
  name: string;
  label: string;
  address: string;
  city: string;
  phone: string;
  phoneLink: string;
  image: string;
  imageAlt: string;
  mapUrl: string;
}

export interface Coach {
  id: string | number;
  name: string;
  role: string;
  description: string;
  image?: string;
  imageAlt: string;
}

export interface Testimonial {
  id: string | number;
  name: string;
  quote: string;
  rating?: number;
  role?: string;
  source: string;
}

interface CmsPost {
  id: number;
  slug?: string;
  date?: string;
  title?: { rendered?: string };
  content?: { rendered?: string };
  excerpt?: { rendered?: string };
  jetpack_featured_media_url?: string;
  _embedded?: {
    "wp:featuredmedia"?: Array<{ source_url?: string; alt_text?: string }>;
  };
  acf?: Record<string, unknown>;
  meta?: Record<string, unknown>;
}

interface CmsConfig {
  provider: string;
  endpoint: string;
}

// All homepage sections use this one build-time CMS configuration.
// Deliberately do not provide a default endpoint: an unconfigured build must
// use local fallback content rather than silently reading a developer's CMS.
const config: CmsConfig = {
  provider: (import.meta.env.CMS_PROVIDER || "").trim().toLowerCase(),
  endpoint: (import.meta.env.CMS_ENDPOINT || "").trim().replace(/\/+$/, ""),
};

// An empty provider or endpoint means the project is intentionally running
// without a CMS (for example, a fresh local checkout). In that case, getters
// return their built-in content without attempting a request or logging errors.
function isCmsConfigured(): boolean {
  return Boolean(config.provider && config.endpoint);
}

function assertCmsConfig(): void {
  if (!config.provider || !config.endpoint) {
    throw new Error(
      "CMS is not configured. Set CMS_PROVIDER and CMS_ENDPOINT in the build environment.",
    );
  }

  if (config.provider !== "wordpress" && config.provider !== "rest") {
    throw new Error(
      `Unsupported CMS provider "${config.provider}". Use "wordpress" or "rest".`,
    );
  }

  let endpoint: URL;
  try {
    endpoint = new URL(config.endpoint);
  } catch {
    throw new Error("CMS_ENDPOINT must be a valid absolute URL.");
  }

  if (endpoint.protocol !== "http:" && endpoint.protocol !== "https:") {
    throw new Error("CMS_ENDPOINT must use http or https.");
  }
}

export const defaultHero: HeroContent = {
  image: "/images/Flag_Football.webp",
  imageAlt: "Flag football players competing on the field",
  imagePosition: "center",
};

export const defaultWhoWeAre: WhoWeAreContent = {
  eyebrow: "BY HOOPERS, FOR THE HOOPERS!",
  description:
    "At HoopsKlub, we believe sports are about more than just competition. They're an opportunity to grow, build confidence, develop new skills, and create lasting connections. Through our Flag Football program, we're bringing players together to experience the game, challenge themselves, and develop both on and off the field.",
  stats: [
    { value: "2", label: "Locations in NYC" },
    { value: "2", label: "Programs" },
    { value: "7", label: "Days a week" },
    { value: "8", label: "years old and up" },
  ],
};

export const defaultPrograms: Program[] = [
  {
    id: "fort-greene",
    location: "Fort Greene",
    title: "FLAG FOOTBALL",
    day: "Thursdays",
    price: "$550",
    classes: "11 classes",
    grades: "Grades 3–5",
    registerUrl: "https://minosrec.com/hoops-klub/camp/76",
    perClassNote: "$50 per class",
    schedule: "School dismissal – 4:45 PM",
    scheduleNote: "All kids picked up by 5:00 PM.",
    schools: "PS 11, PS 20, Community Roots",
    pickupNote: "We provide school pick-up! Children attending other schools can be dropped off at the Klub by 3:00 PM.",
    eligibility: "Grades 3–5 · Boys & Girls",
    dates: "Jan 7 – Mar 25",
    exclusions: "Feb 18 – Midwinter Recess",
    address: "28 Cumberland St., Brooklyn, NY",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=28+Cumberland+Street+Brooklyn+NY",
    paymentTitle: "3 payments",
    paymentDetails: "At signup, February 1, and March 1.",
    jerseyIncluded: true,
  },
  {
    id: "greenpoint",
    location: "Greenpoint",
    title: "FLAG FOOTBALL",
    day: "Mondays",
    price: "$500",
    classes: "10 classes",
    grades: "Grades 3–5",
    registerUrl: "https://minosrec.com/hoops-klub-2/camp/79",
    perClassNote: "$50 per class",
    schedule: "School dismissal – 4:45 PM",
    scheduleNote: "All kids picked up by 5:00 PM.",
    schools: "PS 31, PS 34, PS 110",
    pickupNote: "We provide school pick-up! Children attending other schools can be dropped off at the Klub by 3:00 PM.",
    eligibility: "Grades 3–5 · Boys & Girls",
    dates: "Jan 4 – Mar 22",
    exclusions: "Jan 18 – MLK Day; Feb 15 – Midwinter Recess",
    address: "237 Russell St., Brooklyn, NY 11222",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=237+Russell+Street+Brooklyn+NY",
    paymentTitle: "3 payments",
    paymentDetails: "At signup, February 1, and March 1.",
    jerseyIncluded: true,
  },
];

export const defaultLocations: Location[] = [
  {
    id: "fort-greene",
    name: "Fort Greene",
    label: "FLAGSHIP LOCATION",
    address: "28 Cumberland Street",
    city: "Brooklyn, NY 11205",
    phone: "(347) 947-5115",
    phoneLink: "+13479475115",
    image: "/images/HoopsKlub_Downtown_Fort_Greene_Location.webp",
    imageAlt: "Hoops Klub's Fort Greene location",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=28+Cumberland+Street+Brooklyn+NY",
  },
  {
    id: "greenpoint",
    name: "Greenpoint",
    label: "NORTH BROOKLYN",
    address: "237 Russell Street",
    city: "Brooklyn, NY 11222",
    phone: "(347) 745-1141",
    phoneLink: "+13477451141",
    image: "/images/HoopsKlub_Greenpoint_locations.webp",
    imageAlt: "HoopsKlub's Greenpoint location",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=237+Russell+Street+Brooklyn+NY",
  },
];

function decodeHtmlEntities(value = ""): string {
  return value.replace(
    /&(#x[\da-f]+|#\d+|quot|apos|amp|lt|gt|nbsp);/gi,
    (entity, code: string) => {
      if (code[0] === "#") {
        const isHex = code[1]?.toLowerCase() === "x";
        const point = Number.parseInt(code.slice(isHex ? 2 : 1), isHex ? 16 : 10);
        try {
          return Number.isFinite(point) ? String.fromCodePoint(point) : entity;
        } catch {
          return entity;
        }
      }

      const named: Record<string, string> = {
        quot: '"',
        apos: "'",
        amp: "&",
        lt: "<",
        gt: ">",
        nbsp: " ",
      };
      return named[code.toLowerCase()] ?? entity;
    },
  );
}

function cleanText(value = ""): string {
  return decodeHtmlEntities(value.replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

function parseJsonContent<T>(content = ""): T | null {
  // WordPress may wrap Code blocks in <pre><code> and encode quotation marks
  // as decimal/hex HTML entities (for example, &#034; or &#x22;).
  const codeBlock =
    content.match(/<code[^>]*>([\s\S]*?)<\/code>/i)?.[1] ??
    content.match(/<pre[^>]*>([\s\S]*?)<\/pre>/i)?.[1] ??
    "";

  const candidates = [codeBlock, content];
  for (const candidate of candidates) {
    if (!candidate) continue;
    const normalized = decodeHtmlEntities(candidate.replace(/<[^>]*>/g, "").trim());
    try {
      return JSON.parse(normalized) as T;
    } catch {
      // Try the next supported WordPress content representation.
    }
  }
  return null;
}

// Cache successful GET responses briefly and share in-flight requests. Astro can
// evaluate several homepage components during one render, and all sections may
// resolve the same WordPress category more than once.
const CMS_CACHE_TTL_MS = 30_000;
const CMS_MAX_RETRIES = 1;
const cmsResponseCache = new Map<string, { expiresAt: number; value: unknown }>();
const cmsInFlight = new Map<string, Promise<unknown>>();

function getRetryDelay(response: Response, attempt: number): number {
  const retryAfter = response.headers.get("Retry-After");
  if (retryAfter) {
    const seconds = Number(retryAfter);
    if (Number.isFinite(seconds)) return Math.max(0, seconds * 1000);
    const retryDate = Date.parse(retryAfter);
    if (Number.isFinite(retryDate)) return Math.max(0, retryDate - Date.now());
  }
  return response.status === 429 ? 500 * (attempt + 1) : 250 * (attempt + 1);
}

async function fetchJson<T>(url: URL): Promise<T> {
  const key = url.toString();
  const cached = cmsResponseCache.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.value as T;
  if (cached) cmsResponseCache.delete(key);

  const existingRequest = cmsInFlight.get(key);
  if (existingRequest) return existingRequest as Promise<T>;

  const request = (async (): Promise<T> => {
    for (let attempt = 0; ; attempt += 1) {
      const response = await fetch(url, { headers: { Accept: "application/json" } });
      if (response.ok) {
        const value = await response.json() as T;
        cmsResponseCache.set(key, { expiresAt: Date.now() + CMS_CACHE_TTL_MS, value });
        return value;
      }

      const retryable = response.status === 429 || response.status >= 500;
      if (retryable && attempt < CMS_MAX_RETRIES) {
        const delay = getRetryDelay(response, attempt);
        // Do not hold an Astro render for a long server-specified cooldown.
        // The normal section fallback is safer than amplifying a rate limit.
        if (delay <= 2_000) {
          await new Promise((resolve) => setTimeout(resolve, delay));
          continue;
        }
      }

      const retryAfter = response.headers.get("Retry-After");
      const rateLimit = response.headers.get("X-RateLimit-Remaining");
      throw new Error(
        `CMS request failed (${response.status}): ${url}` +
        (retryAfter ? `; Retry-After: ${retryAfter}` : "") +
        (rateLimit ? `; X-RateLimit-Remaining: ${rateLimit}` : ""),
      );
    }
  })();

  cmsInFlight.set(key, request);
  try {
    return await request;
  } finally {
    if (cmsInFlight.get(key) === request) cmsInFlight.delete(key);
  }
}

async function wordpressCategoryId(category: string, endpoint = config.endpoint): Promise<number | null> {
  if (/^\d+$/.test(category)) return Number(category);
  const url = new URL(`${endpoint}/categories`);
  url.searchParams.set("slug", category);
  url.searchParams.set("per_page", "1");
  const categories = await fetchJson<Array<{ id: number }>>(url);
  return categories[0]?.id ?? null;
}

async function fetchWordPressPosts(category: string, endpoint = config.endpoint): Promise<CmsPost[] | null> {
  assertCmsConfig();
  const categoryId = await wordpressCategoryId(category, endpoint);
  if (!categoryId) return null;
  const posts: CmsPost[] = [];
  const pageSize = 25;
  // Fetch in smaller pages to keep responses light without silently dropping
  // CMS records when a client has more than 25 entries in a category.
  for (let page = 1; page <= 20; page += 1) {
    const url = new URL(`${endpoint}/posts`);
    url.searchParams.set("categories", String(categoryId));
    url.searchParams.set("per_page", String(pageSize));
    url.searchParams.set("page", String(page));
    url.searchParams.set("orderby", "date");
    url.searchParams.set("order", "asc");
    url.searchParams.set("_embed", "1");

    const pagePosts = await fetchJson<CmsPost[]>(url);
    posts.push(...pagePosts);
    if (pagePosts.length < pageSize) break;
  }
  return posts;
}

async function fetchCollection<T>(collection: string): Promise<T[] | null> {
  assertCmsConfig();
  if (config.provider === "wordpress") {
    const posts = await fetchWordPressPosts(collection);
    if (posts === null) return null;
    return posts.flatMap((post) => {
      const item = parseJsonContent<T>(post.content?.rendered ?? "");
      if (item === null) {
        console.warn(
          `Skipping CMS post ${post.id} because its Code block does not contain valid JSON.`,
          { id: post.id, slug: post.slug },
        );
        return [];
      }
      return [item];
    });
  }

  if (config.provider === "rest") {
    const url = new URL(`${config.endpoint}/${collection}`);
    const response = await fetchJson<T[] | { items?: T[]; [key: string]: unknown }>(url);
    if (Array.isArray(response)) return response;
    return Array.isArray(response.items) ? response.items : [];
  }

  throw new Error(`Unsupported CMS provider "${config.provider}". Use "wordpress" or "rest".`);
}


function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isValidUrl(value: string, allowRelative = false): boolean {
  if (allowRelative && value.startsWith("/") && !value.startsWith("//")) return true;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function validateLocationRecord(record: unknown, requireComplete: boolean): string[] {
  if (!isRecord(record)) return ["record must be a JSON object"];
  const errors: string[] = [];
  const requiredFields = ["id", "name", "label", "address", "city", "mapUrl"];
  const stringFields = [
    "id", "name", "label", "address", "city", "phone",
    "phoneLink", "image", "imageAlt", "mapUrl",
  ];

  for (const field of stringFields) {
    const value = record[field];
    const required = field === "id" || field === "name" ||
      (requireComplete && requiredFields.includes(field));
    if (value === undefined) {
      if (required) errors.push(`missing "${field}"`);
      continue;
    }
    if (typeof value !== "string") {
      errors.push(`"${field}" must be a string`);
      continue;
    }
    if (requiredFields.includes(field) && !value.trim()) {
      errors.push(`"${field}" must not be empty`);
    }
    if ((field === "mapUrl" || field === "image") && value.trim() && !isValidUrl(value, field === "image")) {
      errors.push(`"${field}" must be a valid http(s) URL${field === "image" ? " or root-relative path" : ""}`);
    }
  }
  return errors;
}

function validateCoachRecord(record: unknown): string[] {
  if (!isRecord(record)) return ["record must be an object"];
  const errors: string[] = [];
  if ((typeof record.id !== "string" && typeof record.id !== "number") ||
      (typeof record.id === "string" && !record.id.trim()) ||
      (typeof record.id === "number" && !Number.isFinite(record.id))) {
    errors.push('"id" must be a non-empty string or finite number');
  }
  for (const field of ["name", "role", "description", "imageAlt"]) {
    if (typeof record[field] !== "string") errors.push(`"${field}" must be a string`);
  }
  if (typeof record.name === "string" && !record.name.trim()) errors.push('"name" must not be empty');
  if (record.image !== undefined && record.image !== null) {
    if (typeof record.image !== "string" || (record.image.trim() && !isValidUrl(record.image, true))) {
      errors.push('"image" must be a valid http(s) URL or root-relative path');
    }
  }
  return errors;
}

function validateTestimonialRecord(record: unknown): string[] {
  if (!isRecord(record)) return ["record must be an object"];
  const errors: string[] = [];
  if ((typeof record.id !== "string" && typeof record.id !== "number") ||
      (typeof record.id === "string" && !record.id.trim()) ||
      (typeof record.id === "number" && !Number.isFinite(record.id))) {
    errors.push('"id" must be a non-empty string or finite number');
  }
  for (const field of ["name", "quote", "source"]) {
    if (typeof record[field] !== "string") errors.push(`"${field}" must be a string`);
    else if (!record[field].trim()) errors.push(`"${field}" must not be empty`);
  }
  if (record.role !== undefined && typeof record.role !== "string") errors.push('"role" must be a string');
  if (record.rating !== undefined &&
      (typeof record.rating !== "number" || !Number.isInteger(record.rating) || record.rating < 1 || record.rating > 5)) {
    errors.push('"rating" must be a whole number from 1 to 5');
  }
  return errors;
}

/**
 * Load Who We Are copy and statistics with the existing content as safe defaults.
 * The first valid record in the configured category supplies the editable copy.
 */
export async function getWhoWeAreContent(): Promise<WhoWeAreContent> {
  if (!isCmsConfigured()) return defaultWhoWeAre;

  try {
    const records = await fetchCollection<unknown>(
      import.meta.env.CMS_WHO_WE_ARE_CATEGORY || "who-we-are",
    );
    if (!records?.length) return defaultWhoWeAre;

    const candidate = records[0];
    if (!isRecord(candidate)) return defaultWhoWeAre;

    const eyebrow = candidate.eyebrow === undefined ? defaultWhoWeAre.eyebrow
      : typeof candidate.eyebrow === "string" ? candidate.eyebrow : null;
    const description = candidate.description === undefined ? defaultWhoWeAre.description
      : typeof candidate.description === "string" ? candidate.description : null;
    if (eyebrow === null || description === null) {
      console.warn("Ignoring invalid Who We Are CMS text; using built-in content.", candidate);
      return defaultWhoWeAre;
    }

    let stats = defaultWhoWeAre.stats.map((stat) => ({ ...stat }));
    if (candidate.stats !== undefined) {
      if (!Array.isArray(candidate.stats) || candidate.stats.length !== 4) {
        console.warn("Who We Are CMS stats must contain exactly four items; using built-in stats.");
      } else {
        const normalized: WhoWeAreStat[] = [];
        for (let i = 0; i < candidate.stats.length; i += 1) {
          const item = candidate.stats[i];
          if (!isRecord(item)) {
            console.warn("Invalid Who We Are statistic; using built-in stats.", item);
            return { eyebrow, description, stats: defaultWhoWeAre.stats };
          }
          const value = item.value === undefined ? defaultWhoWeAre.stats[i].value
            : typeof item.value === "string" ? item.value : null;
          const label = item.label === undefined ? defaultWhoWeAre.stats[i].label
            : typeof item.label === "string" ? item.label : null;
          if (value === null || label === null) {
            console.warn("Invalid Who We Are statistic; using built-in stats.", item);
            return { eyebrow, description, stats: defaultWhoWeAre.stats };
          }
          normalized.push({ value, label });
        }
        stats = normalized;
      }
    }
    return { eyebrow, description, stats };
  } catch (error) {
    console.error("Unable to load Who We Are content from CMS:", error);
    return defaultWhoWeAre;
  }
}

export async function getHeroContent(): Promise<HeroContent> {
  if (!isCmsConfigured()) return defaultHero;

  try {
    assertCmsConfig();
    if (config.provider === "wordpress") {
      const url = new URL(`${config.endpoint}/pages`);
      url.searchParams.set("slug", "home-hero");
      url.searchParams.set("_embed", "1");
      const pages = await fetchJson<CmsPost[]>(url);
      const page = pages[0];
      const media = page?._embedded?.["wp:featuredmedia"]?.[0];
      if (!media?.source_url || !isValidUrl(media.source_url)) {
        if (page) console.warn("Ignoring invalid CMS hero image; using the built-in hero instead.", page);
        return defaultHero;
      }
      const imageAlt = cleanText(media.alt_text ?? "") || defaultHero.imageAlt;
      const rawPosition = page?.acf?.image_position;
      const imagePosition = typeof rawPosition === "string" && rawPosition.trim()
        ? rawPosition.trim()
        : defaultHero.imagePosition;
      return { image: media.source_url, imageAlt, imagePosition };
    }

    const items = await fetchCollection<unknown>("hero");
    if (!items?.length) return defaultHero;
    const candidate = items[0];
    if (!isRecord(candidate)) {
      console.warn("Ignoring invalid CMS hero record; using the built-in hero instead.", candidate);
      return defaultHero;
    }

    const errors: string[] = [];
    for (const field of ["image", "imageAlt", "imagePosition"]) {
      if (typeof candidate[field] !== "string" || !candidate[field].trim()) {
        errors.push(`"${field}" must be a non-empty string`);
      }
    }
    if (typeof candidate.image === "string" && !isValidUrl(candidate.image, true)) {
      errors.push('"image" must be a valid http(s) URL or root-relative path');
    }
    if (errors.length) {
      console.warn(`Ignoring invalid CMS hero record: ${errors.join(", ")}.`, candidate);
      return defaultHero;
    }
    return candidate as unknown as HeroContent;
  } catch (error) {
    console.error("Unable to load hero content from CMS:", error);
    return defaultHero;
  }
}

const PROGRAM_STRING_FIELDS = [
  "location",
  "title",
  "day",
  "price",
  "classes",
  "grades",
  "registerUrl",
  "cardImage",
  "cardImageAlt",
  "perClassNote",
  "schedule",
  "scheduleNote",
  "schools",
  "pickupNote",
  "eligibility",
  "dates",
  "exclusions",
  "address",
  "mapUrl",
  "paymentTitle",
  "paymentDetails",
] as const;

const REQUIRED_PROGRAM_TEXT_FIELDS = [
  "id",
  "location",
  "title",
  "day",
  "price",
  "classes",
  "grades",
  "registerUrl",
  "schedule",
  "eligibility",
  "dates",
  "address",
  "mapUrl",
  "paymentTitle",
] as const;

const PROGRAM_URL_FIELDS = ["registerUrl", "mapUrl"] as const;

/**
 * Validate untrusted CMS data before it is merged into the program collection.
 * Existing built-in programs may be partially updated; new programs must
 * provide the complete model so they never inherit another location's details.
 */
function validateProgramRecord(record: unknown, requireComplete: boolean): string[] {
  if (!record || typeof record !== "object" || Array.isArray(record)) {
    return ["record must be a JSON object"];
  }

  const candidate = record as Record<string, unknown>;
  const errors: string[] = [];

  for (const field of ["id", ...PROGRAM_STRING_FIELDS]) {
    const value = candidate[field];
    const required = field === "id" ||
      (requireComplete && field !== "cardImage" && field !== "cardImageAlt" && PROGRAM_STRING_FIELDS.includes(field as typeof PROGRAM_STRING_FIELDS[number]));

    if (value === undefined) {
      if (required) errors.push(`missing "${field}"`);
      continue;
    }

    if (value === null) {
      errors.push(`"${field}" must not be null`);
      continue;
    }

    if (typeof value !== "string") {
      errors.push(`"${field}" must be a string`);
      continue;
    }

    const mustBeNonEmpty = field === "id" ||
      REQUIRED_PROGRAM_TEXT_FIELDS.includes(field as typeof REQUIRED_PROGRAM_TEXT_FIELDS[number]);

    if (mustBeNonEmpty && !value.trim()) {
      errors.push(`"${field}" must not be empty`);
      continue;
    }

    if (PROGRAM_URL_FIELDS.includes(field as typeof PROGRAM_URL_FIELDS[number]) && value.trim()) {
      try {
        const url = new URL(value);
        if (url.protocol !== "http:" && url.protocol !== "https:") {
          errors.push(`"${field}" must use http or https`);
        }
      } catch {
        errors.push(`"${field}" must be a valid absolute URL`);
      }
    }

    if (field === "cardImage" && value.trim() && !isValidUrl(value, true)) {
      errors.push('"cardImage" must be a valid http(s) URL or root-relative path');
    }
  }

  if (candidate.jerseyIncluded === undefined) {
    if (requireComplete) errors.push('missing "jerseyIncluded"');
  } else if (candidate.jerseyIncluded === null || typeof candidate.jerseyIncluded !== "boolean") {
    errors.push('"jerseyIncluded" must be a boolean');
  }

  return errors;
}

export async function getPrograms(): Promise<Program[]> {
  if (!isCmsConfigured()) return defaultPrograms;

  try {
    const records = await fetchCollection<Partial<Program>>(
      import.meta.env.CMS_PROGRAMS_CATEGORY || "programs",
    );
    if (records === null) return defaultPrograms;
    if (records.length === 0) return defaultPrograms;

    // Program identity is determined only by its unique ID, never by location.
    // This allows multiple programs at the same venue to render as separate cards.
    const programs = [...defaultPrograms];
    const seenIds = new Set<string>();

    records.forEach((record) => {
      const id = record && typeof record.id === "string" ? record.id.trim() : "";
      const location = record && typeof record.location === "string"
        ? record.location.trim()
        : "";

      if (!id) {
        console.warn("Skipping CMS program with a missing or invalid ID:", record);
        return;
      }

      // One CMS response should contain only one record for each program ID.
      if (seenIds.has(id)) {
        console.warn(`Skipping duplicate CMS program ID "${id}":`, record);
        return;
      }

      const matchingIndex = programs.findIndex((item) => item.id === id);
      const errors = validateProgramRecord(record, matchingIndex < 0);

      if (!location && !errors.includes('"location" must not be empty')) {
        errors.push('missing or invalid "location"');
      }

      if (errors.length) {
        console.warn(
          `Skipping invalid CMS program "${id}": ${errors.join(", ")}.`,
          record,
        );
        return;
      }

      seenIds.add(id);

      if (matchingIndex >= 0) {
        // Partial CMS records can update an existing built-in program without
        // removing fields that the CMS post does not intend to change.
        programs[matchingIndex] = {
          ...programs[matchingIndex],
          ...record,
          id,
          location,
        };
      } else {
        // New programs must be complete; never borrow Fort Greene's values.
        programs.push(record as Program);
      }
    });

    return programs.length ? programs : defaultPrograms;
  } catch (error) {
    console.error("Unable to load programs from CMS:", error);
    return defaultPrograms;
  }
}

export async function getLocations(): Promise<Location[]> {
  if (!isCmsConfigured()) return defaultLocations;

  try {
    const records = await fetchCollection<unknown>(
      import.meta.env.CMS_LOCATIONS_CATEGORY || "locations",
    );
    if (records === null) return defaultLocations;
    if (records.length === 0) return defaultLocations;

    const locations = [...defaultLocations];
    const seenIds = new Set<string>();

    records.forEach((record) => {
      if (!isRecord(record)) {
        console.warn("Skipping invalid CMS location: record must be a JSON object.", record);
        return;
      }

      const rawId = typeof record.id === "string" ? record.id.trim() : "";
      const rawName = typeof record.name === "string" ? record.name.trim() : "";
      const matchingIndex = locations.findIndex((item) =>
        (rawId && item.id === rawId) ||
        (rawName && item.name.toLowerCase() === rawName.toLowerCase())
      );
      const id = rawId || (matchingIndex >= 0 ? locations[matchingIndex].id : "");
      const normalizedRecord = { ...record, id, name: rawName };
      const errors = validateLocationRecord(normalizedRecord, matchingIndex < 0);

      if (!id) errors.push('new location requires a unique non-empty "id"');
      if (id && seenIds.has(id)) errors.push(`duplicate location ID "${id}"`);

      if (errors.length) {
        console.warn(`Skipping invalid CMS location: ${errors.join(", ")}.`, record);
        return;
      }

      seenIds.add(id);
      const fallback = matchingIndex >= 0 ? locations[matchingIndex] : undefined;
      const normalized: Location = {
        id,
        name: rawName,
        label: typeof record.label === "string" ? record.label : fallback?.label ?? "",
        address: typeof record.address === "string" ? record.address : fallback?.address ?? "",
        city: typeof record.city === "string" ? record.city : fallback?.city ?? "",
        phone: typeof record.phone === "string" ? record.phone : fallback?.phone ?? "",
        phoneLink: typeof record.phoneLink === "string" ? record.phoneLink : fallback?.phoneLink ?? "",
        image: typeof record.image === "string" ? record.image : fallback?.image ?? "",
        imageAlt: typeof record.imageAlt === "string" ? record.imageAlt : fallback?.imageAlt ?? "",
        mapUrl: typeof record.mapUrl === "string" ? record.mapUrl : fallback?.mapUrl ?? "",
      };

      if (matchingIndex >= 0) locations[matchingIndex] = normalized;
      else locations.push(normalized);
    });

    return locations.length ? locations : defaultLocations;
  } catch (error) {
    console.error("Unable to load locations from CMS:", error);
    return defaultLocations;
  }
}

export async function getCoaches(): Promise<{ coaches: Coach[]; cmsAvailable: boolean }> {
  if (!isCmsConfigured()) return { coaches: [], cmsAvailable: false };

  try {
    assertCmsConfig();
    const category = import.meta.env.CMS_COACHES_CATEGORY || "coaches";

    let candidates: unknown[];
    if (config.provider === "wordpress") {
      const posts = await fetchWordPressPosts(category);
      if (posts === null) return { coaches: [], cmsAvailable: true };
      candidates = posts.map((post) => {
        const media = post._embedded?.["wp:featuredmedia"]?.[0];
        const name = cleanText(post.title?.rendered ?? "");
        return {
          id: post.id,
          name,
          role: cleanText(typeof post.acf?.role === "string" ? post.acf.role : String(post.meta?.coach_role ?? "")) || "HOOPSKLUB COACH",
          description: cleanText(post.excerpt?.rendered ?? ""),
          image: media?.source_url || post.jetpack_featured_media_url || undefined,
          imageAlt: cleanText(media?.alt_text ?? "") || `Portrait of ${name}`,
        };
      });
    } else if (config.provider === "rest") {
      const response = await fetchJson<Coach[] | { items?: Coach[] }>(
        new URL(`${config.endpoint}/coaches`),
      );
      candidates = Array.isArray(response) ? response : Array.isArray(response.items) ? response.items : [];
    } else {
      throw new Error(`Unsupported Coaches CMS provider "${config.provider}". Use "wordpress" or "rest".`);
    }

    const coaches: Coach[] = [];
    const seenIds = new Set<string>();
    for (const candidate of candidates) {
      const errors = validateCoachRecord(candidate);
      if (errors.length) {
        console.warn(`Skipping invalid CMS coach: ${errors.join(", ")}.`, candidate);
        continue;
      }
      const coach = candidate as Coach;
      const id = String(coach.id);
      if (seenIds.has(id)) {
        console.warn(`Skipping duplicate CMS coach ID "${id}".`, candidate);
        continue;
      }
      seenIds.add(id);
      coaches.push(coach);
    }
    return { coaches, cmsAvailable: true };
  } catch (error) {
    console.error("Unable to load coaches from CMS:", error);
    return { coaches: [], cmsAvailable: false };
  }
}

export async function getTestimonials(): Promise<{ testimonials: Testimonial[]; cmsAvailable: boolean }> {
  if (!isCmsConfigured()) return { testimonials: [], cmsAvailable: false };

  try {
    assertCmsConfig();
    const category = import.meta.env.CMS_TESTIMONIALS_CATEGORY || "testimonials";
    let candidates: unknown[];

    if (config.provider === "wordpress") {
      const posts = await fetchWordPressPosts(category);
      if (posts === null) return { testimonials: [], cmsAvailable: true };
      candidates = [...posts].reverse().map((post) => {
        const rawRating = post.acf?.rating ?? post.meta?.testimonial_rating;
        const rating = rawRating === undefined || rawRating === null || rawRating === ""
          ? undefined
          : Number(rawRating);
        return {
          id: post.id,
          name: cleanText(post.title?.rendered ?? ""),
          quote: cleanText(post.content?.rendered ?? ""),
          role: cleanText(post.excerpt?.rendered ?? ""),
          source: cleanText(String(post.acf?.source || post.meta?.testimonial_source || "HOOPSKLUB")),
          ...(rating === undefined ? {} : { rating }),
        };
      });
    } else {
      candidates = await fetchCollection<unknown>("testimonials") ?? [];
    }

    const testimonials: Testimonial[] = [];
    const seenIds = new Set<string>();
    for (const candidate of candidates) {
      const errors = validateTestimonialRecord(candidate);
      if (errors.length) {
        console.warn(`Skipping invalid CMS testimonial: ${errors.join(", ")}.`, candidate);
        continue;
      }
      const testimonial = candidate as Testimonial;
      const id = String(testimonial.id);
      if (seenIds.has(id)) {
        console.warn(`Skipping duplicate CMS testimonial ID "${id}".`, candidate);
        continue;
      }
      seenIds.add(id);
      testimonials.push(testimonial);
    }
    return { testimonials, cmsAvailable: true };
  } catch (error) {
    console.error("Unable to load testimonials from CMS:", error);
    return { testimonials: [], cmsAvailable: false };
  }
}
