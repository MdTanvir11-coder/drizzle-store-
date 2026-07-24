"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import {
  Truck,
  ShieldCheck,
  RefreshCw,
  Headset,
  ArrowRight,
  Star,
  Sparkles,
} from "lucide-react";
import ProductCard from "@/components/ProductCard";
import type { Product, Category } from "@/store";
import { formatCurrency } from "@/lib/utils";

const HERO_IMAGE =
  "https://images.pexels.com/photos/7013616/pexels-photo-7013616.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1400&w=1100";

/* ---------------------------------- Reveal ---------------------------------- */
function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------ Particle Field ------------------------------ */
function ParticleField({ density = 60 }: { density?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let w = (canvas.width = canvas.offsetWidth);
    let h = (canvas.height = canvas.offsetHeight);

    const particles = Array.from({ length: density }).map(() => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.8 + 0.4,
      vy: Math.random() * 0.25 + 0.05,
      vx: (Math.random() - 0.5) * 0.15,
      o: Math.random() * 0.5 + 0.2,
    }));

    const onResize = () => {
      w = canvas.width = canvas.offsetWidth;
      h = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener("resize", onResize);

    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of particles) {
        p.y -= p.vy;
        p.x += p.vx;
        if (p.y < -10) p.y = h + 10;
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${p.o})`;
        ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, [density]);

  return <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />;
}

/* ------------------------------ Cinematic Intro ------------------------------ */
function CinematicIntro() {
  const [phase, setPhase] = useState<"loading" | "reveal" | "done">("loading");

  useEffect(() => {
    let mounted = true;
    (async () => {
      const gsap = (await import("gsap")).default;
      if (!mounted) return;
      const tl = gsap.timeline({
        onComplete: () => {
          setPhase("reveal");
          setTimeout(() => setPhase("done"), 1100);
        },
      });
      tl.fromTo(
        ".intro-logo-char",
        { y: 60, opacity: 0, filter: "blur(12px)" },
        { y: 0, opacity: 1, filter: "blur(0px)", duration: 0.9, stagger: 0.05, ease: "power4.out" }
      )
        .fromTo(
          ".intro-ray",
          { scaleY: 0, opacity: 0 },
          { scaleY: 1, opacity: 0.6, duration: 1.1, stagger: 0.08, ease: "power2.out" },
          "-=0.5"
        )
        .to(".intro-logo-wrap", { scale: 1.08, duration: 1.6, ease: "power1.inOut" }, "-=0.6")
        .to(".intro-tagline", { opacity: 1, y: 0, duration: 0.6 }, "-=1.2")
        .to(".intro-bar-fill", { scaleX: 1, duration: 1.8, ease: "power2.inOut" }, "-=1.6")
        .to({}, { duration: 0.4 });
    })();
    return () => {
      mounted = false;
    };
  }, []);

  if (phase === "done") return null;

  return (
    <AnimatePresence>
      <motion.div
        exit={{ clipPath: "circle(0% at 50% 50%)" }}
        transition={{ duration: 1.1, ease: [0.83, 0, 0.17, 1] }}
        style={{ clipPath: "circle(150% at 50% 50%)" }}
        className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#050705]"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(16,80,53,0.45),transparent_60%)]" />
        <ParticleField density={80} />
        <div className="absolute inset-0 flex justify-center gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="intro-ray h-full w-[2px] origin-top bg-gradient-to-b from-emerald-300/70 via-white/10 to-transparent"
              style={{ transform: `rotate(${(i - 2.5) * 6}deg)` }}
            />
          ))}
        </div>
        <div className="intro-logo-wrap relative flex flex-col items-center">
          <div className="flex overflow-hidden text-5xl font-black tracking-[0.35em] text-white sm:text-7xl">
            {"LUXORA".split("").map((ch, i) => (
              <span key={i} className="intro-logo-char inline-block">
                {ch}
              </span>
            ))}
          </div>
          <p className="intro-tagline mt-4 translate-y-3 text-xs uppercase tracking-[0.5em] text-emerald-300 opacity-0">
            Elevate your everyday
          </p>
        </div>
        <div className="absolute bottom-16 h-[2px] w-48 overflow-hidden rounded-full bg-white/10">
          <div className="intro-bar-fill h-full w-full origin-left scale-x-0 bg-emerald-400" />
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

/* --------------------------------- Hero --------------------------------- */
function Hero({ products }: { products: Product[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);
  const [mouse, setMouse] = useState({ x: 0, y: 0 });

  const cards = [
    { label: products[0]?.name ?? "Smart Watch", price: products[0]?.price, pos: "left-2 top-24 sm:left-8" },
    { label: products[1]?.name ?? "Headphones", price: products[1]?.price, pos: "right-2 top-16 sm:right-8" },
    { label: products[2]?.name ?? "Sneakers", price: products[2]?.price, pos: "left-2 bottom-32 sm:left-10" },
    { label: products[3]?.name ?? "Bottle", price: products[3]?.price, pos: "right-2 bottom-20 sm:right-10" },
  ];

  return (
    <section
      ref={ref}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setMouse({ x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 });
      }}
      className="relative flex min-h-[92vh] items-center overflow-hidden bg-[#f3efe8] pt-10"
    >
      {/* ambient background layers - independent motion */}
      <motion.div
        animate={{ opacity: [0.5, 0.9, 0.5], scale: [1, 1.15, 1] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -left-32 -top-32 h-[32rem] w-[32rem] rounded-full bg-emerald-200/40 blur-3xl"
      />
      <motion.div
        animate={{ opacity: [0.4, 0.8, 0.4], scale: [1.1, 1, 1.1] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -right-24 bottom-0 h-[28rem] w-[28rem] rounded-full bg-amber-100/60 blur-3xl"
      />
      <ParticleField density={35} />
      <div className="pointer-events-none absolute inset-0 opacity-40 mix-blend-soft-light">
        <div className="intro-ray absolute left-1/3 h-full w-24 rotate-6 bg-gradient-to-b from-white/50 to-transparent" />
        <div className="intro-ray absolute left-2/3 h-full w-16 -rotate-6 bg-gradient-to-b from-white/40 to-transparent" />
      </div>

      <div className="relative mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-6 lg:grid-cols-2 lg:px-10">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.9, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-800">
            <Sparkles size={14} /> New Collection
          </span>
          <h1 className="mt-5 text-[clamp(2.4rem,6vw,4.2rem)] font-black leading-[1.02] tracking-tight text-stone-900">
            Elevate Your <br /> Everyday Style
          </h1>
          <p className="mt-5 max-w-md text-base text-stone-600">
            Discover premium quality products that blend style, comfort &amp;
            performance — curated for a life well lived.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href="/shop"
              className="group inline-flex items-center gap-2 rounded-full bg-stone-900 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
            >
              Shop Now
              <ArrowRight size={16} className="transition group-hover:translate-x-1" />
            </Link>
            <Link
              href="/shop?filter=featured"
              className="rounded-full border border-stone-300 px-7 py-3.5 text-sm font-semibold text-stone-800 transition hover:border-stone-900"
            >
              Explore Collection
            </Link>
          </div>
        </motion.div>

        <motion.div
          style={{ y, scale }}
          className="relative mx-auto aspect-[4/5] w-full max-w-md"
        >
          <motion.div
            animate={{ x: mouse.x * -14, y: mouse.y * -14 }}
            transition={{ type: "spring", stiffness: 60, damping: 15 }}
            className="absolute inset-0 rounded-[3rem] bg-[conic-gradient(from_180deg,#d7e9dd,#f3efe8,#e9dcc4,#d7e9dd)] opacity-70 blur-2xl"
          />
          <motion.div
            animate={{ x: mouse.x * 10, y: mouse.y * 10 }}
            transition={{ type: "spring", stiffness: 80, damping: 18 }}
            className="relative h-full w-full overflow-hidden rounded-[3rem] shadow-[0_40px_80px_-20px_rgba(16,24,40,0.35)] ring-1 ring-white/40"
          >
            <Image
              src={HERO_IMAGE}
              alt="Luxora hero model"
              fill
              priority
              sizes="(max-width: 1024px) 90vw, 480px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-white/10" />
          </motion.div>

          {cards.map((c, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30, scale: 0.85 }}
              animate={{ opacity: 1, y: [0, -10, 0], scale: 1 }}
              transition={{
                opacity: { duration: 0.6, delay: 0.8 + i * 0.15 },
                scale: { duration: 0.6, delay: 0.8 + i * 0.15 },
                y: { duration: 3.4 + i * 0.4, repeat: Infinity, ease: "easeInOut", delay: i * 0.3 },
              }}
              className={`absolute ${c.pos} z-10 w-32 rounded-2xl border border-white/60 bg-white/85 p-3 shadow-[0_20px_40px_-12px_rgba(16,24,40,0.25)] backdrop-blur-md sm:w-36`}
            >
              <p className="line-clamp-1 text-[11px] font-medium text-stone-800">{c.label}</p>
              {c.price && (
                <p className="text-xs font-bold text-emerald-800">{formatCurrency(c.price)}</p>
              )}
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

/* ------------------------------- Feature Bar ------------------------------- */
function FeatureBar() {
  const items = [
    { icon: Truck, title: "Free Shipping", desc: "On orders over $50" },
    { icon: ShieldCheck, title: "Secure Payments", desc: "100% secure checkout" },
    { icon: RefreshCw, title: "Easy Returns", desc: "30-day return policy" },
    { icon: Headset, title: "24/7 Support", desc: "Always here to help" },
  ];
  return (
    <div className="border-y border-black/5 bg-white">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-6 py-10 lg:grid-cols-4 lg:px-10">
        {items.map((it, i) => (
          <Reveal key={it.title} delay={i * 0.05} className="flex items-center gap-3">
            <it.icon className="text-emerald-800" size={26} />
            <div>
              <p className="text-sm font-semibold text-stone-900">{it.title}</p>
              <p className="text-xs text-stone-500">{it.desc}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------- Sections -------------------------------- */
function SectionHeader({ title, href }: { title: string; href: string }) {
  return (
    <div className="mb-6 flex items-center justify-between">
      <h2 className="text-2xl font-bold text-stone-900 sm:text-3xl">{title}</h2>
      <Link href={href} className="flex items-center gap-1 text-sm font-semibold text-emerald-800 hover:underline">
        View All <ArrowRight size={14} />
      </Link>
    </div>
  );
}

function CategoryGrid({ categories }: { categories: Category[] }) {
  return (
    <section className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
      <Reveal>
        <SectionHeader title="Shop by Categories" href="/shop" />
      </Reveal>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {categories.map((c, i) => (
          <Reveal key={c.id} delay={i * 0.06}>
            <Link
              href={`/shop?category=${c.slug}`}
              className="group block overflow-hidden rounded-2xl bg-stone-100"
            >
              <div className="relative aspect-square overflow-hidden">
                <Image
                  src={c.image}
                  alt={c.name}
                  fill
                  sizes="200px"
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                />
              </div>
              <div className="p-3">
                <p className="text-sm font-semibold text-stone-900">{c.name}</p>
                <p className="text-xs text-emerald-800">Shop Now →</p>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function ProductRow({ title, href, products }: { title: string; href: string; products: Product[] }) {
  if (!products.length) return null;
  return (
    <section className="mx-auto max-w-7xl px-6 py-10 lg:px-10">
      <Reveal>
        <SectionHeader title={title} href={href} />
      </Reveal>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {products.map((p, i) => (
          <Reveal key={p.id} delay={i * 0.06}>
            <ProductCard product={p} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function FlashSale({ products }: { products: Product[] }) {
  const [time, setTime] = useState({ h: 2, m: 15, s: 45 });
  useEffect(() => {
    const id = setInterval(() => {
      setTime((t) => {
        let { h, m, s } = t;
        s -= 1;
        if (s < 0) { s = 59; m -= 1; }
        if (m < 0) { m = 59; h -= 1; }
        if (h < 0) { h = 2; m = 15; s = 45; }
        return { h, m, s };
      });
    }, 1000);
    return () => clearInterval(id);
  }, []);
  if (!products.length) return null;
  return (
    <section className="mx-auto max-w-7xl px-6 py-10 lg:px-10">
      <Reveal className="flex flex-col overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-900 via-emerald-800 to-stone-900 p-8 text-white sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-300">Limited Time Offer</p>
          <h3 className="mt-2 text-3xl font-black">Flash Sale — Up To 30% Off</h3>
          <div className="mt-4 flex gap-3">
            {[["Hrs", time.h], ["Min", time.m], ["Sec", time.s]].map(([label, val]) => (
              <div key={label as string} className="rounded-xl bg-white/10 px-4 py-2 text-center backdrop-blur">
                <p className="text-xl font-bold">{String(val).padStart(2, "0")}</p>
                <p className="text-[10px] uppercase text-emerald-200">{label}</p>
              </div>
            ))}
          </div>
        </div>
        <Link href="/shop?filter=flash" className="mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-emerald-900 sm:mt-0">
          Shop The Sale <ArrowRight size={16} />
        </Link>
      </Reveal>
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {products.map((p, i) => (
          <Reveal key={p.id} delay={i * 0.05}>
            <ProductCard product={p} badge="Flash Sale" />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Collections() {
  return (
    <section className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-6 py-10 sm:grid-cols-2 lg:px-10">
      <Reveal className="relative overflow-hidden rounded-3xl bg-stone-900 p-10 text-white">
        <p className="text-xs uppercase tracking-widest text-emerald-300">New Collection</p>
        <h3 className="mt-3 text-3xl font-black">Spring / Summer 2026</h3>
        <p className="mt-3 max-w-xs text-sm text-stone-300">Discover the latest trends and fresh styles for the season.</p>
        <Link href="/shop" className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-stone-900">
          Shop Collection <ArrowRight size={16} />
        </Link>
      </Reveal>
      <Reveal delay={0.1} className="relative overflow-hidden rounded-3xl bg-amber-100 p-10">
        <p className="text-xs uppercase tracking-widest text-amber-700">Members Exclusive</p>
        <h3 className="mt-3 text-3xl font-black text-stone-900">Premium Quality Guaranteed</h3>
        <p className="mt-3 max-w-xs text-sm text-stone-700">Crafted with the finest materials for lasting comfort.</p>
        <Link href="/shop" className="mt-6 inline-flex items-center gap-2 rounded-full bg-stone-900 px-6 py-3 text-sm font-semibold text-white">
          Discover More <ArrowRight size={16} />
        </Link>
      </Reveal>
    </section>
  );
}

function Brands() {
  const brands = ["LUXORA", "AeroStep", "Sonique", "Chronos", "Lumière", "Momentum"];
  return (
    <section className="border-y border-black/5 bg-stone-50 py-10">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-around gap-8 px-6 lg:px-10">
        {brands.map((b, i) => (
          <Reveal key={b} delay={i * 0.05}>
            <span className="text-lg font-black tracking-widest text-stone-400 transition hover:text-stone-800">{b}</span>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Testimonials() {
  const list = [
    { name: "Amelia R.", text: "The quality is genuinely premium — packaging, fit and delivery all felt five-star.", rating: 5 },
    { name: "James K.", text: "Luxora has become my go-to for gifts. Every single order has exceeded expectations.", rating: 5 },
    { name: "Sofia M.", text: "Fast shipping, easy returns, and the products look even better in person.", rating: 4 },
  ];
  return (
    <section className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
      <Reveal>
        <h2 className="mb-8 text-center text-2xl font-bold text-stone-900 sm:text-3xl">What Our Customers Say</h2>
      </Reveal>
      <div className="grid gap-6 sm:grid-cols-3">
        {list.map((t, i) => (
          <Reveal key={t.name} delay={i * 0.08} className="rounded-2xl border border-black/5 bg-white p-6 shadow-sm">
            <div className="flex gap-1 text-amber-400">
              {Array.from({ length: t.rating }).map((_, j) => <Star key={j} size={14} className="fill-amber-400" />)}
            </div>
            <p className="mt-3 text-sm text-stone-600">&ldquo;{t.text}&rdquo;</p>
            <p className="mt-4 text-sm font-semibold text-stone-900">{t.name}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function NewsletterBanner() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  return (
    <section className="mx-auto max-w-7xl px-6 pb-16 lg:px-10">
      <Reveal className="overflow-hidden rounded-3xl bg-gradient-to-r from-stone-900 to-emerald-950 px-8 py-14 text-center text-white">
        <h2 className="text-3xl font-black">Join The Luxora Circle</h2>
        <p className="mx-auto mt-3 max-w-md text-sm text-stone-300">
          Subscribe for exclusive drops, early access & 10% off your first order.
        </p>
        {done ? (
          <p className="mt-6 text-emerald-300">Thank you for subscribing! 🎉</p>
        ) : (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await fetch("/api/store/newsletter", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email }),
              });
              setDone(true);
            }}
            className="mx-auto mt-6 flex max-w-md overflow-hidden rounded-full bg-white/10 ring-1 ring-white/20"
          >
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full bg-transparent px-5 py-3 text-sm text-white outline-none placeholder:text-stone-400"
            />
            <button className="whitespace-nowrap bg-emerald-600 px-6 text-sm font-semibold">Subscribe</button>
          </form>
        )}
      </Reveal>
    </section>
  );
}

/* ---------------------------------- Home ---------------------------------- */
export default function Home({
  categories,
  newArrivals,
  bestSellers,
  flashSale,
  featured,
}: {
  categories: Category[];
  newArrivals: Product[];
  bestSellers: Product[];
  flashSale: Product[];
  featured: Product[];
}) {
  return (
    <>
      <CinematicIntro />
      <Hero products={featured.length ? featured : newArrivals} />
      <FeatureBar />
      <CategoryGrid categories={categories} />
      <ProductRow title="New Arrivals" href="/shop?filter=new" products={newArrivals} />
      <ProductRow title="Best Sellers" href="/shop?filter=bestseller" products={bestSellers} />
      <FlashSale products={flashSale} />
      <Collections />
      <Brands />
      <Testimonials />
      <NewsletterBanner />
    </>
  );
}
