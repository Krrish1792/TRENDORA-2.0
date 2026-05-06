"use client";

// TODO: Replace UPI QR payment with
// Razorpay integration in June
// after KYC completion

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type CheckoutProduct = {
  id: string;
  name: string;
  category: string | null;
  price: number;
  description: string | null;
  tribe?: string;
  image_url: string | null;
};

type ShippingAddress = {
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  pincode: string;
};

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1514996937319-344454492b37?auto=format&fit=crop&w=1200&q=80";

const inputClassName =
  "w-full rounded-xl border border-[#2A2A2A] bg-[#161616] px-4 py-3 font-inter text-sm text-white outline-none transition-all duration-200 placeholder:text-gray-600 focus:border-[#9B5DE5] focus:ring-1 focus:ring-[#9B5DE5]/40";

export default function CheckoutPage() {
  const router = useRouter();
  const upiId = process.env.NEXT_PUBLIC_UPI_ID || "yourupi@bank";

  const [product, setProduct] = useState<CheckoutProduct | null>(null);
  const [sessionChecked, setSessionChecked] = useState(false);

  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [pincode, setPincode] = useState("");

  const [sizeSelected, setSizeSelected] = useState("M");
  const [quantity] = useState(1);
  const [paymentDone, setPaymentDone] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const ensureAuth = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        router.replace("/");
        return;
      }
      setSessionChecked(true);
    };

    void ensureAuth();
  }, [router]);

  useEffect(() => {
    const selectedProductRaw = localStorage.getItem("selected-product");
    if (!selectedProductRaw) {
      return;
    }

    try {
      setProduct(JSON.parse(selectedProductRaw) as CheckoutProduct);
    } catch {
      setProduct(null);
    }
  }, []);

  const totalAmount = useMemo(() => {
    if (!product) return 0;
    return product.price * quantity;
  }, [product, quantity]);

  const isPincodeValid = /^\d{6}$/.test(pincode.trim());
  const isFormFilled =
    fullName.trim() &&
    phoneNumber.trim() &&
    addressLine1.trim() &&
    city.trim() &&
    stateName.trim() &&
    isPincodeValid;

  const canConfirmOrder = Boolean(product && isFormFilled && paymentDone && !isSubmitting);

  const handleConfirmOrder = async () => {
    setErrorMessage("");
    if (!product) return;

    if (!isFormFilled) {
      setErrorMessage("Please complete all required shipping fields.");
      return;
    }

    if (!isPincodeValid) {
      setErrorMessage("Pincode must be exactly 6 digits.");
      return;
    }

    if (!paymentDone) {
      setErrorMessage("Please confirm that UPI payment is completed.");
      return;
    }

    const shippingAddress: ShippingAddress = {
      fullName: fullName.trim(),
      phone: phoneNumber.trim(),
      addressLine1: addressLine1.trim(),
      addressLine2: addressLine2.trim(),
      city: city.trim(),
      state: stateName.trim(),
      pincode: pincode.trim(),
    };

    setIsSubmitting(true);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.user) {
        router.replace("/");
        return;
      }

      const response = await fetch("/api/save-order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: session.user.id,
          productId: product.id,
          sizeSelected,
          quantity,
          totalAmount,
          shippingAddress,
        }),
      });

      const result = (await response.json()) as { success?: boolean; orderId?: string; error?: string };
      if (!response.ok || !result.success || !result.orderId) {
        setErrorMessage(result.error || "Failed to save order. Please try again.");
        return;
      }

      const query = new URLSearchParams({
        orderId: result.orderId,
        tribe: product.tribe || "",
      });
      router.push(`/success?${query.toString()}`);
    } catch {
      setErrorMessage("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!sessionChecked) {
    return (
      <main className="min-h-screen bg-background text-white px-6 py-16">
        <div className="max-w-4xl mx-auto">
          <p className="text-gray-500 font-inter">Checking session...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background text-white px-6 py-16">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-6xl font-bebas mb-10">CHECKOUT</h1>

        {product ? (
          <>
            <section className="grid gap-8 lg:grid-cols-2 lg:gap-10">
              <div>
                <h2 className="mb-5 text-3xl font-bebas">SHIPPING DETAILS</h2>
                <div className="space-y-4">
                  <div>
                    <label className="mb-1 block text-xs font-inter text-gray-400">Full Name *</label>
                    <input
                      value={fullName}
                      onChange={(event) => setFullName(event.target.value)}
                      className={inputClassName}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-inter text-gray-400">Phone Number *</label>
                    <input
                      value={phoneNumber}
                      onChange={(event) => setPhoneNumber(event.target.value)}
                      className={inputClassName}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-inter text-gray-400">Address Line 1 *</label>
                    <input
                      value={addressLine1}
                      onChange={(event) => setAddressLine1(event.target.value)}
                      className={inputClassName}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-inter text-gray-400">Address Line 2</label>
                    <input
                      value={addressLine2}
                      onChange={(event) => setAddressLine2(event.target.value)}
                      className={inputClassName}
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-inter text-gray-400">City *</label>
                      <input
                        value={city}
                        onChange={(event) => setCity(event.target.value)}
                        className={inputClassName}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-inter text-gray-400">State *</label>
                      <input
                        value={stateName}
                        onChange={(event) => setStateName(event.target.value)}
                        className={inputClassName}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-inter text-gray-400">Pincode *</label>
                    <input
                      value={pincode}
                      onChange={(event) => setPincode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                      className={inputClassName}
                      inputMode="numeric"
                    />
                  </div>
                </div>
              </div>

              <div>
                <h2 className="mb-5 text-3xl font-bebas">ORDER SUMMARY</h2>
                <div className="rounded-2xl border border-[#262626] bg-card p-6">
                  <div className="flex items-center gap-4">
                    <img
                      src={product.image_url || FALLBACK_IMAGE}
                      alt={product.name}
                      className="h-20 w-16 rounded-lg object-cover"
                    />
                    <div>
                      <h3 className="font-inter text-lg font-bold text-white">{product.name}</h3>
                      <p className="font-inter text-sm text-gray-500">Size: {sizeSelected}</p>
                      <div className="mt-2">
                        <label className="mr-2 text-xs text-gray-400">Change size:</label>
                        <select
                          value={sizeSelected}
                          onChange={(event) => setSizeSelected(event.target.value)}
                          className="rounded-md border border-[#2A2A2A] bg-[#161616] px-2 py-1 text-sm text-gray-200"
                        >
                          <option value="S">S</option>
                          <option value="M">M</option>
                          <option value="L">L</option>
                          <option value="XL">XL</option>
                          <option value="XXL">XXL</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 space-y-3 border-t border-[#2A2A2A] pt-4">
                    <div className="flex justify-between">
                      <span className="font-inter text-sm text-gray-400">Price</span>
                      <span className="font-inter text-2xl font-bold text-purple">Rs {product.price}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-inter text-sm text-gray-400">Shipping</span>
                      <span className="font-inter text-sm font-semibold text-green">Free</span>
                    </div>
                    <div className="flex justify-between border-t border-[#2A2A2A] pt-3">
                      <span className="font-inter text-sm text-gray-300">Total</span>
                      <span className="font-inter text-2xl font-bold text-purple">Rs {totalAmount}</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="mt-10 rounded-2xl border border-[#1E1E1E] bg-[#111111] p-6 md:p-8">
              <h3 className="text-center text-4xl font-bebas text-white">Complete Your Payment</h3>
              <p className="mx-auto mt-2 max-w-md text-center font-inter text-sm text-gray-400">
                Scan the QR code below with GPay, PhonePe, or any UPI app
              </p>

              <div className="mt-6 flex justify-center">
                <div className="rounded-xl bg-white p-3">
                  <img src="/upi-qr.png" alt="UPI QR code" className="h-56 w-56 rounded-md object-contain" />
                </div>
              </div>

              <p className="mt-4 text-center text-xs font-inter text-gray-500">UPI ID: {upiId}</p>

              <div className="mx-auto mt-6 max-w-sm rounded-xl border border-[#2A2A2A] bg-[#151515] p-4 text-center">
                <p className="font-inter text-xs uppercase tracking-[0.15em] text-gray-500">Amount to Pay</p>
                <p className="mt-1 font-inter text-3xl font-bold text-purple">Rs {totalAmount}</p>
              </div>

              <div className="mx-auto mt-6 max-w-md border-t border-[#2A2A2A]" />

              <label className="mx-auto mt-5 flex max-w-md items-center gap-3 font-inter text-sm text-gray-200">
                <input
                  type="checkbox"
                  checked={paymentDone}
                  onChange={(event) => setPaymentDone(event.target.checked)}
                  className="h-4 w-4 rounded border-gray-500 bg-[#161616] accent-[#9B5DE5]"
                />
                I have completed the UPI payment ✓
              </label>

              {errorMessage ? (
                <p className="mt-4 text-center font-inter text-sm text-red-400">{errorMessage}</p>
              ) : null}

              <button
                type="button"
                disabled={!canConfirmOrder}
                onClick={handleConfirmOrder}
                className="mx-auto mt-6 block w-full max-w-md rounded-xl bg-purple py-3 text-lg font-bebas tracking-[0.15em] text-white transition hover:bg-[#8b4ed1] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {isSubmitting ? "CONFIRMING..." : "CONFIRM ORDER"}
              </button>
            </section>
          </>
        ) : (
          <div className="bg-card border border-[#262626] rounded-2xl p-6 md:p-8">
            <p className="text-gray-400 mb-6">No product selected yet.</p>
            <button
              type="button"
              className="bg-purple px-6 py-3 rounded-xl font-semibold"
              onClick={() => router.push("/")}
            >
              BACK TO HOME
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
