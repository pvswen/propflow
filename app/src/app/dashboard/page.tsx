"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Proposal } from "@/lib/types";
import Link from "next/link";

export default function DashboardPage() {
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data } = await supabase
        .from("proposals")
        .select("*")
        .order("created_at", { ascending: false });

      setProposals(data || []);
      setLoading(false);
    }
    load();
  }, []);

  async function handleDelete(id: string) {
    if (!confirm("Tem certeza que deseja excluir esta proposta?")) return;
    const supabase = createClient();
    await supabase.from("proposals").delete().eq("id", id);
    setProposals((prev) => prev.filter((p) => p.id !== id));
  }

  function statusLabel(status: Proposal["status"]) {
    const labels: Record<Proposal["status"], string> = {
      draft: "Rascunho",
      sent: "Enviada",
      viewed: "Visualizada",
      approved: "Aprovada",
      rejected: "Recusada",
    };

    return labels[status] || "Rascunho";
  }

  return (
    <div className="animate-fade-up">
      <div className="mb-6 flex flex-col gap-4 border-b border-[var(--border)] pb-5 sm:mb-8 sm:flex-row sm:items-end sm:justify-between sm:pb-6">
        <div>
          <span className="mb-2 block text-xs font-extrabold uppercase text-[var(--accent)]">Dashboard</span>
          <h1 className="text-2xl font-extrabold sm:text-3xl">Minhas Propostas</h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            {proposals.length} proposta{proposals.length !== 1 ? "s" : ""} criada{proposals.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Link href="/dashboard/nova-proposta" className="btn-primary w-full sm:w-auto">
          <span className="text-base leading-none">+</span>
          Nova Proposta
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <span className="spinner" />
        </div>
      ) : proposals.length === 0 ? (
        <div className="card flex flex-col items-center justify-center py-12 text-center sm:py-16">
          <span className="mb-5 block rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4" style={{ color: "var(--muted)" }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="mx-auto"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/></svg>
          </span>
          <h2 className="mb-2 text-xl font-extrabold">Nenhuma proposta ainda</h2>
          <p className="mb-6 max-w-md text-[var(--muted)]">
            Crie sua primeira proposta profissional com IA em segundos.
          </p>
          <Link href="/dashboard/nova-proposta" className="btn-primary">
            <span className="text-base leading-none">+</span>
            Criar primeira proposta
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {proposals.map((p) => (
            <div key={p.id} className="card group relative">
              <div className="mb-3 flex items-start justify-between gap-3">
                <div className="text-xs text-[var(--muted)]">
                  {new Date(p.created_at).toLocaleDateString("pt-BR", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </div>
                <button
                  onClick={() => handleDelete(p.id)}
                  className="rounded px-2 py-1 text-xs font-extrabold text-[var(--muted)] transition-colors hover:bg-[rgba(248,113,113,0.08)] hover:text-[var(--danger)]"
                  title="Excluir"
                >
                  Excluir
                </button>
              </div>
              <span className="mb-3 inline-flex rounded border border-[var(--border)] px-2.5 py-1 text-xs font-extrabold text-[var(--accent)]">
                {statusLabel(p.status)}
              </span>
              <h3 className="mb-1 truncate text-lg font-extrabold">{p.nome_cliente}</h3>
              <p className="mb-4 line-clamp-2 min-h-11 text-sm leading-6 text-[var(--muted)]">{p.servico}</p>
              <div className="mb-4 grid grid-cols-2 gap-2 text-xs text-[var(--muted)]">
                <div className="rounded border border-[var(--border)] p-2">
                  <span className="block font-extrabold text-[var(--white)]">{p.view_count || 0}</span>
                  visualizações
                </div>
                <div className="rounded border border-[var(--border)] p-2">
                  <span className="block font-extrabold text-[var(--white)]">
                    {p.share_enabled ? "Ativo" : "Privado"}
                  </span>
                  link
                </div>
              </div>
              <div className="flex flex-col gap-3 border-t border-[var(--border)] pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="break-words text-sm font-extrabold text-[var(--accent)]">{p.valor}</p>
                <Link
                  href={`/dashboard/proposta/${p.id}`}
                  className="btn-outline w-full px-3 py-2 text-sm sm:w-auto"
                >
                  Ver proposta
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
