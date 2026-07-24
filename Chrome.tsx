"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Heart,
  User,
  ShoppingBag,
  Menu,
  X,
  Send,
  Globe,
  MessageCircle,
} from "lucide-react";
import { useAuthStore, useCartStore, useWishlistStore } from "@/store";

export function Providers({ children }: { children: ReactNode }) {
  const refresh = useAuthStore((s) => s.refresh);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    let rafId: number;
    let lenis: { raf: (t: number) => void; destroy: () => void } | undefined;
    let cancelled = false;

    import("lenis").then(({ default: Lenis }) => {
      if (cancelled) return;
      lenis = new Lenis({ duration: 1.1, smoothWheel: true });
      const raf = (time: number) => {
        lenis?.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    });

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      lenis?.destroy();
    };
  }, []);

  return <>{children}</>;
}

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/shop?filter=new", label: "New Arrivals" },
  { href: "/shop?filter=bestseller", label: "Best Sellers" },
  { href: "/account", label: "Account" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const count = useCartStore((s) => s.count());
  const wishCount = useWishlistStore((s) => s.ids.length);
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (pathname?.startsWith("/admin")) return null;

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-white/80 shadow-[0_1px_0_rgba(0,0,0,0.06)] backdrop-blur-xl"
          : "bg-white/40 backdrop-blur-md"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-10">
        <Link href="/" className="text-xl font-black tracking-[0.15em] text-stone-900">
          LUXORA
        </Link>

        <nav className="hidden items-center gap-8 lg:flex">
          {NAV_LINKS.map((l) => (
            <Link
              key={l.label}
              href={l.href}
              className="relative text-sm font-medium text-stone-600 transition hover:text-stone-950"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <button onClick={() => setSearchOpen((v) => !v)} className="text-stone-700 hover:text-stone-950">
            <Search size={19} />
          </button>
          <Link href="/account" className="hidden text-stone-700 hover:text-stone-950 sm:block">
            <Heart size={19} />
            {wishCount > 0 && (
              <span className="absolute -mt-2 ml-1 rounded-full bg-emerald-700 px-1 text-[9px] text-white">
                {wishCount}
              </span>
            )}
          </Link>
          <Link href={user ? "/account" : "/login"} className="hidden text-stone-700 hover:text-stone-950 sm:block">
            <User size={19} />
          </Link>
          <Link href="/cart" className="relative text-stone-700 hover:text-stone-950">
            <ShoppingBag size={19} />
            {count > 0 && (
              <span className="absolute -right-2 -top-2 grid h-4 w-4 place-items-center rounded-full bg-emerald-700 text-[9px] font-bold text-white">
                {count}
              </span>
            )}
          </Link>
          <button className="lg:hidden" onClick={() => setOpen(true)}>
            <Menu size={22} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {searchOpen && (
          <motion.form
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            onSubmit={(e) => {
              e.preventDefault();
              setSearchOpen(false);
              router.push(`/shop?q=${encodeURIComponent(query)}`);
            }}
            className="overflow-hidden border-t border-black/5 bg-white"
          >
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for products, brands and more…"
              className="mx-auto block w-full max-w-7xl bg-transparent px-6 py-4 text-sm outline-none"
            />
          </motion.form>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.3 }}
            className="fixed inset-0 z-[60] flex flex-col bg-white p-6 lg:hidden"
          >
            <div className="flex items-center justify-between">
              <span className="text-lg font-black tracking-widest">LUXORA</span>
              <button onClick={() => setOpen(false)}>
                <X size={22} />
              </button>
            </div>
            <nav className="mt-10 flex flex-col gap-6">
              {NAV_LINKS.map((l) => (
                <Link
                  key={l.label}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="text-2xl font-semibold text-stone-800"
                >
                  {l.label}
                </Link>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export function Footer() {
  const pathname = usePathname();
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  if (pathname?.startsWith("/admin")) return null;

  async function subscribe(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/store/newsletter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    setMsg("You're subscribed! Welcome to Luxora.");
    setEmail("");
  }

  return (
    <footer className="mt-24 border-t border-black/5 bg-stone-950 text-stone-300">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <p className="text-2xl font-black tracking-[0.15em] text-white">LUXORA</p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-stone-400">
              Premium quality products that blend style, comfort and performance.
              Elevate your everyday with Luxora.
            </p>
            <div className="mt-6 flex gap-4 text-stone-400">
              <Globe size={18} />
              <Send size={18} />
              <MessageCircle size={18} />
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Shop</p>
            <ul className="mt-4 space-y-3 text-sm text-stone-400">
              <li><Link href="/shop">All Products</Link></li>
              <li><Link href="/shop?filter=new">New Arrivals</Link></li>
              <li><Link href="/shop?filter=bestseller">Best Sellers</Link></li>
              <li><Link href="/shop?filter=flash">Flash Sale</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Account</p>
            <ul className="mt-4 space-y-3 text-sm text-stone-400">
              <li><Link href="/account">Dashboard</Link></li>
              <li><Link href="/account">Orders</Link></li>
              <li><Link href="/cart">Cart</Link></li>
              <li><Link href="/login">Sign In</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Stay in the loop</p>
            <p className="mt-4 text-sm text-stone-400">Get early access to new drops & exclusive offers.</p>
            <form onSubmit={subscribe} className="mt-4 flex overflow-hidden rounded-full border border-stone-700">
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className="w-full bg-transparent px-4 py-2.5 text-sm outline-none"
              />
              <button className="whitespace-nowrap bg-emerald-700 px-4 text-sm font-semibold text-white">Join</button>
            </form>
            {msg && <p className="mt-2 text-xs text-emerald-500">{msg}</p>}
          </div>
        </div>
        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-stone-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Luxora. All rights reserved.</p>
          <p>Crafted with premium materials. Fast, secure & satisfaction guaranteed.</p>
        </div>
      </div>
    </footer>
  );
}
