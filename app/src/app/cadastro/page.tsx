"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ThemeToggle } from "@/components/theme-toggle";

export default function CadastroPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nome, setNome] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSignUp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const supabase = createClient();
    const { error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: nome },
      },
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-8 sm:px-6 sm:py-10">
      <div className="w-full max-w-md animate-fade-up">
        <div className="mb-8 flex items-center justify-between gap-3">
          <Link href="/" className="inline-flex items-center gap-1.5">
            <Image src="/propflow-icon.png" alt="PropFlow Logo" width={44} height={44} priority />
            <span className="brand-mark inline-flex text-xl sm:text-2xl">
              <span className="brand-mark__prop">prop</span>
              <span className="brand-mark__flow">flow</span>
            </span>
          </Link>
          <ThemeToggle />
        </div>

        <div className="card">
          <div className="mb-7">
            <h1 className="text-2xl font-extrabold">Criar conta grátis</h1>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              Organize suas propostas em um histórico simples e pronto para evoluir.
            </p>
          </div>

          {error && (
            <div className="mb-5 rounded-lg border border-[var(--danger)] bg-[rgba(248,113,113,0.1)] p-3 text-sm text-[var(--danger)]">
              {error}
            </div>
          )}

          <form onSubmit={handleSignUp} className="flex flex-col gap-4">
            <div>
              <label className="label" htmlFor="nome">Nome completo</label>
              <input
                id="nome"
                type="text"
                className="input"
                placeholder="Seu nome"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                className="input"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="password">Senha</label>
              <input
                id="password"
                type="password"
                className="input"
                placeholder="Mínimo 6 caracteres"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>
            <button type="submit" className="btn-primary mt-2 w-full" disabled={loading}>
              {loading ? <span className="spinner" /> : "Criar conta"}
            </button>
          </form>

          <p className="mt-6 border-t border-[var(--border)] pt-5 text-sm text-[var(--muted)]">
            Já tem conta?{" "}
            <Link href="/login" className="font-extrabold text-[var(--accent)] hover:underline">
              Entrar
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
