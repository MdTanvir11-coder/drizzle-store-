"use client";

import Link from "next/link";
import Image from "next/image";
import { Heart, ShoppingBag, Star } from "lucide-react";
import { motion } from "framer-motion";
import type { Product } from "@/store";
import { useCartStore, useWishlistStore } from "@/store";
import { formatCurrency } from "@/lib/utils";

export default function ProductCard({
  product,
  badge,
}: {
  product: Product;
  badge?: string;
}) {
  const addItem = useCartStore((s) => s.addItem);
  const toggleWish = useWishlistStore((s) => s.toggle);
  const wished = useWishlistStore((s) => s.has(product.id));

  const price = parseFloat(product.price);
  const compareAt = product.compareAtPrice ? parseFloat(product.compareAtPrice) : null;
  const discount =
    compareAt && compareAt > price
      ? Math.round(((compareAt - price) / compareAt) * 100)
      : 0;

  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className="group relative flex flex-col overflow-hidden rounded-3xl border border-black/5 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.06)] transition-shadow hover:shadow-[0_24px_48px_-12px_rgba(16,24,40,0.18)]"
    >
      <Link href={`/product/${product.slug}`} className="relative block aspect-[4/5] overflow-hidden bg-stone-100">
        <Image
          src={product.images[0]}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 50vw, 280px"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
        />
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {badge && (
            <span className="rounded-full bg-stone-900 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-white">
              {badge}
            </span>
          )}
          {discount > 0 && (
            <span className="rounded-full bg-rose-600 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-white">
              -{discount}%
            </span>
          )}
        </div>
        <button
          onClick={(e) => {
            e.preventDefault();
            toggleWish(product.id);
          }}
          className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-white/90 backdrop-blur transition hover:scale-110"
        >
          <Heart
            size={15}
            className={wished ? "fill-rose-500 text-rose-500" : "text-stone-700"}
          />
        </button>
      </Link>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <Link href={`/product/${product.slug}`} className="line-clamp-1 text-sm font-medium text-stone-900">
          {product.name}
        </Link>
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-stone-900">
            {formatCurrency(price)}
          </span>
          {compareAt && compareAt > price && (
            <span className="text-xs text-stone-400 line-through">
              {formatCurrency(compareAt)}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1 text-xs text-stone-500">
          <Star size={12} className="fill-amber-400 text-amber-400" />
          {product.rating} <span>({product.reviewCount})</span>
        </div>
        <button
          onClick={() =>
            addItem({
              productId: product.id,
              name: product.name,
              slug: product.slug,
              price,
              image: product.images[0],
              stock: product.stock,
            })
          }
          className="mt-2 flex items-center justify-center gap-2 rounded-full bg-stone-900 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800"
        >
          <ShoppingBag size={14} /> Add to Cart
        </button>
      </div>
    </motion.div>
  );
}
