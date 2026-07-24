import { NextRequest, NextResponse } from "next/server";
import { and, asc, desc, eq, gte, ilike, lte, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  categories,
  coupons,
  newsletter,
  orders,
  products,
  reviews,
  users,
  wishlist,
} from "@/db/schema";
import { getSessionUser } from "@/lib/auth";

async function requireUser() {
  const user = await getSessionUser();
  if (!user) return null;
  return user;
}

async function requireAdmin() {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") return null;
  return user;
}

function bad(msg: string, status = 400) {
  return NextResponse.json({ error: msg }, { status });
}

export async function GET(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  const { path } = await ctx.params;
  const [resource, id] = path;
  const sp = req.nextUrl.searchParams;

  if (resource === "products") {
    if (id) {
      const rows = await db
        .select({ product: products, categoryName: categories.name })
        .from(products)
        .leftJoin(categories, eq(products.categoryId, categories.id))
        .where(eq(products.slug, id));
      const row = rows[0];
      if (!row) return bad("Product not found", 404);
      const relatedRows = await db
        .select()
        .from(products)
        .where(eq(products.categoryId, row.product.categoryId ?? 0))
        .limit(5);
      const productReviews = await db
        .select()
        .from(reviews)
        .where(eq(reviews.productId, row.product.id))
        .orderBy(desc(reviews.createdAt));
      return NextResponse.json({
        product: { ...row.product, categoryName: row.categoryName },
        related: relatedRows.filter((r) => r.id !== row.product.id).slice(0, 4),
        reviews: productReviews,
      });
    }

    const conditions = [];
    const q = sp.get("q");
    const category = sp.get("category");
    const filter = sp.get("filter");
    const minPrice = sp.get("minPrice");
    const maxPrice = sp.get("maxPrice");

    if (q) conditions.push(ilike(products.name, `%${q}%`));
    if (category) {
      const catRows = await db.select().from(categories).where(eq(categories.slug, category));
      if (catRows[0]) conditions.push(eq(products.categoryId, catRows[0].id));
    }
    if (filter === "new") conditions.push(eq(products.isNewArrival, true));
    if (filter === "bestseller") conditions.push(eq(products.isBestSeller, true));
    if (filter === "flash") conditions.push(eq(products.isFlashSale, true));
    if (filter === "featured") conditions.push(eq(products.isFeatured, true));
    if (minPrice) conditions.push(gte(products.price, minPrice));
    if (maxPrice) conditions.push(lte(products.price, maxPrice));

    const sort = sp.get("sort");
    let orderBy = desc(products.createdAt);
    if (sort === "price-asc") orderBy = asc(products.price) as never;
    if (sort === "price-desc") orderBy = desc(products.price) as never;
    if (sort === "rating") orderBy = desc(products.rating) as never;
    if (sort === "name") orderBy = asc(products.name) as never;

    const page = Math.max(1, parseInt(sp.get("page") || "1", 10));
    const limit = Math.min(48, parseInt(sp.get("limit") || "12", 10));
    const offset = (page - 1) * limit;

    const where = conditions.length ? and(...conditions) : undefined;

    const rows = where
      ? await db.select().from(products).where(where).orderBy(orderBy).limit(limit).offset(offset)
      : await db.select().from(products).orderBy(orderBy).limit(limit).offset(offset);

    const totalRes = where
      ? await db.select({ count: sql<number>`count(*)` }).from(products).where(where)
      : await db.select({ count: sql<number>`count(*)` }).from(products);

    return NextResponse.json({
      items: rows,
      total: Number(totalRes[0]?.count ?? 0),
      page,
      limit,
    });
  }

  if (resource === "categories") {
    const rows = await db.select().from(categories).orderBy(asc(categories.name));
    return NextResponse.json({ items: rows });
  }

  if (resource === "orders") {
    const user = await requireUser();
    if (!user) return bad("Unauthorized", 401);
    if (user.role === "admin" && sp.get("all") === "1") {
      const rows = await db.select().from(orders).orderBy(desc(orders.createdAt));
      return NextResponse.json({ items: rows });
    }
    const rows = await db
      .select()
      .from(orders)
      .where(eq(orders.userId, user.id))
      .orderBy(desc(orders.createdAt));
    return NextResponse.json({ items: rows });
  }

  if (resource === "wishlist") {
    const user = await requireUser();
    if (!user) return bad("Unauthorized", 401);
    const rows = await db
      .select({ product: products })
      .from(wishlist)
      .innerJoin(products, eq(wishlist.productId, products.id))
      .where(eq(wishlist.userId, user.id));
    return NextResponse.json({ items: rows.map((r) => r.product) });
  }

  if (resource === "reviews") {
    const productId = sp.get("productId");
    if (!productId) return bad("productId required");
    const rows = await db
      .select()
      .from(reviews)
      .where(eq(reviews.productId, Number(productId)))
      .orderBy(desc(reviews.createdAt));
    return NextResponse.json({ items: rows });
  }

  if (resource === "coupons") {
    const admin = await requireAdmin();
    if (!admin) return bad("Unauthorized", 401);
    const rows = await db.select().from(coupons).orderBy(desc(coupons.createdAt));
    return NextResponse.json({ items: rows });
  }

  if (resource === "users") {
    const admin = await requireAdmin();
    if (!admin) return bad("Unauthorized", 401);
    const rows = await db
      .select({ id: users.id, name: users.name, email: users.email, role: users.role, createdAt: users.createdAt })
      .from(users)
      .orderBy(desc(users.createdAt));
    return NextResponse.json({ items: rows });
  }

  if (resource === "stats") {
    const admin = await requireAdmin();
    if (!admin) return bad("Unauthorized", 401);
    const [productCount] = await db.select({ count: sql<number>`count(*)` }).from(products);
    const [orderCount] = await db.select({ count: sql<number>`count(*)` }).from(orders);
    const [userCount] = await db.select({ count: sql<number>`count(*)` }).from(users);
    const [revenue] = await db.select({ sum: sql<string>`coalesce(sum(total),0)` }).from(orders);
    const recentOrders = await db.select().from(orders).orderBy(desc(orders.createdAt)).limit(6);
    return NextResponse.json({
      products: Number(productCount?.count ?? 0),
      orders: Number(orderCount?.count ?? 0),
      users: Number(userCount?.count ?? 0),
      revenue: Number(revenue?.sum ?? 0),
      recentOrders,
    });
  }

  return bad("Unknown resource", 404);
}

