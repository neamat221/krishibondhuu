"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Check,
  Package,
  Pencil,
  ShieldAlert,
  Trash2,
  X,
} from "lucide-react";
import {
  adminProducts,
  productCategories,
  type AdminProduct,
  type ProductStatus,
} from "@/data/admin";
import {
  PageHeader,
  Panel,
  StatCard,
  StatusBadge,
  TableShell,
  Td,
  Th,
} from "@/components/admin/ui";
import { AdminModal } from "@/components/admin/modal";
import { confirmAction, notify } from "@/lib/admin-toast";
import {
  publishListing,
  readSubmissions,
  removeSubmission,
  saveSubmissions,
  unpublishListing,
} from "@/lib/product-store";

const statuses = ["All", "Approved", "Pending", "Rejected"];

export default function AdminProductsPage() {
  const [products, setProducts] = useState<AdminProduct[]>(adminProducts);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");
  const [editProduct, setEditProduct] = useState<AdminProduct | null>(null);
  const [draft, setDraft] = useState({
    name: "",
    category: "Vegetables",
    price: "",
    unit: "kg",
    stock: "",
    phone: "",
    email: "",
    image: "",
    status: "Pending" as ProductStatus,
  });

  useEffect(() => {
    async function loadProducts() {
      try {
        const response = await fetch("/api/products");
        if (!response.ok) return;
        const data = (await response.json()) as { products: AdminProduct[] };
        if (!Array.isArray(data.products)) return;
        setProducts((prev) => {
          const ids = new Set(data.products.map((item) => item.id));
          return [...data.products, ...prev.filter((item) => !ids.has(item.id))];
        });
      } catch {
        notify("Could not load products from the server", "warning");
      }
    }

    void loadProducts();

    const submissions = readSubmissions();
    if (submissions.length === 0) return;
    setProducts((prev) => {
      const ids = new Set(prev.map((product) => product.id));
      return [
        ...submissions.filter((item) => !ids.has(item.id)),
        ...prev,
      ];
    });
  }, []);

  const filtered = useMemo(
    () =>
      products.filter(
        (product) =>
          (category === "All" || product.category === category) &&
          (status === "All" || product.status === status) &&
          `${product.name} ${product.seller}`
            .toLowerCase()
            .includes(search.toLowerCase()),
      ),
    [products, category, status, search],
  );

  const count = (value: ProductStatus) =>
    products.filter((product) => product.status === value).length;

  const syncProduct = async (id: number, fields: Partial<AdminProduct>) => {
    try {
      const response = await fetch(`/api/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields),
      });
      if (response.status === 404 || response.status === 401) return;
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        notify(data.error || "Could not sync product", "warning");
      }
    } catch {
      notify("Could not sync product with the server", "warning");
    }
  };

  const deleteProduct = async (id: number) => {
    try {
      const response = await fetch(`/api/products/${id}`, { method: "DELETE" });
      if (response.status === 404 || response.status === 401) return;
      if (!response.ok) {
        notify("Could not remove product from the server", "warning");
      }
    } catch {
      notify("Could not remove product from the server", "warning");
    }
  };

  const setProductStatus = (id: number, next: ProductStatus) => {
    const target = products.find((product) => product.id === id);
    setProducts((prev) =>
      prev.map((product) =>
        product.id === id ? { ...product, status: next } : product,
      ),
    );
    if (readSubmissions().some((item) => item.id === id)) {
      saveSubmissions(
        readSubmissions().map((item) =>
          item.id === id ? { ...item, status: next } : item,
        ),
      );
    }
    if (target) {
      if (next === "Approved") {
        publishListing(target);
      } else {
        unpublishListing(id);
      }
    }
    void syncProduct(id, { status: next });
    notify(
      next === "Approved"
        ? `${target?.name ?? "Product"} is now live in the marketplace`
        : `Product ${next.toLowerCase()}`,
      next === "Approved" ? "success" : "warning",
    );
  };

  const openEdit = (product: AdminProduct) => {
    setEditProduct(product);
    setDraft({
      name: product.name,
      category: product.category,
      price: String(product.price),
      unit: product.unit,
      stock: product.stock,
      phone: product.phone ?? "",
      email: product.email ?? "",
      image: product.image ?? "",
      status: product.status,
    });
  };

  const saveProduct = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editProduct) return;
    const price = Number(draft.price);
    if (!draft.name.trim() || !Number.isFinite(price) || price <= 0) {
      notify("Enter a valid product name and price", "warning");
      return;
    }
    const updated: AdminProduct = {
      ...editProduct,
      name: draft.name.trim(),
      category: draft.category,
      price,
      unit: draft.unit,
      stock: draft.stock,
      phone: draft.phone.trim(),
      email: draft.email.trim(),
      image: draft.image.trim(),
      status: draft.status,
    };
    setProducts((prev) =>
      prev.map((product) =>
        product.id === editProduct.id ? updated : product,
      ),
    );
    if (readSubmissions().some((item) => item.id === editProduct.id)) {
      saveSubmissions(
        readSubmissions().map((item) =>
          item.id === editProduct.id
            ? {
                ...item,
                name: updated.name,
                category: updated.category,
                price: updated.price,
                unit: updated.unit,
                stock: updated.stock,
                phone: draft.phone.trim(),
                email: draft.email.trim(),
                image: draft.image.trim(),
                status: updated.status,
              }
            : item,
        ),
      );
    }
    if (updated.status === "Approved") {
      publishListing(updated);
    } else {
      unpublishListing(updated.id);
    }
    void syncProduct(editProduct.id, updated);
    notify("Product updated");
    setEditProduct(null);
  };

  const removeProduct = async (product: AdminProduct) => {
    const confirmed = await confirmAction(
      "Remove product listing?",
      `${product.name} will be deleted from the marketplace.`,
      "Remove listing",
    );
    if (!confirmed) return;
    setProducts((prev) => prev.filter((item) => item.id !== product.id));
    removeSubmission(product.id);
    unpublishListing(product.id);
    void deleteProduct(product.id);
    notify("Product removed", "warning");
  };

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="Marketplace control"
        title="Product management"
        description="Approve genuine listings, update product details and remove fake or misleading products."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Package} label="Total products" value={products.length} hint="Across all categories" />
        <StatCard icon={Check} label="Approved" value={count("Approved")} hint="Live on marketplace" />
        <StatCard icon={ShieldAlert} label="Pending" value={count("Pending")} hint="Needs review" />
        <StatCard icon={X} label="Rejected" value={count("Rejected")} hint="Blocked from listing" />
      </div>

      <Panel
        title="Product listings"
        description="Review and moderate marketplace products"
        action={
          <div className="flex flex-wrap gap-2">
            <input
              className="admin-filter w-52"
              placeholder="Search products..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <select
              className="admin-filter"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              aria-label="Filter by category"
            >
              {["All", ...productCategories].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
            <select
              className="admin-filter"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              aria-label="Filter by status"
            >
              {statuses.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>
        }
      >
        <TableShell>
          <thead>
            <tr>
              <Th>Product</Th>
              <Th>Seller</Th>
              <Th>Category</Th>
              <Th>Price</Th>
              <Th>Stock</Th>
              <Th>Submitted</Th>
              <Th>Status</Th>
              <Th>Actions</Th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((product) => (
              <tr key={product.id} className="hover:bg-green-50/40">
                <Td>
                  <span className="flex items-center gap-2">
                    <span className="grid h-9 w-9 place-items-center overflow-hidden rounded-lg bg-green-50 text-lg">
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        product.emoji
                      )}
                    </span>
                    <span className="font-bold text-slate-900">{product.name}</span>
                  </span>
                </Td>
                <Td>
                  <span className="font-semibold text-slate-700">{product.seller}</span>
                  {product.phone && (
                    <span className="block text-xs text-slate-400">{product.phone}</span>
                  )}
                  {product.email && (
                    <span className="block text-xs text-slate-400">{product.email}</span>
                  )}
                </Td>
                <Td className="text-slate-500">{product.category}</Td>
                <Td className="whitespace-nowrap font-bold text-green-800">
                  ৳{product.price.toLocaleString("en-BD")}
                  <span className="text-xs font-medium text-slate-400">/{product.unit}</span>
                </Td>
                <Td className="text-slate-500">{product.stock}</Td>
                <Td className="whitespace-nowrap text-slate-500">{product.submitted}</Td>
                <Td><StatusBadge status={product.status} /></Td>
                <Td>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {product.status !== "Approved" && (
                      <button
                        type="button"
                        onClick={() => setProductStatus(product.id, "Approved")}
                        className="admin-action admin-action-green"
                      >
                        <Check size={12} /> Approve
                      </button>
                    )}
                    {product.status !== "Rejected" && (
                      <button
                        type="button"
                        onClick={() => setProductStatus(product.id, "Rejected")}
                        className="admin-action admin-action-amber"
                      >
                        <X size={12} /> Reject
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => openEdit(product)}
                      className="admin-action admin-action-blue"
                    >
                      <Pencil size={12} /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => removeProduct(product)}
                      className="admin-action admin-action-red"
                    >
                      <Trash2 size={12} /> Remove
                    </button>
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </TableShell>
        {filtered.length === 0 && (
          <p className="p-10 text-center text-sm text-slate-500">
            No products match your filters.
          </p>
        )}
      </Panel>

      <AdminModal
        open={Boolean(editProduct)}
        title="Update product"
        description="Edit listing information and moderation status"
        onClose={() => setEditProduct(null)}
        footer={
          <>
            <button type="button" className="btn-light" onClick={() => setEditProduct(null)}>
              Cancel
            </button>
            <button type="submit" form="product-edit-form" className="btn-primary">
              Save product
            </button>
          </>
        }
      >
        <form id="product-edit-form" onSubmit={saveProduct} className="grid gap-4">
          <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
            Product name
            <input
              className="field"
              value={draft.name}
              onChange={(event) => setDraft({ ...draft, name: event.target.value })}
              required
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
              Category
              <select
                className="field"
                value={draft.category}
                onChange={(event) => setDraft({ ...draft, category: event.target.value })}
              >
                {productCategories.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
              Status
              <select
                className="field"
                value={draft.status}
                onChange={(event) =>
                  setDraft({ ...draft, status: event.target.value as ProductStatus })
                }
              >
                {(["Approved", "Pending", "Rejected"] as ProductStatus[]).map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
              Price (BDT)
              <input
                className="field"
                type="number"
                min="1"
                value={draft.price}
                onChange={(event) => setDraft({ ...draft, price: event.target.value })}
                required
              />
            </label>
            <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
              Unit
              <select
                className="field"
                value={draft.unit}
                onChange={(event) => setDraft({ ...draft, unit: event.target.value })}
              >
                {["kg", "piece", "bag", "pack", "dozen", "maund", "litre"].map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
          </div>
          <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
            Available stock
            <input
              className="field"
              value={draft.stock}
              onChange={(event) => setDraft({ ...draft, stock: event.target.value })}
              placeholder="e.g. 120 kg"
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
              Phone number
              <input
                className="field"
                type="tel"
                value={draft.phone}
                onChange={(event) => setDraft({ ...draft, phone: event.target.value })}
                placeholder="+880 1XXX-XXXXXX"
              />
            </label>
            <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
              Gmail address
              <input
                className="field"
                type="email"
                value={draft.email}
                onChange={(event) => setDraft({ ...draft, email: event.target.value })}
                placeholder="seller@gmail.com"
              />
            </label>
          </div>
          <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
            Photo URL (PNG)
            <input
              className="field"
              type="url"
              value={draft.image.startsWith("data:") ? "" : draft.image}
              onChange={(event) => setDraft({ ...draft, image: event.target.value })}
              placeholder="https://example.com/photo.png"
            />
          </label>
          {draft.image && (
            <div className="flex items-center gap-3">
              <img
                src={draft.image}
                alt="Product preview"
                className="h-20 w-24 rounded-xl border border-slate-100 object-cover"
              />
              <button
                type="button"
                onClick={() => setDraft({ ...draft, image: "" })}
                className="text-xs font-semibold text-red-600"
              >
                Remove photo
              </button>
            </div>
          )}
        </form>
      </AdminModal>
    </div>
  );
}
