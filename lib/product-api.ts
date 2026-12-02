import type { AdminProduct, ProductStatus } from "@/data/admin";

const categories = new Set([
  "Vegetables",
  "Fruits",
  "Seeds",
  "Fertilizer",
  "Equipment",
]);
const statuses = new Set<ProductStatus>(["Approved", "Pending", "Rejected"]);

export const editableProductFields = [
  "name",
  "category",
  "price",
  "unit",
  "quantity",
  "stock",
  "seller",
  "phone",
  "email",
  "location",
  "emoji",
  "color",
  "image",
  "submitted",
  "status",
] as const;

export function toProductResponse(doc: Record<string, unknown>): AdminProduct {
  return {
    id: Number(doc.id),
    name: String(doc.name ?? ""),
    emoji: String(doc.emoji ?? "🌿"),
    category: String(doc.category ?? "Vegetables"),
    seller: String(doc.seller ?? "You"),
    price: Number(doc.price ?? 0),
    unit: String(doc.unit ?? "kg"),
    stock: String(doc.stock ?? ""),
    submitted: String(doc.submitted ?? ""),
    status: statuses.has(doc.status as ProductStatus)
      ? (doc.status as ProductStatus)
      : "Pending",
    location: String(doc.location ?? ""),
    quantity: String(doc.quantity ?? ""),
    color: String(doc.color ?? ""),
    phone: String(doc.phone ?? ""),
    email: String(doc.email ?? ""),
    image: String(doc.image ?? ""),
  };
}

export function validateProductFields(input: Record<string, unknown>) {
  const result: Record<string, unknown> = {};

  for (const field of editableProductFields) {
    if (field in input) {
      result[field] = input[field];
    }
  }

  if ("name" in result) {
    result.name = String(result.name ?? "").trim();
    if (!result.name) throw new Error("Product name is required.");
  }
  if ("price" in result) {
    result.price = Number(result.price);
    if (!Number.isFinite(result.price) || Number(result.price) <= 0) {
      throw new Error("A valid price is required.");
    }
  }
  if ("category" in result && !categories.has(String(result.category))) {
    throw new Error("Invalid product category.");
  }
  if ("status" in result && !statuses.has(result.status as ProductStatus)) {
    throw new Error("Invalid product status.");
  }

  return result;
}
