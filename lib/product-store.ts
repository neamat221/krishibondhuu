import type { AdminProduct, ProductStatus } from "@/data/admin";

const SUBMISSIONS_KEY = "kb-product-submissions";
const LISTINGS_KEY = "kb-marketplace-listings";

const categoryColors: Record<string, string> = {
  Vegetables: "bg-red-50",
  Fruits: "bg-amber-50",
  Seeds: "bg-amber-50",
  Fertilizer: "bg-green-50",
  Equipment: "bg-slate-50",
};

export type MarketplaceListing = {
  id: number;
  name: string;
  category: string;
  price: number;
  unit: string;
  seller: string;
  location: string;
  quantity: string;
  emoji: string;
  color: string;
  phone?: string;
  email?: string;
  image?: string;
};

export type ProductSubmission = AdminProduct & {
  location: string;
  quantity: string;
  color: string;
  phone: string;
  email: string;
  image: string;
};

function readArray<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function writeArray<T>(key: string, value: T[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

export function readSubmissions(): ProductSubmission[] {
  return readArray<ProductSubmission>(SUBMISSIONS_KEY);
}

export function saveSubmissions(submissions: ProductSubmission[]) {
  writeArray(SUBMISSIONS_KEY, submissions);
}

export function addSubmission(submission: ProductSubmission) {
  const existing = readSubmissions();
  if (existing.some((item) => item.id === submission.id)) return;
  saveSubmissions([submission, ...existing]);
}

export function updateSubmissionStatus(id: number, status: ProductStatus) {
  saveSubmissions(
    readSubmissions().map((item) =>
      item.id === id ? { ...item, status } : item,
    ),
  );
}

export function removeSubmission(id: number) {
  saveSubmissions(readSubmissions().filter((item) => item.id !== id));
}

export function readListings(): MarketplaceListing[] {
  return readArray<MarketplaceListing>(LISTINGS_KEY);
}

export function toListing(product: AdminProduct): MarketplaceListing {
  return {
    id: product.id,
    name: product.name,
    category: product.category,
    price: product.price,
    unit: product.unit,
    seller: product.seller,
    location: product.location ?? "Bangladesh",
    quantity: product.quantity ?? product.stock,
    emoji: product.emoji,
    color: product.color ?? categoryColors[product.category] ?? "bg-green-50",
    phone: product.phone,
    email: product.email,
    image: product.image,
  };
}

export function publishListing(product: AdminProduct) {
  const listing = toListing(product);
  const existing = readListings().filter((item) => item.id !== listing.id);
  writeArray(LISTINGS_KEY, [listing, ...existing]);
}

export function unpublishListing(id: number) {
  writeArray(
    LISTINGS_KEY,
    readListings().filter((item) => item.id !== id),
  );
}
