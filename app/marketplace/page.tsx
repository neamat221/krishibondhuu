"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  MapPin,
  Plus,
  Minus,
  ShoppingBasket,
  ShoppingCart,
  Trash2,
  X,
} from "lucide-react";
import { products as initialProducts } from "@/data/demo";
import {
  addSubmission,
  readListings,
  type ProductSubmission,
} from "@/lib/product-store";
import Swal from "sweetalert2";
type Product = (typeof initialProducts)[number] & {
  phone?: string;
  email?: string;
  image?: string;
};
const categories = [
  "Vegetables",
  "Fruits",
  "Seeds",
  "Fertilizer",
  "Equipment",
];
const categoryColors: Record<string, string> = {
  Vegetables: "bg-red-50",
  Fruits: "bg-amber-50",
  Seeds: "bg-amber-50",
  Fertilizer: "bg-green-50",
  Equipment: "bg-slate-50",
};
const emptyForm = {
  name: "",
  category: "Vegetables",
  price: "",
  unit: "kg",
  quantity: "",
  seller: "",
  phone: "",
  email: "",
  location: "",
  emoji: "🌿",
  image: "",
};

export default function MarketplacePage() {
  const [items, setItems] = useState<Product[]>(initialProducts);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [cart, setCart] = useState<Record<number, number>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const loadListings = useCallback(() => {
    const saved = readListings();
    if (saved.length === 0) return;
    setItems((prev) => {
      const ids = new Set(prev.map((p) => p.id));
      return [...saved.filter((p) => !ids.has(p.id)), ...prev];
    });
  }, []);
  useEffect(() => {
    loadListings();
    window.addEventListener("focus", loadListings);
    return () => window.removeEventListener("focus", loadListings);
  }, [loadListings]);
  const filtered = useMemo(
    () =>
      items.filter(
        (p) =>
          (category === "All" || p.category === category) &&
          `${p.name} ${p.location} ${p.seller}`
            .toLowerCase()
            .includes(search.toLowerCase()),
      ),
    [items, category, search],
  );
  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.type !== "image/png") {
      Swal.fire({
        icon: "warning",
        title: "PNG image only",
        text: "Please upload a PNG file or paste an image URL instead.",
      });
      event.target.value = "";
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      Swal.fire({
        icon: "warning",
        title: "Image too large",
        text: "Please upload a PNG image smaller than 2 MB.",
      });
      event.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setForm((prev) => ({ ...prev, image: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };
  const addProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const price = Number(form.price);
    const phone = form.phone.trim();
    const email = form.email.trim();
    if (!form.name.trim() || !Number.isFinite(price) || price <= 0) {
      Swal.fire({
        icon: "warning",
        title: "Add product details",
        text: "Enter a product name and a valid price.",
      });
      return;
    }
    if (!phone || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      Swal.fire({
        icon: "warning",
        title: "Add contact details",
        text: "Enter a phone number and a valid Gmail address so the admin can verify your listing.",
      });
      return;
    }
    const quantity = form.quantity.trim()
      ? `${form.quantity.trim()} ${form.unit}`
      : `1 ${form.unit}`;
    const submission: ProductSubmission = {
      id: Date.now(),
      name: form.name.trim(),
      category: form.category,
      price,
      unit: form.unit,
      seller: form.seller.trim() || "You",
      phone,
      email,
      location: form.location.trim() || "Bangladesh",
      quantity,
      stock: quantity,
      emoji: form.emoji,
      color: categoryColors[form.category] ?? "bg-green-50",
      image: form.image.trim(),
      submitted: new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      status: "Pending",
    };
    try {
      const response = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submission),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        product?: { id?: number };
      };
      if (!response.ok) {
        throw new Error(data.error || "Could not save the product.");
      }
      if (typeof data.product?.id === "number") {
        submission.id = data.product.id;
      }
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Insert failed",
        text:
          error instanceof Error ? error.message : "Could not save the product.",
      });
      return;
    }

    addSubmission(submission);
    setForm(emptyForm);
    setShowForm(false);
    setCategory("All");
    setSearch("");
    Swal.fire({
      icon: "success",
      title: "Submitted for admin approval",
      html: `<b>${submission.name}</b> will appear in the Agriculture marketplace once an admin approves it.`,
      confirmButtonText: "Done",
      confirmButtonColor: "#176b45",
      allowOutsideClick: false,
      allowEscapeKey: false,
      customClass: {
        popup: "!rounded-2xl",
        confirmButton: "!rounded-full !font-bold",
      },
    });
  };
  const cartLines = items
    .filter((p) => cart[p.id])
    .map((p) => ({ ...p, count: cart[p.id] }));
  const cartCount = cartLines.reduce((sum, line) => sum + line.count, 0);
  const cartTotal = cartLines.reduce(
    (sum, line) => sum + line.price * line.count,
    0,
  );
  const addToCart = (product: Product) => {
    setCart((prev) => ({
      ...prev,
      [product.id]: (prev[product.id] ?? 0) + 1,
    }));
    Swal.fire({
      toast: true,
      position: "top-end",
      icon: "success",
      title: `${product.name} added to cart`,
      showConfirmButton: false,
      timer: 1800,
      timerProgressBar: true,
      customClass: {
        popup:
          "!rounded-2xl !border !border-green-100 !bg-white !shadow-xl !px-4 !py-3",
        title: "!text-sm !font-bold !text-green-900",
        icon: "!m-0 !mr-3 !h-7 !w-7",
        timerProgressBar: "!bg-green-700",
      },
    });
  };
  const changeQuantity = (id: number, delta: number) =>
    setCart((prev) => {
      const next = (prev[id] ?? 0) + delta;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  const removeFromCart = (id: number) =>
    setCart((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  const checkout = () => {
    alert(
      `Demo checkout: ${cartCount} item(s), total ৳${cartTotal}. Connect a payment backend to accept real orders.`,
    );
    setCart({});
    setCartOpen(false);
  };
  return (
    <div className="container-width py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-green-700">
            Farm to buyer
          </p>
          <h1 className="mt-2 text-4xl font-black tracking-tight">
            Agriculture marketplace
          </h1>
          <p className="mt-2 text-slate-500">
            Discover fresh products and supplies from local sellers.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCartOpen(true)}
            className="btn-light relative"
            aria-label="Open shopping cart"
          >
            <ShoppingCart size={17} /> Cart
            {cartCount > 0 && (
              <span className="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-green-800 px-1 text-[11px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </button>
          <button onClick={() => setShowForm(!showForm)} className="btn-primary">
            <Plus size={17} /> Insert product
          </button>
        </div>
      </div>
      {showForm && (
        <form onSubmit={addProduct} className="insert-form">
          <div className="insert-form-head">
            <div>
              <h2 className="insert-form-title">Insert a product</h2>
              <p className="insert-form-subtitle">
                Add your harvest or farm supply to the marketplace.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              aria-label="Close insert product form"
              className="insert-form-close"
            >
              <X size={18} />
            </button>
          </div>
          <div className="insert-form-grid">
            <label className="insert-form-field">
              <span className="insert-form-label">
                Product name
              </span>
              <input
                className="field"
                placeholder="e.g. Fresh tomatoes"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </label>
            <label className="insert-form-field">
              <span className="insert-form-label">
                Category
              </span>
              <select
                className="field"
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value })
                }
              >
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="insert-form-field">
              <span className="insert-form-label">
                Price (BDT)
              </span>
              <input
                className="field"
                type="number"
                min="1"
                placeholder="e.g. 42"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                required
              />
            </label>
            <div className="insert-form-cols">
              <label className="insert-form-field">
                <span className="insert-form-label">
                  Unit
                </span>
                <select
                  className="field"
                  value={form.unit}
                  onChange={(e) => setForm({ ...form, unit: e.target.value })}
                >
                  {["kg", "piece", "bag", "pack", "dozen", "maund", "litre"].map(
                    (u) => (
                      <option key={u}>{u}</option>
                    ),
                  )}
                </select>
              </label>
              <label className="insert-form-field">
                <span className="insert-form-label">
                  Quantity
                </span>
                <input
                  className="field"
                  placeholder="e.g. 120"
                  value={form.quantity}
                  onChange={(e) =>
                    setForm({ ...form, quantity: e.target.value })
                  }
                />
              </label>
            </div>
            <label className="insert-form-field">
              <span className="insert-form-label">
                Seller name
              </span>
              <input
                className="field"
                placeholder="Your name or farm"
                value={form.seller}
                onChange={(e) => setForm({ ...form, seller: e.target.value })}
              />
            </label>
            <div className="insert-form-cols">
              <label className="insert-form-field">
                <span className="insert-form-label">
                  Phone number
                </span>
                <input
                  className="field"
                  type="tel"
                  placeholder="+880 1XXX-XXXXXX"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  required
                />
              </label>
              <label className="insert-form-field">
                <span className="insert-form-label">
                  Gmail address
                </span>
                <input
                  className="field"
                  type="email"
                  placeholder="you@gmail.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </label>
            </div>
            <label className="insert-form-field">
              <span className="insert-form-label">
                Location
              </span>
              <input
                className="field"
                placeholder="District or upazila"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </label>
            <label className="insert-form-field">
              <span className="insert-form-label">
                Product icon
              </span>
              <select
                className="field"
                value={form.emoji}
                onChange={(e) => setForm({ ...form, emoji: e.target.value })}
              >
                {[
                  "🌿",
                  "🍅",
                  "🥬",
                  "🥕",
                  "🌾",
                  "🌱",
                  "🍎",
                  "🍌",
                  "🌶️",
                  "🍆",
                  "🥒",
                  "🧺",
                  "🚜",
                  "🪴",
                ].map((emoji) => (
                  <option key={emoji}>{emoji}</option>
                ))}
              </select>
            </label>
            <div className="insert-form-field">
              <span className="insert-form-label">
                Photo (PNG or URL)
              </span>
              <input
                className="field"
                type="url"
                placeholder="https://example.com/photo.png"
                value={form.image.startsWith("data:") ? "" : form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
              />
              <input
                className="field mt-2 file:mr-3 file:rounded-full file:border-0 file:bg-green-50 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-green-800"
                type="file"
                accept="image/png"
                onChange={handlePhotoUpload}
              />
              {form.image && (
                <div className="mt-2 flex items-center gap-3">
                  <img
                    src={form.image}
                    alt="Product preview"
                    className="h-20 w-24 rounded-xl border border-slate-100 object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, image: "" })}
                    className="text-xs font-semibold text-red-600"
                  >
                    Remove photo
                  </button>
                </div>
              )}
            </div>
          </div>
          <div className="insert-form-actions">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="btn-light"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              <Plus size={17} /> Insert product
            </button>
          </div>
        </form>
      )}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="absolute left-4 top-3.5 text-slate-400"
            size={18}
          />
          <input
            className="field pl-11"
            placeholder="Search products or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {["All", ...categories].map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`rounded-full px-4 py-2 text-sm font-bold ${category === c ? "bg-green-800 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((p) => (
          <article key={p.id} className="card overflow-hidden">
            <div
              className={`grid aspect-[16/9] place-items-center overflow-hidden text-7xl ${p.color}`}
            >
              {p.image ? (
                <img
                  src={p.image}
                  alt={p.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                p.emoji
              )}
            </div>
            <div className="p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-green-700">
                    {p.category}
                  </span>
                  <h2 className="mt-1 text-lg font-extrabold">{p.name}</h2>
                </div>
                <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-800">
                  Available
                </span>
              </div>
              <p className="mt-2 flex items-center gap-1 text-sm text-slate-500">
                <MapPin size={14} />
                {p.location} · {p.quantity}
              </p>
              <div className="mt-5 flex items-end justify-between border-t border-slate-100 pt-4">
                <div>
                  <p className="text-xs text-slate-500">Price</p>
                  <p className="text-2xl font-black text-green-800">
                    ৳{p.price}
                    <span className="text-xs font-medium text-slate-500">
                      /{p.unit}
                    </span>
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <button
                    onClick={() => addToCart(p)}
                    className="btn-primary text-sm"
                  >
                    <ShoppingCart size={15} /> Add to cart
                  </button>
                  <button
                    onClick={() =>
                      alert(
                        p.phone || p.email
                          ? `Contact ${p.seller} about ${p.name}\nPhone: ${p.phone || "Not provided"}\nEmail: ${p.email || "Not provided"}`
                          : `Demo order request for ${p.name}. Add backend checkout to accept real orders.`,
                      )
                    }
                    className="text-xs font-semibold text-slate-500 underline"
                  >
                    Contact seller
                  </button>
                </div>
              </div>
              <p className="mt-3 text-xs text-slate-400">Seller: {p.seller}</p>
              {(p.phone || p.email) && (
                <p className="mt-1 text-xs text-slate-400">
                  {p.phone}
                  {p.phone && p.email ? " · " : ""}
                  {p.email}
                </p>
              )}
            </div>
          </article>
        ))}
      </div>
      {filtered.length === 0 && (
        <div className="card mt-8 p-12 text-center">
          <ShoppingBasket className="mx-auto text-slate-300" size={35} />
          <p className="mt-3 font-bold">No products found</p>
          <p className="mt-1 text-sm text-slate-500">
            Try another search or category.
          </p>
        </div>
      )}
      <p className="mt-7 text-xs text-slate-400">
        Inserted products are sent to the admin dashboard for approval. Approved
        listings appear here automatically. Connect a database and user accounts
        for production listings.
      </p>
      {cartOpen && (
        <div className="fixed inset-0 z-[60] flex justify-end">
          <div
            className="absolute inset-0 bg-slate-900/40"
            onClick={() => setCartOpen(false)}
          />
          <aside className="relative flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="text-xl font-black">Shopping cart</h2>
                <p className="text-sm text-slate-500">
                  {cartCount} item{cartCount === 1 ? "" : "s"}
                </p>
              </div>
              <button
                onClick={() => setCartOpen(false)}
                aria-label="Close cart"
                className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
              >
                <X />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              {cartLines.length === 0 ? (
                <div className="grid h-full place-content-center text-center">
                  <ShoppingBasket
                    className="mx-auto text-slate-300"
                    size={40}
                  />
                  <p className="mt-3 font-bold">Your cart is empty</p>
                  <p className="mt-1 text-sm text-slate-500">
                    Add fresh products from the marketplace.
                  </p>
                </div>
              ) : (
                cartLines.map((line) => (
                  <div
                    key={line.id}
                    className="flex gap-3 border-b border-slate-100 py-4"
                  >
                    <div
                      className={`grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-xl text-2xl ${line.color}`}
                    >
                      {line.image ? (
                        <img
                          src={line.image}
                          alt={line.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        line.emoji
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-extrabold">{line.name}</p>
                        <button
                          onClick={() => removeFromCart(line.id)}
                          aria-label={`Remove ${line.name}`}
                          className="text-slate-400 hover:text-red-600"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <p className="text-xs text-slate-500">
                        ৳{line.price}/{line.unit} · {line.seller}
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="flex items-center gap-2 rounded-full bg-slate-100 p-1">
                          <button
                            onClick={() => changeQuantity(line.id, -1)}
                            aria-label="Decrease quantity"
                            className="grid h-7 w-7 place-items-center rounded-full bg-white"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="min-w-5 text-center text-sm font-bold">
                            {line.count}
                          </span>
                          <button
                            onClick={() => changeQuantity(line.id, 1)}
                            aria-label="Increase quantity"
                            className="grid h-7 w-7 place-items-center rounded-full bg-white"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                        <p className="font-extrabold text-green-800">
                          ৳{line.price * line.count}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
            {cartLines.length > 0 && (
              <div className="border-t border-slate-100 p-5">
                <div className="flex items-center justify-between">
                  <span className="font-bold">Total</span>
                  <span className="text-2xl font-black text-green-800">
                    ৳{cartTotal}
                  </span>
                </div>
                <button onClick={checkout} className="btn-primary mt-4 w-full">
                  <ShoppingCart size={17} /> Checkout
                </button>
                <button
                  onClick={() => setCart({})}
                  className="mt-2 w-full text-sm font-semibold text-slate-500 hover:text-red-600"
                >
                  Clear cart
                </button>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
