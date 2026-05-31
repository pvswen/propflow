"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { ThemeToggle } from "@/components/theme-toggle";
import { createClient } from "@/lib/supabase/client";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  const navItems = [
    {
      href: "/dashboard",
      label: "Minhas Propostas",
      mobileLabel: "Propostas",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="inline-block mr-1.5 align-middle"><path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></svg>
      )
    },
    {
      href: "/dashboard/nova-proposta",
      label: "Nova Proposta",
      mobileLabel: "Nova",
      icon: (
        <span className="mr-1.5 inline-block text-base font-extrabold leading-none align-middle">+</span>
      )
    },
    {
      href: "/dashboard/perfil",
      label: "Perfil",
      mobileLabel: "Perfil",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="inline-block mr-1.5 align-middle"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>
      )
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <nav className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--nav-bg)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:h-20 sm:flex-nowrap sm:gap-6 sm:px-6 lg:h-24">
          <Link href="/dashboard" className="flex shrink-0 items-center gap-1.5">
            <Image
              src="/propflow-icon.png"
              alt="PropFlow Logo"
              width={42}
              height={42}
              priority
            />
            <span className="brand-mark hidden text-2xl sm:inline-flex">
              <span className="brand-mark__prop">prop</span>
              <span className="brand-mark__flow">flow</span>
            </span>
          </Link>

          <div className="order-3 flex w-full items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--subtle-bg)] p-1 sm:order-none sm:w-auto">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-1 items-center justify-center rounded-md px-2 py-2 text-sm font-extrabold transition-all sm:flex-none sm:px-3 ${
                  pathname === item.href
                    ? "bg-[var(--surface-2)] text-[var(--white)]"
                    : "text-[var(--muted)] hover:bg-[var(--subtle-bg-hover)] hover:text-[var(--white)]"
                }`}
              >
                {item.icon}
                <span className="md:hidden">{item.mobileLabel}</span>
                <span className="hidden md:inline">{item.label}</span>
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button onClick={handleLogout} className="rounded-lg px-3 py-2 text-sm font-extrabold text-[var(--muted)] transition-colors hover:bg-[rgba(248,113,113,0.08)] hover:text-[var(--danger)]">
              Sair
            </button>
          </div>
        </div>
      </nav>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}
