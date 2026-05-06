"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode } from "react";

const links = [
  { href: "/admin/dashboard", label: "Dashboard" },
  { href: "/admin/products/add", label: "Add Product" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/content", label: "Content" },
  { href: "/admin/orders", label: "Orders" },
];

type Props = {
  title: string;
  children: ReactNode;
};

export default function AdminLayoutShell({ title, children }: Props) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin");
  };

  return (
    <div className="min-h-screen bg-background text-white">
      <div className="mx-auto flex max-w-[1400px]">
        <aside className="sticky top-0 flex h-screen w-64 flex-col border-r border-[#262626] bg-[#111111] p-5">
          <h1 className="font-bebas text-4xl tracking-[0.08em] text-white">TRENDORA</h1>
          <p className="mb-8 mt-1 font-inter text-xs uppercase tracking-[0.2em] text-gray-500">Admin Panel</p>
          <nav className="space-y-2">
            {links.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`block rounded-xl px-4 py-3 font-inter text-sm transition ${
                    active ? "bg-purple/20 text-purple" : "text-gray-300 hover:bg-[#1C1C1C] hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-auto rounded-xl border border-red-500/50 px-4 py-3 font-inter text-sm font-semibold text-red-400 transition hover:bg-red-500/10"
          >
            Logout
          </button>
        </aside>
        <main className="flex-1 p-6 md:p-8">
          <h2 className="mb-6 font-bebas text-5xl">{title}</h2>
          {children}
        </main>
      </div>
    </div>
  );
}
