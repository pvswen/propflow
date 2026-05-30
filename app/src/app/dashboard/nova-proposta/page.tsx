"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { CompanyProfile, ProposalFormData } from "@/lib/types";
import { PROPOSAL_NICHES, PROPOSAL_TONES } from "@/lib/proposal-options";

export default function NovaPropostaPage() {
  const [formData, setFormData] = useState<ProposalFormData>({
    template_niche: "general",
    tone: "consultivo",
    nome_empresa: "",
    nome_cliente: "",
    servico: "",
    valor: "",
    prazo: "",
    diferenciais: "",
    problema: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [generationSource, setGenerationSource] = useState("");
  const [profile, setProfile] = useState<CompanyProfile | null>(null);
  const router = useRouter();

  useEffect(() => {
    async function loadProfile() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      const { data } = await supabase
        .from("company_profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!data) return;

      setProfile(data);
      setFormData((prev) => ({
        ...prev,
        nome_empresa: prev.nome_empresa || data.company_name || "",
        diferenciais:
          prev.diferenciais || data.default_differentials || "",
      }));
    }

    loadProfile();
  }, []);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setGenerationSource("");
    setLoading(true);

    try {
      // 1. Chamar API de geração com Gemini
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          signature: profile?.signature,
          defaultTerms: profile?.default_terms,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Erro ao gerar proposta com IA.");
      }

      const { content, source } = await response.json();
      setGenerationSource(source || "");

      // 2. Salvar no Supabase
      const supabase = createClient();
      
      // Obter usuário logado
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Usuário não autenticado.");

      const { data, error: dbError } = await supabase
        .from("proposals")
        .insert({
          user_id: user.id,
          status: "draft",
          template_niche: formData.template_niche,
          tone: formData.tone,
          nome_empresa: formData.nome_empresa,
          nome_cliente: formData.nome_cliente,
          servico: formData.servico,
          valor: formData.valor,
          prazo: formData.prazo,
          diferenciais: formData.diferenciais,
          problema: formData.problema,
          conteudo: content,
        })
        .select()
        .single();

      if (dbError) throw dbError;

      router.push(`/dashboard/proposta/${data.id}`);
      router.refresh();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Ocorreu um erro inesperado.";

      setError(message);
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl animate-fade-up">
      <div className="mb-8 border-b border-[var(--border)] pb-6">
        <span className="mb-2 block text-xs font-extrabold uppercase text-[var(--accent)]">Briefing</span>
        <h1 className="text-3xl font-extrabold">Nova Proposta</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)]">
          Preencha apenas o essencial. O texto gerado fica disponível para revisão antes de salvar ou exportar.
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-lg border border-[var(--danger)] bg-[rgba(248,113,113,0.1)] p-4 text-sm text-[var(--danger)]">
          {error}
        </div>
      )}

      {generationSource && generationSource !== "gemini" && (
        <div className="mb-6 rounded-lg border border-[var(--border)] bg-[rgba(32,199,178,0.08)] p-4 text-sm text-[var(--accent)]">
          Proposta criada com o gerador local gratuito. Você pode revisar e ajustar o texto antes de enviar.
        </div>
      )}

      <form onSubmit={handleSubmit} className="card flex flex-col gap-7">
        <div>
          <h2 className="mb-1 text-base font-extrabold">Identificação</h2>
          <p className="text-sm text-[var(--muted)]">Quem envia a proposta e quem vai recebê-la.</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="label" htmlFor="template_niche">Template por nicho</label>
            <select
              id="template_niche"
              name="template_niche"
              className="input"
              value={formData.template_niche}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  template_niche: e.target.value as ProposalFormData["template_niche"],
                }))
              }
            >
              {PROPOSAL_NICHES.map((niche) => (
                <option key={niche.id} value={niche.id}>
                  {niche.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="tone">Tom da proposta</label>
            <select
              id="tone"
              name="tone"
              className="input"
              value={formData.tone}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  tone: e.target.value as ProposalFormData["tone"],
                }))
              }
            >
              {PROPOSAL_TONES.map((tone) => (
                <option key={tone.id} value={tone.id}>
                  {tone.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="label" htmlFor="nome_empresa">Sua Empresa / Seu Nome</label>
            <input
              id="nome_empresa"
              name="nome_empresa"
              type="text"
              className="input"
              placeholder="Ex: Agência Pixel, João Silva Design"
              value={formData.nome_empresa}
              onChange={handleChange}
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="nome_cliente">Nome do Cliente / Empresa Cliente</label>
            <input
              id="nome_cliente"
              name="nome_cliente"
              type="text"
              className="input"
              placeholder="Ex: Dr. Roberto, Restaurante Sabor"
              value={formData.nome_cliente}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="border-t border-[var(--border)] pt-7">
          <h2 className="mb-1 text-base font-extrabold">Escopo comercial</h2>
          <p className="mb-4 text-sm text-[var(--muted)]">Defina a entrega, o investimento e o prazo com clareza.</p>
          <label className="label" htmlFor="servico">Serviço a ser Prestado</label>
          <input
            id="servico"
            name="servico"
            type="text"
            className="input"
            placeholder="Ex: Desenvolvimento de Site Institucional + Identidade Visual"
            value={formData.servico}
            onChange={handleChange}
            required
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="label" htmlFor="valor">Valor do Investimento</label>
            <input
              id="valor"
              name="valor"
              type="text"
              className="input"
              placeholder="Ex: R$ 4.500,00 ou R$ 1.200/mês"
              value={formData.valor}
              onChange={handleChange}
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="prazo">Prazo de Entrega</label>
            <input
              id="prazo"
              name="prazo"
              type="text"
              className="input"
              placeholder="Ex: 30 dias úteis, 3 semanas"
              value={formData.prazo}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="border-t border-[var(--border)] pt-7">
          <h2 className="mb-1 text-base font-extrabold">Contexto da decisão</h2>
          <p className="mb-4 text-sm text-[var(--muted)]">A IA usa estes campos para escrever uma proposta mais consultiva.</p>
          <label className="label" htmlFor="problema">Problema do Cliente que você vai resolver</label>
          <textarea
            id="problema"
            name="problema"
            className="input min-h-[100px]"
            placeholder="Qual é a dor atual do cliente? Ex: Não tem presença online, site atual é lento e não gera vendas."
            value={formData.problema}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label className="label" htmlFor="diferenciais">Seus Diferenciais / Metodologia (Opcional)</label>
          <textarea
            id="diferenciais"
            name="diferenciais"
            className="input min-h-[100px]"
            placeholder="Por que ele deve fechar com você? Ex: Suporte diário por WhatsApp, entrega 100% no prazo, mais de 50 projetos realizados."
            value={formData.diferenciais}
            onChange={handleChange}
          />
        </div>

        <div className="mt-2 flex flex-col-reverse gap-3 border-t border-[var(--border)] pt-6 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => router.push("/dashboard")}
            className="btn-outline"
            disabled={loading}
          >
            Cancelar
          </button>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? (
              <>
                <span className="spinner" />
                Gerando proposta com IA...
              </>
            ) : (
              "Gerar Proposta"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