export async function POST(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  const { path } = await ctx.params;
  const [resource] = path;
  const body = await req.json().catch(() => ({}));

  if (resource === "products") {
    const admin = await requireAdmin();
    if (!admin) return bad("Unauthorized", 401);
    const [created] = await db.insert(products).values(body).returning();
    return NextResponse.json({ product: created });
  }

  if (resource === "categories") {
    const admin = await requireAdmin();
    if (!admin) return bad("Unauthorized", 401);
    const [created] = await db.insert(categories).values(body).returning();
    return NextResponse.json({ category: created });
  }

  if (resource === "orders") {
    const user = await getSessionUser();
    const { items, shippingAddress, paymentMethod, couponCode } = body;
    if (!items?.length || !shippingAddress) return bad("Missing order details");

    let discountPercent = 0;
    if (couponCode) {
      const rows = await db.select().from(coupons).where(eq(coupons.code, couponCode));
      if (rows[0]?.active) discountPercent = rows[0].discountPercent;
    }
    const subtotal = items.reduce(
      (sum: number, it: { price: number; qty: number }) => sum + it.price * it.qty,
      0
    );
    const discount = (subtotal * discountPercent) / 100;
    const shipping = subtotal > 50 ? 0 : 6.99;
    const total = Math.max(0, subtotal - discount + shipping);

    const [created] = await db
      .insert(orders)
      .values({
        userId: user?.id ?? null,
        status: paymentMethod === "cod" ? "pending" : "processing",
        paymentMethod: paymentMethod ?? "cod",
        items,
        subtotal: subtotal.toFixed(2),
        discount: discount.toFixed(2),
        shipping: shipping.toFixed(2),
        total: total.toFixed(2),
        couponCode: couponCode || null,
        shippingAddress,
      })
      .returning();
    return NextResponse.json({ order: created });
  }

  if (resource === "wishlist") {
    const user = await requireUser();
    if (!user) return bad("Unauthorized", 401);
    const { productId } = body;
    const existing = await db
      .select()
      .from(wishlist)
      .where(and(eq(wishlist.userId, user.id), eq(wishlist.productId, productId)));
    if (existing.length) {
      await db.delete(wishlist).where(eq(wishlist.id, existing[0].id));
      return NextResponse.json({ wished: false });
    }
    await db.insert(wishlist).values({ userId: user.id, productId });
    return NextResponse.json({ wished: true });
  }

  if (resource === "reviews") {
    const { productId, rating, comment, userName } = body;
    if (!productId || !rating || !comment) return bad("Missing review fields");
    const user = await getSessionUser();
    const [created] = await db
      .insert(reviews)
      .values({
        productId,
        rating,
        comment,
        userName: userName || user?.name || "Anonymous",
        userId: user?.id ?? null,
      })
      .returning();
    const countRows = await db
      .select({ count: sql<number>`count(*)`, avg: sql<string>`avg(rating)` })
      .from(reviews)
      .where(eq(reviews.productId, productId));
    await db
      .update(products)
      .set({
        reviewCount: Number(countRows[0]?.count ?? 0),
        rating: Number(countRows[0]?.avg ?? rating).toFixed(2),
      })
      .where(eq(products.id, productId));
    return NextResponse.json({ review: created });
  }

  if (resource === "coupons") {
    if (body.action === "validate") {
      const rows = await db.select().from(coupons).where(eq(coupons.code, body.code));
      if (!rows[0] || !rows[0].active) return bad("Invalid or expired coupon", 404);
      return NextResponse.json({ coupon: rows[0] });
    }
    const admin = await requireAdmin();
    if (!admin) return bad("Unauthorized", 401);
    const [created] = await db.insert(coupons).values(body).returning();
    return NextResponse.json({ coupon: created });
  }

  if (resource === "newsletter") {
    const { email } = body;
    if (!email) return bad("Email required");
    await db.insert(newsletter).values({ email }).onConflictDoNothing();
    return NextResponse.json({ ok: true });
  }

  return bad("Unknown resource", 404);
}

