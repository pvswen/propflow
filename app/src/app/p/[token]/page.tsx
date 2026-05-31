"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Proposal } from "@/lib/types";
import { ThemeToggle } from "@/components/theme-toggle";

function parseBold(text: string) {
  const parts = text.split("**");
  return parts.map((part, index) =>
    index % 2 === 1 ? (
      <strong key={index} className="font-extrabold">
        {part}
      </strong>
    ) : (
      part
    )
  );
}

function renderMarkdown(md: string) {
  return md.split("\n").map((line, index) => {
    if (line.startsWith("# ")) {
      return (
        <h1 key={index} className="mb-6 border-b border-[var(--border)] pb-5 text-2xl font-extrabold sm:mb-8 sm:pb-6 sm:text-3xl">
          {parseBold(line.replace("# ", ""))}
        </h1>
      );
    }
    if (line.startsWith("## ")) {
      return (
        <h2 key={index} className="mb-4 mt-8 text-lg font-extrabold text-[var(--sky)] sm:mt-9 sm:text-xl">
          {parseBold(line.replace("## ", ""))}
        </h2>
      );
    }
    if (line.startsWith("### ")) {
      return (
        <h3 key={index} className="mb-3 mt-6 text-base font-extrabold text-[var(--accent)]">
          {parseBold(line.replace("### ", ""))}
        </h3>
      );
    }
    if (line.startsWith("- ") || line.startsWith("* ")) {
      return (
        <div key={index} className="my-2 flex gap-3 rounded-lg border border-[var(--border)] px-3 py-3 text-sm leading-7 sm:px-4">
          <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[var(--accent)]" />
          <span>{parseBold(line.substring(2))}</span>
        </div>
      );
    }
    if (!line.trim()) return <div key={index} className="h-3" />;
    return (
      <p key={index} className="mb-4 text-base leading-8 text-[var(--white)]">
        {parseBold(line)}
      </p>
    );
  });
}

export default function PublicProposalPage() {
  const params = useParams();
  const token = params.token as string;
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [loading, setLoading] = useState(true);
  const [approving, setApproving] = useState(false);
  const [approvedName, setApprovedName] = useState("");
  const [approvedEmail, setApprovedEmail] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProposal() {
      const supabase = createClient();
      const { data, error: loadError } = await supabase
        .from("proposals")
        .select("*")
        .eq("share_token", token)
        .eq("share_enabled", true)
        .maybeSingle();

      if (loadError || !data) {
        setError("Proposta não encontrada ou link indisponível.");
        setLoading(false);
        return;
      }

      setProposal(data);
      setLoading(false);

      const nextStatus =
        data.status === "draft" || data.status === "sent" ? "viewed" : data.status;
      const nextViewCount = (data.view_count || 0) + 1;
      const viewedAt = new Date().toISOString();

      setProposal({
        ...data,
        status: nextStatus,
        view_count: nextViewCount,
        last_viewed_at: viewedAt,
      });

      await supabase
        .from("proposals")
        .update({
          status: nextStatus,
          view_count: nextViewCount,
          last_viewed_at: viewedAt,
        })
        .eq("id", data.id);
    }

    if (token) loadProposal();
  }, [token]);

  async function handleApprove(e: React.FormEvent) {
    e.preventDefault();
    if (!proposal) return;

    setApproving(true);
    setError("");

    try {
      const supabase = createClient();
      const approvedAt = new Date().toISOString();
      const { error: approveError } = await supabase
        .from("proposals")
        .update({
          status: "approved",
          approved_at: approvedAt,
          approved_by_name: approvedName,
          approved_by_email: approvedEmail,
        })
        .eq("id", proposal.id);

      if (approveError) throw approveError;

      setProposal({
        ...proposal,
        status: "approved",
        approved_at: approvedAt,
        approved_by_name: approvedName,
        approved_by_email: approvedEmail,
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erro ao aprovar proposta.");
    } finally {
      setApproving(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <span className="spinner" />
      </main>
    );
  }

  if (!proposal) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4 sm:px-6">
        <div className="card max-w-md text-center">
          <h1 className="text-xl font-extrabold">Link indisponível</h1>
          <p className="mt-2 text-sm text-[var(--muted)]">{error}</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-6 flex flex-col gap-4 border-b border-[var(--border)] pb-5 md:mb-8 md:flex-row md:items-end md:justify-between md:pb-6">
          <div>
            <span className="mb-2 block text-xs font-extrabold uppercase text-[var(--accent)]">Proposta compartilhada</span>
            <h1 className="break-words text-2xl font-extrabold sm:text-3xl">{proposal.nome_cliente}</h1>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Preparada por {proposal.nome_empresa}
            </p>
          </div>
          <div className="flex w-full items-center gap-2 md:w-auto">
            <div className="min-w-0 flex-1 rounded-lg border border-[var(--border)] px-4 py-3 text-sm font-extrabold text-[var(--muted)] md:flex-none">
              Status: <span className="text-[var(--accent)]">{proposal.status}</span>
            </div>
            <ThemeToggle />
          </div>
        </header>

        {error && (
          <div className="mb-6 rounded-lg border border-[var(--danger)] bg-[rgba(248,113,113,0.1)] p-4 text-sm text-[var(--danger)]">
            {error}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <article className="card">
            {renderMarkdown(proposal.conteudo)}
          </article>

          <aside className="card h-fit">
            <h2 className="text-lg font-extrabold">Aceite da proposta</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              Confirme o aceite para registrar a aprovação desta proposta.
            </p>

            {proposal.status === "approved" ? (
              <div className="mt-6 rounded-lg border border-[var(--accent)] bg-[rgba(32,199,178,0.08)] p-4 text-sm text-[var(--accent)]">
                Proposta aprovada por {proposal.approved_by_name || "cliente"}.
              </div>
            ) : (
              <form onSubmit={handleApprove} className="mt-6 flex flex-col gap-4">
                <div>
                  <label className="label" htmlFor="approvedName">Nome</label>
                  <input
                    id="approvedName"
                    className="input"
                    value={approvedName}
                    onChange={(e) => setApprovedName(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="label" htmlFor="approvedEmail">Email</label>
                  <input
                    id="approvedEmail"
                    type="email"
                    className="input"
                    value={approvedEmail}
                    onChange={(e) => setApprovedEmail(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn-primary w-full" disabled={approving}>
                  {approving ? <span className="spinner" /> : "Aprovar proposta"}
                </button>
              </form>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}
