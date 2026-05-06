"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ShoppingBag, Sparkles } from "lucide-react";
import { supabase } from "@/lib/supabase";

type ContentSetting = {
  key: string;
  value: string;
};

type ContentMap = Record<string, string>;
type AspectRatioOption = "original" | "square" | "portrait" | "landscape" | "widescreen";

function normalizeAspectRatio(value?: string): AspectRatioOption {
  if (value === "square" || value === "portrait" || value === "landscape" || value === "widescreen") {
    return value;
  }
  return "original";
}

function aspectRatioStyle(aspectRatio: AspectRatioOption) {
  if (aspectRatio === "square") return { aspectRatio: "1 / 1" };
  if (aspectRatio === "portrait") return { aspectRatio: "4 / 5" };
  if (aspectRatio === "landscape") return { aspectRatio: "4 / 3" };
  if (aspectRatio === "widescreen") return { aspectRatio: "16 / 9" };
  return undefined;
}

// Navbar Component
function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="glitch text-3xl font-bebas tracking-wider" data-text="TRENDORA">
          TRENDORA
        </div>

        <div className="hidden md:flex items-center gap-8">
          <a href="#tribes" className="text-gray-400 hover:text-white transition-colors">Tribes</a>
          <a href="#quiz" className="text-gray-400 hover:text-white transition-colors">Quiz</a>
          <a href="#drops" className="text-gray-400 hover:text-white transition-colors">Drops</a>
        </div>

        <Link
          href="/quiz"
          className="bg-purple text-white px-6 py-2 rounded-full font-inter text-sm font-semibold hover:bg-opacity-90 transition-all btn-glow"
        >
          FIND YOUR TRIBE
        </Link>
      </div>
    </nav>
  );
}

// Hero Section
function Hero({ heroImage, heroImageRatio }: { heroImage?: string; heroImageRatio: AspectRatioOption }) {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 40 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: "easeOut",
      },
    },
  };

  return (
    <section className="min-h-screen flex items-center justify-center pt-20 px-6 relative overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple/5 via-transparent to-pink/5 pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto w-full grid md:grid-cols-2 gap-12 items-center">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-8"
        >
          <motion.div variants={itemVariants} className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple" />
            <span className="text-purple text-sm tracking-[0.2em] font-semibold">NEW DROP LIVE</span>
          </motion.div>

          <motion.h1 variants={itemVariants} className="text-7xl md:text-8xl font-bebas leading-none">
            Streetwear.
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple to-pink">
              Refined.
            </span>
          </motion.h1>

          <motion.p variants={itemVariants} className="text-gray-500 text-lg max-w-md">
            Curated drops for your tribe only. Discover your style identity and join the movement.
          </motion.p>

          <motion.div variants={itemVariants} className="flex gap-4 pt-4">
            <Link
              href="/quiz"
              className="bg-card-light text-white px-8 py-4 rounded-full font-inter font-semibold hover:bg-purple transition-all btn-glow flex items-center gap-2"
            >
              FIND YOUR TRIBE
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/#drops"
              className="border border-white/30 text-white px-8 py-4 rounded-full font-inter font-semibold hover:border-purple hover:text-purple transition-all"
            >
              EXPLORE DROPS
            </Link>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className={`relative rounded-2xl overflow-hidden ${heroImageRatio === "original" ? "h-[500px]" : ""}`}
          style={aspectRatioStyle(heroImageRatio)}
        >
          {heroImage ? (
            <img
              src={heroImage}
              alt="Trendora Hero Model"
              className={`h-full w-full ${heroImageRatio === "original" ? "object-contain" : "object-cover"}`}
            />
          ) : (
            <>
              <div className="absolute inset-0 bg-gradient-to-br from-card-light to-card" />
              <div className="absolute inset-0 bg-gradient-to-t from-purple/20 to-transparent" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-64 h-64 rounded-full bg-gradient-to-br from-purple/30 to-pink/30 blur-3xl" />
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <p className="text-gray-600 text-center font-inter">
                  [Model Photo]
                  <br />
                  <span className="text-sm">Dark moody aesthetic</span>
                </p>
              </div>
            </>
          )}
        </motion.div>
      </div>
    </section>
  );
}

