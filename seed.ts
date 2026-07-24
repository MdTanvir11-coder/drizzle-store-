import "dotenv/config";
import { db, pool } from "./index";
import { categories, products, reviews, coupons, users } from "./schema";
import { hashPassword } from "../lib/auth";

async function main() {
  console.log("Seeding database…");

  await db.delete(reviews);
  await db.delete(products);
  await db.delete(categories);
  await db.delete(coupons);
  await db.delete(users);

  const categoryData = [
    {
      name: "Fashion",
      slug: "fashion",
      image:
        "https://images.pexels.com/photos/16982868/pexels-photo-16982868.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=800&w=800",
      description: "Everyday essentials & statement pieces.",
    },
    {
      name: "Electronics",
      slug: "electronics",
      image:
        "https://images.pexels.com/photos/3394650/pexels-photo-3394650.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=800&w=800",
      description: "Premium audio, wearables & gadgets.",
    },
    {
      name: "Beauty",
      slug: "beauty",
      image:
        "https://images.pexels.com/photos/24602064/pexels-photo-24602064.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=800&w=800",
      description: "Skincare & cosmetics that glow.",
    },
    {
      name: "Fitness",
      slug: "fitness",
      image:
        "https://images.pexels.com/photos/38652616/pexels-photo-38652616.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=800&w=800",
      description: "Performance gear for every workout.",
    },
    {
      name: "Home Decor",
      slug: "home-decor",
      image:
        "https://images.pexels.com/photos/17264328/pexels-photo-17264328.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=800&w=800",
      description: "Elevate your living space.",
    },
    {
      name: "Accessories",
      slug: "accessories",
      image:
        "https://images.pexels.com/photos/32677231/pexels-photo-32677231.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=800&w=800",
      description: "Finishing touches that matter.",
    },
  ];

  const insertedCategories = await db
    .insert(categories)
    .values(categoryData)
    .returning();

  const cat = (slug: string) =>
    insertedCategories.find((c) => c.slug === slug)!.id;

  const productData = [
    {
      name: "Essential Oversized Hoodie",
      slug: "essential-oversized-hoodie",
      description:
        "A relaxed, oversized hoodie crafted from heavyweight brushed cotton fleece. Featuring a soft-touch interior, ribbed cuffs and an embroidered wordmark, this piece is designed for everyday layering with an elevated silhouette.",
      brand: "Luxora Essentials",
      price: "59.99",
      compareAtPrice: null,
      images: [
        "https://images.pexels.com/photos/16982868/pexels-photo-16982868.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1000&w=800",
      ],
      categoryId: cat("fashion"),
      stock: 80,
      rating: "4.6",
      reviewCount: 120,
      tags: ["hoodie", "streetwear", "unisex"],
      isFeatured: true,
      isNewArrival: true,
      isBestSeller: false,
      isFlashSale: false,
    },
    {
      name: "Classic Heritage Hoodie",
      slug: "classic-heritage-hoodie",
      description:
        "Our best-selling hoodie, reimagined. Premium quality fleece meets a timeless fit perfect for everyday wear, layering, or lounging in complete comfort.",
      brand: "Luxora Essentials",
      price: "59.99",
      compareAtPrice: null,
      images: [
        "https://images.pexels.com/photos/16982863/pexels-photo-16982863.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1000&w=800",
      ],
      categoryId: cat("fashion"),
      stock: 64,
      rating: "4.7",
      reviewCount: 120,
      tags: ["hoodie", "bestseller"],
      isFeatured: false,
      isNewArrival: false,
      isBestSeller: true,
      isFlashSale: false,
    },
    {
      name: "Air Max 270 Sneakers",
      slug: "air-max-270-sneakers",
      description:
        "Lightweight comfort with maximum style. Featuring a visible cushioning unit, breathable mesh upper and a durable rubber outsole for all-day wear.",
      brand: "AeroStep",
      price: "103.99",
      compareAtPrice: "129.99",
      images: [
        "https://images.pexels.com/photos/24702077/pexels-photo-24702077.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=1000&w=800",
      ],
      categoryId: cat("fashion"),
      stock: 45,
      rating: "4.5",
      reviewCount: 85,
      tags: ["sneakers", "running"],
      isFeatured: true,
      isNewArrival: true,
      isBestSeller: true,
      isFlashSale: false,
    },
    {
      name: "Aurora Wireless Headphones",
      slug: "aurora-wireless-headphones",
      description:
        "Immersive sound with active noise cancellation, 40-hour battery life and plush memory-foam ear cushions for all-day listening comfort.",
      brand: "Sonique",
      price: "129.99",
      compareAtPrice: null,
      images: [
        "https://images.pexels.com/photos/3394650/pexels-photo-3394650.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=1000&w=800",
      ],
      categoryId: cat("electronics"),
      stock: 90,
      rating: "4.6",
      reviewCount: 60,
      tags: ["audio", "wireless"],
      isFeatured: true,
      isNewArrival: true,
      isBestSeller: false,
      isFlashSale: false,
    },
    {
      name: "Sonique WH-1000XM5",
      slug: "sonique-wh-1000xm5",
      description:
        "Industry-leading noise cancellation headphones with studio-quality sound, crystal clear calls and an ultra-comfortable fit for long sessions.",
      brand: "Sonique",
      price: "349.99",
      compareAtPrice: null,
      images: [
        "https://images.pexels.com/photos/3394653/pexels-photo-3394653.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=1000&w=800",
      ],
      categoryId: cat("electronics"),
      stock: 30,
      rating: "4.8",
      reviewCount: 70,
      tags: ["audio", "premium"],
      isFeatured: false,
      isNewArrival: false,
      isBestSeller: true,
      isFlashSale: false,
    },
    {
      name: "Smart Watch Series 9",
      slug: "smart-watch-series-9",
      description:
        "Track your health, fitness and notifications with a stunning always-on retina display, ECG sensor and up to 18 hours of battery life.",
      brand: "Chronos",
      price: "199.99",
      compareAtPrice: "229.99",
      images: [
        "https://images.pexels.com/photos/12564670/pexels-photo-12564670.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=1000&w=800",
      ],
      categoryId: cat("electronics"),
      stock: 40,
      rating: "4.4",
      reviewCount: 95,
      tags: ["watch", "wearable"],
      isFeatured: true,
      isNewArrival: true,
      isBestSeller: false,
      isFlashSale: true,
    },
    {
      name: "Sport Edition Smartwatch",
      slug: "sport-edition-smartwatch",
      description:
        "Built for athletes. Rugged design, GPS tracking, heart-rate monitoring and 5ATM water resistance for every adventure.",
      brand: "Chronos",
      price: "179.99",
      compareAtPrice: "219.99",
      images: [
        "https://images.pexels.com/photos/31541678/pexels-photo-31541678.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=1000&w=800",
      ],
      categoryId: cat("electronics"),
      stock: 55,
      rating: "4.3",
      reviewCount: 38,
      tags: ["watch", "sport"],
      isFeatured: false,
      isNewArrival: false,
      isBestSeller: false,
      isFlashSale: true,
    },
    {
      name: "Stainless Steel Vacuum Bottle",
      slug: "stainless-steel-vacuum-bottle",
      description:
        "Double-walled vacuum insulation keeps drinks cold for 24 hours or hot for 12. Leak-proof lid and a durable powder-coated finish.",
      brand: "Luxora Home",
      price: "24.99",
      compareAtPrice: null,
      images: [
        "https://images.pexels.com/photos/4519473/pexels-photo-4519473.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=1000&w=800",
      ],
      categoryId: cat("accessories"),
      stock: 120,
      rating: "4.6",
      reviewCount: 40,
      tags: ["bottle", "eco"],
      isFeatured: false,
      isNewArrival: true,
      isBestSeller: false,
      isFlashSale: false,
    },
    {
      name: "Aviator Sunglasses",
      slug: "aviator-sunglasses",
      description:
        "Timeless aviator silhouette with polarized UV400 lenses and a lightweight tortoiseshell frame for everyday sun protection in style.",
      brand: "Luxora Eyewear",
      price: "89.99",
      compareAtPrice: "129.99",
      images: [
        "https://images.pexels.com/photos/32677231/pexels-photo-32677231.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=1000&w=800",
      ],
      categoryId: cat("accessories"),
      stock: 65,
      rating: "4.4",
      reviewCount: 25,
      tags: ["sunglasses", "summer"],
      isFeatured: false,
      isNewArrival: true,
      isBestSeller: false,
      isFlashSale: true,
    },
    {
      name: "Radiant Glow Serum",
      slug: "radiant-glow-serum",
      description:
        "A lightweight vitamin C serum that brightens, hydrates and evens skin tone. Dermatologist tested and suitable for all skin types.",
      brand: "Lumière",
      price: "34.99",
      compareAtPrice: null,
      images: [
        "https://images.pexels.com/photos/24602064/pexels-photo-24602064.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=1000&w=800",
      ],
      categoryId: cat("beauty"),
      stock: 70,
      rating: "4.7",
      reviewCount: 54,
      tags: ["skincare", "serum"],
      isFeatured: true,
      isNewArrival: false,
      isBestSeller: false,
      isFlashSale: false,
    },
    {
      name: "Velvet Matte Lipstick Set",
      slug: "velvet-matte-lipstick-set",
      description:
        "A curated set of five long-lasting matte lipsticks in versatile everyday shades, enriched with vitamin E for a comfortable finish.",
      brand: "Lumière",
      price: "22.99",
      compareAtPrice: null,
      images: [
        "https://images.pexels.com/photos/25533534/pexels-photo-25533534.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=1000&w=800",
      ],
      categoryId: cat("beauty"),
      stock: 85,
      rating: "4.5",
      reviewCount: 30,
      tags: ["makeup", "lipstick"],
      isFeatured: false,
      isNewArrival: true,
      isBestSeller: false,
      isFlashSale: false,
    },
    {
      name: "Performance Training Leggings",
      slug: "performance-training-leggings",
      description:
        "Second-skin compression fit with four-way stretch fabric, moisture-wicking technology and a hidden waistband pocket for essentials.",
      brand: "Momentum",
      price: "44.99",
      compareAtPrice: null,
      images: [
        "https://images.pexels.com/photos/38652616/pexels-photo-38652616.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=1000&w=800",
      ],
      categoryId: cat("fitness"),
      stock: 75,
      rating: "4.6",
      reviewCount: 44,
      tags: ["leggings", "gym"],
      isFeatured: false,
      isNewArrival: false,
      isBestSeller: true,
      isFlashSale: false,
    },
    {
      name: "Modern Accent Armchair",
      slug: "modern-accent-armchair",
      description:
        "A sculptural armchair with a solid wood frame, boucle upholstery and plush cushioning — the perfect centerpiece for any living room.",
      brand: "Luxora Home",
      price: "249.99",
      compareAtPrice: null,
      images: [
        "https://images.pexels.com/photos/17264328/pexels-photo-17264328.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=1000&w=800",
      ],
      categoryId: cat("home-decor"),
      stock: 20,
      rating: "4.8",
      reviewCount: 18,
      tags: ["furniture", "living room"],
      isFeatured: true,
      isNewArrival: false,
      isBestSeller: false,
      isFlashSale: false,
    },
    {
      name: "Aroma Diffuser & Candle Set",
      slug: "aroma-diffuser-candle-set",
      description:
        "Transform your space with an ultrasonic essential oil diffuser paired with three hand-poured soy candles for a calm, elevated ambiance.",
      brand: "Luxora Home",
      price: "39.99",
      compareAtPrice: null,
      images: [
        "https://images.pexels.com/photos/32631105/pexels-photo-32631105.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=1000&w=800",
      ],
      categoryId: cat("home-decor"),
      stock: 60,
      rating: "4.5",
      reviewCount: 22,
      tags: ["home", "wellness"],
      isFeatured: false,
      isNewArrival: true,
      isBestSeller: false,
      isFlashSale: false,
    },
  ];

  const insertedProducts = await db
    .insert(products)
    .values(productData)
    .returning();

  const sampleReviews = insertedProducts.slice(0, 8).flatMap((p, idx) => [
    {
      productId: p.id,
      userName: ["Amelia R.", "James K.", "Sofia M.", "Daniel P."][idx % 4],
      rating: 5,
      comment:
        "Exceeded expectations — the quality feels genuinely premium and shipping was fast.",
    },
    {
      productId: p.id,
      userName: ["Noah T.", "Grace L.", "Liam S.", "Olivia W."][idx % 4],
      rating: 4,
      comment: "Really happy with this purchase, exactly as described and looks great.",
    },
  ]);

  await db.insert(reviews).values(sampleReviews);

  await db.insert(coupons).values([
    { code: "LUXORA10", discountPercent: 10, active: true },
    { code: "WELCOME20", discountPercent: 20, active: true },
  ]);

  await db.insert(users).values({
    name: "Luxora Admin",
    email: "admin@luxora.com",
    passwordHash: await hashPassword("admin1234"),
    role: "admin",
  });

  console.log(
    `Seeded ${insertedCategories.length} categories, ${insertedProducts.length} products, coupons & admin user.`
  );
  console.log("Admin login -> admin@luxora.com / admin1234");
  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
