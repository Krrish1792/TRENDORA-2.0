"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import AuthModal from "@/components/auth/AuthModal";
import { getTribeBySlug } from "@/lib/tribes";
import { supabase } from "@/lib/supabase";

type Product = {
  id: string;
  name: string;
  category: string | null;
  price: number;
  description: string | null;
  tribe: string;
  image_url: string | null;
  is_active: boolean;
};

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1514996937319-344454492b37?auto=format&fit=crop&w=1200&q=80";

export default function TribeDropPage() {
  const router = useRouter();
  const params = useParams<{ name: string }>();
  const tribe = useMemo(() => getTribeBySlug(params.name), [params.name]);

  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);

  useEffect(() => {
    const fetchProducts = async () => {
      if (!tribe) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError("");

      const tribeVariants = Array.from(
        new Set([
          params.name,
          params.name.toLowerCase(),
          params.name.toUpperCase(),
          params.name.replace(/-/g, " "),
          params.name.replace(/-/g, "_"),
          tribe.slug,
          tribe.name,
          tribe.name.toLowerCase(),
          tribe.name.toUpperCase(),
        ]),
      );

      console.log("[Tribe Drop] Query tribe variants:", tribeVariants);
      const { data, error: fetchError } = await supabase
        .from("products")
        .select("id, name, category, price, description, tribe, image_url, is_active")
        .in("tribe", tribeVariants)
        .eq("is_active", true)
        .order("name", { ascending: true });
      console.log("[Tribe Drop] Query result:", data, "error:", fetchError);

      if (fetchError) {
        setError(fetchError.message);
        setProducts([]);
      } else {
        setProducts((data ?? []) as Product[]);
      }

      setIsLoading(false);
    };

    void fetchProducts();

    const channel = supabase
      .channel(`tribe-products-${params.name}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "products" },
        () => void fetchProducts(),
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [tribe, params.name]);

  const continueToCheckout = (product: Product) => {
    localStorage.setItem("selected-product", JSON.stringify(product));
    router.push("/checkout");
  };

  const handleOrderNow = async () => {
    if (!selectedProduct) return;

    localStorage.setItem("selected-product", JSON.stringify(selectedProduct));

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      setSelectedProduct(null);
      setShowAuthModal(true);
      return;
    }

    continueToCheckout(selectedProduct);
  };

  const onAuthSuccess = () => {
    router.push("/checkout");
  };

  if (!tribe) {
    return (
      <div className="min-h-screen bg-background text-white flex items-center justify-center px-6 text-center">
        <div>
          <h1 className="text-5xl font-bebas mb-2">TRIBE NOT FOUND</h1>
          <p className="text-gray-500 font-inter mb-8">
            This drop page does not exist yet.
          </p>
          <button
            className="bg-purple px-6 py-3 rounded-full font-semibold"
            onClick={() => router.push("/")}
          >
            BACK TO HOME
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <section
        className="w-full py-24 md:py-28 px-6 border-b border-[#212121]"
        style={{
          background: `linear-gradient(180deg, ${tribe.accent}22 0%, #141414 50%)`,
        }}
      >
        <div className="max-w-7xl mx-auto">
          <p className="font-inter text-xs tracking-[0.2em] mb-2 text-gray-400">TRIBE DROP</p>
          <h1 className="text-6xl md:text-8xl font-bebas text-white leading-none mb-4">
            {tribe.name}
          </h1>
          <p className="text-gray-300 max-w-2xl font-inter text-lg mb-3">{tribe.description}</p>
          <p className="font-inter text-sm" style={{ color: tribe.accent }}>
            {tribe.memberCount}
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-12 md:py-16">
        {isLoading ? (
          <p className="text-gray-500 font-inter">Loading tribe products...</p>
        ) : error ? (
          <p className="text-red-500 font-inter">{error}</p>
        ) : products.length === 0 ? (
          <p className="text-gray-500 font-inter">
            No active products found for this drop yet.
          </p>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {products.map((product) => (
              <motion.button
                key={product.id}
                type="button"
                onClick={() => setSelectedProduct(product)}
                whileHover={{ scale: 1.02, borderColor: tribe.accent }}
                className="text-left bg-card border border-[#262626] rounded-2xl overflow-hidden transition"
              >
                <div className="aspect-[4/5] bg-[#181818]">
                  <img
                    src={product.image_url || FALLBACK_IMAGE}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4">
                  <h3 className="text-white font-inter font-bold text-base line-clamp-1">
                    {product.name}
                  </h3>
                  <p className="text-gray-500 text-xs md:text-sm mt-1">
                    {product.category || "Tribe Essential"}
                  </p>
                  <p className="text-purple font-semibold mt-3">Rs {product.price}</p>
                  <span className="inline-block mt-4 w-full text-center bg-[#222222] hover:bg-[#2C2C2C] text-white text-xs md:text-sm font-semibold py-2 rounded-xl transition">
                    ADD TO CART
                  </span>
                </div>
              </motion.button>
            ))}
          </div>
        )}
      </section>

      <AnimatePresence>
        {selectedProduct && (
          <motion.div
            className="fixed inset-0 bg-black/75 z-[110] flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedProduct(null)}
          >
            <motion.div
              className="bg-[#101010] border border-[#252525] w-full max-w-5xl rounded-2xl overflow-hidden"
              initial={{ y: 30, opacity: 0, scale: 0.96 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 30, opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              onClick={(event) => event.stopPropagation()}
            >
              <div className="p-4 border-b border-[#1E1E1E] flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedProduct(null)}
                  className="text-gray-500 hover:text-white transition"
                >
                  <X />
                </button>
              </div>
              <div className="grid md:grid-cols-2">
                <div className="bg-[#171717]">
                  <img
                    src={selectedProduct.image_url || FALLBACK_IMAGE}
                    alt={selectedProduct.name}
                    className="w-full h-full max-h-[500px] object-cover"
                  />
                </div>
                <div className="p-6 md:p-8">
                  <h2 className="text-4xl font-bebas text-white mb-2">{selectedProduct.name}</h2>
                  <p className="text-purple text-2xl font-semibold mb-5">Rs {selectedProduct.price}</p>
                  <p className="text-gray-300 font-inter leading-relaxed mb-5">
                    {selectedProduct.description || "Exclusive tribe drop piece."}
                  </p>
                  <span
                    className="inline-block text-xs font-semibold px-3 py-1 rounded-full mb-8"
                    style={{
                      color: tribe.accent,
                      border: `1px solid ${tribe.accent}`,
                      backgroundColor: `${tribe.accent}20`,
                    }}
                  >
                    {tribe.name}
                  </span>
                  <button
                    type="button"
                    className="w-full bg-purple hover:bg-[#8B4DD5] text-white font-semibold py-3 rounded-xl transition"
                    onClick={handleOrderNow}
                  >
                    ORDER NOW
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={onAuthSuccess}
      />
    </div>
  );
}