// Featured Drop Section
function FeaturedDrop({ label, content }: { label: string; content: ContentMap }) {
  const products = [
    {
      name: "Void Oversized Tee",
      category: "T-Shirts",
      image: content.featured_drop_1_url,
      href: "/tribe/void-collective",
    },
    {
      name: "Solar Cargo Pants",
      category: "Bottoms",
      image: content.featured_drop_2_url,
      href: "/tribe/solar-rebels",
    },
    {
      name: "Earth Utility Vest",
      category: "Outerwear",
      image: content.featured_drop_3_url,
      href: "/tribe/earth-nomads",
    },
    {
      name: "Minimal Hoodie",
      category: "Hoodies",
      image: content.featured_drop_4_url,
      href: "/tribe/void-collective",
    },
  ];

  return (
    <section id="drops" className="py-24 px-6">
      <div className="max-w-7xl mx-auto">
        <motion.h2
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-5xl md:text-6xl font-bebas mb-12"
        >
          {label}
        </motion.h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {products.map((product, index) => (
            <motion.div
              key={product.name}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ scale: 1.03 }}
              className="group bg-card rounded-xl p-4 border border-border hover:border-purple transition-all"
            >
              <Link href={product.href} className="block">
                <div className="aspect-square bg-card-light rounded-lg mb-4 flex items-center justify-center overflow-hidden">
                  {product.image ? (
                    <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
                  ) : (
                    <ShoppingBag className="w-12 h-12 text-gray-700" />
                  )}
                </div>
              </Link>
              <h3 className="font-inter font-semibold text-white mb-1">{product.name}</h3>
              <p className="text-gray-500 text-sm mb-3">{product.category}</p>
              <Link href={product.href} className="text-purple text-sm font-semibold hover:text-pink transition-colors">
                Shop Now →
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Tribe Section
function Tribes() {
  const tribes = [
    {
      slug: "void-collective",
      name: "VOID COLLECTIVE",
      desc: "Dark. Minimal. Raw. Silent.",
      accent: "#9B5DE5",
    },
    {
      slug: "solar-rebels",
      name: "SOLAR REBELS",
      desc: "Vibrant. Street. Bold. Loud.",
      accent: "#F72585",
    },
    {
      slug: "earth-nomads",
      name: "EARTH NOMADS",
      desc: "Earthy. Cultural. Real. Rooted.",
      accent: "#4CAF50",
    },
  ];

  return (
    <section id="tribes" className="py-24 px-6">
      <div className="max-w-7xl mx-auto">
        <motion.h2
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-5xl md:text-6xl font-bebas mb-12"
        >
          Choose Your Tribe
        </motion.h2>

        <div className="grid md:grid-cols-3 gap-6">
          {tribes.map((tribe, index) => (
            <motion.div
              key={tribe.name}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ scale: 1.02 }}
              className="gradient-border rounded-2xl p-[2px]"
            >
              <Link href={`/tribe/${tribe.slug}`} className="block bg-card-light rounded-2xl p-8 h-full">
                <h3
                  className="text-3xl font-bebas mb-3"
                  style={{ color: tribe.accent }}
                >
                  {tribe.name}
                </h3>
                <p className="text-gray-500 mb-6 font-inter">{tribe.desc}</p>
                <span
                  className="inline-block border border-white/30 text-white px-6 py-3 rounded-full font-inter text-sm font-semibold hover:border-purple hover:text-purple transition-all"
                  style={{ borderColor: `${tribe.accent}40` }}
                >
                  Explore Tribe
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// How It Works Section
function HowItWorks() {
  const steps = [
    { num: "01", title: "Take the Style DNA Quiz" },
    { num: "02", title: "Get Your Identity Profile" },
    { num: "03", title: "Shop Your Tribe's Drop" },
  ];

  return (
    <section id="quiz" className="py-24 px-6 bg-card-light/50">
      <div className="max-w-7xl mx-auto">
        <motion.h2
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-5xl md:text-6xl font-bebas mb-16"
        >
          How It Works
        </motion.h2>

        <div className="grid md:grid-cols-3 gap-8">
          {steps.map((step, index) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.15 }}
              className="flex gap-6"
            >
              <span className="text-5xl font-bebas text-purple">{step.num}</span>
              <div>
                <h3 className="text-2xl font-inter font-semibold text-white">
                  {step.title}
                </h3>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Collections Section
function Collections({ content }: { content: ContentMap }) {
  const collections = ["Street", "Oversized", "Minimal"];
  const collectionImageMap: Record<string, string | undefined> = {
    Street: content.collection_street_url,
    Oversized: content.collection_oversized_url,
    Minimal: content.collection_minimal_url,
  };
  const collectionRatioMap: Record<string, AspectRatioOption> = {
    Street: normalizeAspectRatio(content.collection_street_ratio),
    Oversized: normalizeAspectRatio(content.collection_oversized_ratio),
    Minimal: normalizeAspectRatio(content.collection_minimal_ratio),
  };

  return (
    <section className="py-24 px-6">
      <div className="max-w-7xl mx-auto">
        <motion.h2
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-5xl md:text-6xl font-bebas mb-12"
        >
          Trendora Collections
        </motion.h2>

        <div className="grid md:grid-cols-3 gap-6">
          {collections.map((collection, index) => (
            <motion.div
              key={collection}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ scale: 1.02 }}
              className={`relative bg-card rounded-2xl overflow-hidden group cursor-pointer border border-border hover:border-purple transition-all ${
                collectionRatioMap[collection] === "original" ? "h-80" : ""
              }`}
              style={aspectRatioStyle(collectionRatioMap[collection])}
            >
              {collectionImageMap[collection] ? (
                <img
                  src={collectionImageMap[collection]}
                  alt={`${collection} Collection`}
                  className={`absolute inset-0 h-full w-full ${
                    collectionRatioMap[collection] === "original" ? "object-contain" : "object-cover"
                  }`}
                />
              ) : null}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              <div className="absolute inset-0 flex items-center justify-center">
                <ShoppingBag className="w-20 h-20 text-gray-800 group-hover:text-purple/50 transition-colors" />
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <h3 className="text-3xl font-bebas text-white">{collection}</h3>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Footer Component
function Footer({ tagline, instagramUrl, twitterUrl }: { tagline: string; instagramUrl: string; twitterUrl: string }) {
  return (
    <footer className="border-t border-border py-16 px-6 bg-[#0F0F0F]">
      <div className="max-w-7xl mx-auto">
        <div className="grid md:grid-cols-4 gap-12 mb-12">
          <div className="md:col-span-2">
            <div className="glitch text-4xl font-bebas tracking-wider mb-4" data-text="TRENDORA">
              TRENDORA
            </div>
            <p className="text-gray-500 font-inter">
              {tagline}
            </p>
          </div>

          <div>
            <h4 className="font-inter font-semibold text-white mb-4">Explore</h4>
            <ul className="space-y-2">
              <li><a href="#quiz" className="text-gray-500 hover:text-purple transition-colors">Quiz</a></li>
              <li><a href="#tribes" className="text-gray-500 hover:text-purple transition-colors">Tribes</a></li>
              <li><a href="#" className="text-gray-500 hover:text-purple transition-colors">About</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-inter font-semibold text-white mb-4">Connect</h4>
            <ul className="space-y-2">
              <li><a href={instagramUrl || "#"} className="text-gray-500 hover:text-purple transition-colors">Instagram</a></li>
              <li><a href={twitterUrl || "#"} className="text-gray-500 hover:text-purple transition-colors">Twitter</a></li>
              <li><a href="#" className="text-gray-500 hover:text-purple transition-colors">Discord</a></li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-center gap-4 pt-8 border-t border-border">
          <p className="text-gray-600 text-sm font-inter">
            Founded by Krrish Roy, Assam
          </p>
          <p className="text-gray-600 text-sm font-inter">
            © 2026 Trendora. All rights reserved.
          </p>
        </div>

        <div className="mt-8 h-px bg-gradient-to-r from-transparent via-purple to-transparent" />
      </div>
    </footer>
  );
}

// Main Page Component
export default function Home() {
  const [content, setContent] = useState<ContentMap>({});

  useEffect(() => {
    const loadContent = async () => {
      const response = await fetch("/api/content-settings", { cache: "no-store" });
      const result = (await response.json()) as { settings?: ContentSetting[] };
      const map: ContentMap = {};
      for (const item of result.settings || []) {
        map[item.key] = item.value;
      }
      setContent(map);
    };

    void loadContent();

    const channel = supabase
      .channel("landing-content-settings")
      .on("postgres_changes", { event: "*", schema: "public", table: "content_settings" }, () => void loadContent())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const featuredLabel = useMemo(() => content.featured_drop_label || "Featured Drop", [content.featured_drop_label]);
  const heroImageRatio = useMemo(() => normalizeAspectRatio(content.hero_image_ratio), [content.hero_image_ratio]);
  const footerTagline = useMemo(
    () => content.footer_tagline || "India's First Style Identity Platform",
    [content.footer_tagline],
  );

  return (
    <main className="min-h-screen">
      <Navbar />
      <Hero heroImage={content.hero_image_url} heroImageRatio={heroImageRatio} />
      <FeaturedDrop label={featuredLabel} content={content} />
      <Tribes />
      <HowItWorks />
      <Collections content={content} />
      <Footer
        tagline={footerTagline}
        instagramUrl={content.instagram_url || ""}
        twitterUrl={content.twitter_url || ""}
      />
    </main>
  );
}