export async function PATCH(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  const { path } = await ctx.params;
  const [resource, id] = path;
  const body = await req.json().catch(() => ({}));

  if (resource === "products" && id) {
    const admin = await requireAdmin();
    if (!admin) return bad("Unauthorized", 401);
    const [updated] = await db.update(products).set(body).where(eq(products.id, Number(id))).returning();
    return NextResponse.json({ product: updated });
  }

  if (resource === "categories" && id) {
    const admin = await requireAdmin();
    if (!admin) return bad("Unauthorized", 401);
    const [updated] = await db.update(categories).set(body).where(eq(categories.id, Number(id))).returning();
    return NextResponse.json({ category: updated });
  }

  if (resource === "orders" && id) {
    const admin = await requireAdmin();
    if (!admin) return bad("Unauthorized", 401);
    const [updated] = await db.update(orders).set(body).where(eq(orders.id, Number(id))).returning();
    return NextResponse.json({ order: updated });
  }

  return bad("Unknown resource", 404);
}

export async function DELETE(_req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  const { path } = await ctx.params;
  const [resource, id] = path;

  if (!id) return bad("id required");

  if (resource === "products") {
    const admin = await requireAdmin();
    if (!admin) return bad("Unauthorized", 401);
    await db.delete(products).where(eq(products.id, Number(id)));
    return NextResponse.json({ ok: true });
  }

  if (resource === "categories") {
    const admin = await requireAdmin();
    if (!admin) return bad("Unauthorized", 401);
    await db.delete(categories).where(eq(categories.id, Number(id)));
    return NextResponse.json({ ok: true });
  }

  if (resource === "coupons") {
    const admin = await requireAdmin();
    if (!admin) return bad("Unauthorized", 401);
    await db.delete(coupons).where(eq(coupons.id, Number(id)));
    return NextResponse.json({ ok: true });
  }

  if (resource === "wishlist") {
    const user = await requireUser();
    if (!user) return bad("Unauthorized", 401);
    await db
      .delete(wishlist)
      .where(and(eq(wishlist.userId, user.id), eq(wishlist.productId, Number(id))));
    return NextResponse.json({ ok: true });
  }

  return bad("Unknown resource", 404);
}
