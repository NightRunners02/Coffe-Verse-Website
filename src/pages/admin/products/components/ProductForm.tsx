import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import type { CategorySlug, Product } from "../../../../types";
import { slugifyProductName } from "../../../../services/products/productService";

const CATEGORY_OPTIONS: { slug: CategorySlug; label: string }[] = [
  { slug: "beans", label: "Biji Kopi (Single Origin)" },
  { slug: "espresso", label: "Espresso" },
  { slug: "latte", label: "Latte" },
  { slug: "cappuccino", label: "Cappuccino" },
  { slug: "americano", label: "Americano" },
  { slug: "mocha", label: "Mocha" },
  { slug: "cold-brew", label: "Cold Brew" },
  { slug: "manual-brew", label: "Manual Brew" },
  { slug: "drip-bag", label: "Drip Bag" },
  { slug: "tea", label: "Tea & Non-Kopi" },
  { slug: "snack", label: "Snack & Pastry" },
  { slug: "dessert", label: "Dessert" },
  { slug: "equipment", label: "Peralatan Seduh" },
  { slug: "merchandise", label: "Merchandise" },
];

interface ProductFormProps {
  initialData?: Partial<Product>;
  heading: string;
  submitLabel: string;
  onSubmit: (data: Product) => void;
}

export const ProductForm: React.FC<ProductFormProps> = ({
  initialData,
  heading,
  submitLabel,
  onSubmit,
}) => {
  const [name, setName] = useState(initialData?.name || "");
  const [slug, setSlug] = useState(initialData?.slug || "");
  const [categorySlug, setCategorySlug] = useState<CategorySlug>(initialData?.categorySlug || "beans");
  const [brand, setBrand] = useState(initialData?.brand || "CoffeeVerse Roastery");
  const [price, setPrice] = useState(String(initialData?.price ?? 85000));
  const [discountPrice, setDiscountPrice] = useState(
    initialData?.discountPrice ? String(initialData.discountPrice) : ""
  );
  const [stock, setStock] = useState(String(initialData?.stock ?? 30));
  const [sku, setSku] = useState(initialData?.sku || `CV-${Date.now().toString().slice(-4)}`);
  const [weightGrams, setWeightGrams] = useState(String(initialData?.weightGrams ?? 250));
  const [origin, setOrigin] = useState(initialData?.origin || "");
  const [roastingLevel, setRoastingLevel] = useState<Product["roastingLevel"]>(
    initialData?.roastingLevel || "Medium"
  );
  const [tasteNotes, setTasteNotes] = useState((initialData?.tasteNotes || []).join(", "));
  const [thumbnail, setThumbnail] = useState(
    initialData?.thumbnail ||
      "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80"
  );
  const [description, setDescription] = useState(initialData?.description || "");
  const [isActive, setIsActive] = useState(initialData?.isActive ?? true);
  const [isFeatured, setIsFeatured] = useState(Boolean(initialData?.isFeatured));
  const [isBestSeller, setIsBestSeller] = useState(Boolean(initialData?.isBestSeller));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const finalSlug = slug.trim() || slugifyProductName(name);
    const id = initialData?.id || `prod-${Date.now()}`;
    const parsedPrice = Math.max(0, Number(price) || 0);
    const parsedDiscount = discountPrice ? Math.max(0, Number(discountPrice)) : undefined;

    onSubmit({
      id,
      name: name.trim(),
      slug: finalSlug,
      categoryId: initialData?.categoryId || `cat-${categorySlug}`,
      categorySlug,
      brand: brand.trim() || "CoffeeVerse Roastery",
      price: parsedPrice,
      discountPrice: parsedDiscount && parsedDiscount < parsedPrice ? parsedDiscount : undefined,
      stock: Math.max(0, Number(stock) || 0),
      sku: sku.trim() || id.toUpperCase(),
      barcode: initialData?.barcode || `899${Date.now().toString().slice(-9)}`,
      weightGrams: Math.max(0, Number(weightGrams) || 250),
      description: description.trim(),
      origin: origin.trim() || undefined,
      roastingLevel,
      tasteNotes: tasteNotes
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      thumbnail: thumbnail.trim(),
      gallery: initialData?.gallery || [],
      rating: initialData?.rating ?? 5.0,
      reviewCount: initialData?.reviewCount ?? 0,
      totalSold: initialData?.totalSold ?? 0,
      isActive,
      isFeatured,
      isBestSeller,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            to="/admin/products"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-amber-700 dark:hover:text-amber-400"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Katalog Produk</span>
          </Link>
          <h1 className="text-2xl font-display font-bold text-stone-900 dark:text-white">
            {heading}
          </h1>
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold shadow-sm transition-colors"
        >
          <Save className="w-4 h-4" />
          <span>{submitLabel}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Fields */}
        <div className="lg:col-span-2 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                Nama Produk *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!initialData?.slug) setSlug(slugifyProductName(e.target.value));
                }}
                placeholder="Contoh: Aceh Gayo Honey 250g"
                className="w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 px-3.5 py-2.5 text-sm text-stone-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                URL Slug
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="aceh-gayo-honey-250g"
                className="w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 px-3.5 py-2.5 text-xs font-mono text-stone-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                Kategori
              </label>
              <select
                value={categorySlug}
                onChange={(e) => setCategorySlug(e.target.value as CategorySlug)}
                className="w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 px-3.5 py-2.5 text-xs font-semibold text-stone-900 dark:text-white focus:outline-none focus:border-amber-500"
              >
                {CATEGORY_OPTIONS.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                Harga Normal (IDR) *
              </label>
              <input
                type="number"
                required
                min={0}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 px-3.5 py-2.5 text-sm font-mono text-stone-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                Harga Diskon (opsional)
              </label>
              <input
                type="number"
                min={0}
                value={discountPrice}
                onChange={(e) => setDiscountPrice(e.target.value)}
                placeholder="Kosongkan jika tidak diskon"
                className="w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 px-3.5 py-2.5 text-sm font-mono text-stone-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                Stok *
              </label>
              <input
                type="number"
                required
                min={0}
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 px-3.5 py-2.5 text-sm font-mono text-stone-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                Berat (gram)
              </label>
              <input
                type="number"
                min={0}
                value={weightGrams}
                onChange={(e) => setWeightGrams(e.target.value)}
                className="w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 px-3.5 py-2.5 text-sm font-mono text-stone-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                Asal / Origin
              </label>
              <input
                type="text"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                placeholder="Aceh Gayo, Toraja, Flores..."
                className="w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 px-3.5 py-2.5 text-xs text-stone-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                Level Sangrai
              </label>
              <select
                value={roastingLevel}
                onChange={(e) => setRoastingLevel(e.target.value as Product["roastingLevel"])}
                className="w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 px-3.5 py-2.5 text-xs font-semibold text-stone-900 dark:text-white focus:outline-none focus:border-amber-500"
              >
                <option value="Light">Light</option>
                <option value="Medium">Medium</option>
                <option value="Medium Dark">Medium Dark</option>
                <option value="Dark">Dark</option>
              </select>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                Taste Notes (pisahkan dengan koma)
              </label>
              <input
                type="text"
                value={tasteNotes}
                onChange={(e) => setTasteNotes(e.target.value)}
                placeholder="Floral, Honey, Dark Chocolate, Citrus"
                className="w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 px-3.5 py-2.5 text-xs text-stone-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                Deskripsi Produk
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ceritakan karakter rasa, proses pascapanen, dan rekomendasi seduh..."
                className="w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 px-3.5 py-2.5 text-sm text-stone-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>
        </div>

        {/* Media & Flags */}
        <div className="space-y-4">
          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500">Foto Produk</h2>
            {thumbnail && (
              <div className="aspect-[4/3] rounded-xl overflow-hidden bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                <img
                  src={thumbnail}
                  alt={name || "Preview"}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <input
              type="url"
              value={thumbnail}
              onChange={(e) => setThumbnail(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 px-3 py-2 text-xs text-stone-900 dark:text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500">Metadata</h2>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">Brand</label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 px-3 py-2 text-xs text-stone-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">SKU</label>
              <input
                type="text"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className="w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 px-3 py-2 text-xs font-mono text-stone-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 space-y-3 text-xs">
            <h2 className="font-bold uppercase tracking-wider text-stone-500">Status & Label</h2>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="font-medium text-stone-700 dark:text-stone-300">Aktif di Katalog</span>
              <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="accent-amber-500 w-4 h-4" />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="font-medium text-stone-700 dark:text-stone-300">Produk Unggulan</span>
              <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} className="accent-amber-500 w-4 h-4" />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="font-medium text-stone-700 dark:text-stone-300">Best Seller</span>
              <input type="checkbox" checked={isBestSeller} onChange={(e) => setIsBestSeller(e.target.checked)} className="accent-amber-500 w-4 h-4" />
            </label>
          </div>
        </div>
      </div>
    </form>
  );
};
