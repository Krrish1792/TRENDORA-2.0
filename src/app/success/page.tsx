import { Suspense } from "react";
import SuccessContent from "./success-content";

export default function SuccessPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#0A0A0A] px-6 py-16 text-white">
          <p className="font-inter text-sm text-gray-500">Loading...</p>
        </main>
      }
    >
      <SuccessContent />
    </Suspense>
  );
}

