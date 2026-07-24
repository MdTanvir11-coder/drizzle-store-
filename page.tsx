import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { categories, products } from "@/db/schema";
import Home from "@/components/Home";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [categoryRows, newArrivals, bestSellers, flashSale, featured] = await Promise.all([
    db.select().from(categories).orderBy(categories.name),
    db.select().from(products).where(eq(products.isNewArrival, true)).orderBy(desc(products.createdAt)).limit(10),
    db.select().from(products).where(eq(products.isBestSeller, true)).orderBy(desc(products.createdAt)).limit(10),
    db.select().from(products).where(eq(products.isFlashSale, true)).orderBy(desc(products.createdAt)).limit(10),
    db.select().from(products).where(eq(products.isFeatured, true)).orderBy(desc(products.createdAt)).limit(6),
  ]);

  return (
    <Home
      categories={categoryRows}
      newArrivals={newArrivals as never}
      bestSellers={bestSellers as never}
      flashSale={flashSale as never}
      featured={featured as never}
    />
  );
}
