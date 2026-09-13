"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { CompanyProfile, ProposalFormData } from "@/lib/types";
import { PROPOSAL_NICHES, PROPOSAL_TONES } from "@/lib/proposal-options";

type SupabaseSaveError = {
  code?: string;
  details?: string | null;
  hint?: string | null;
  message?: string;
};

function formatProposalSaveError(error: SupabaseSaveError) {
  const rawMessage = [
    error.code,
    error.message,
    error.details,
    error.hint,
  ]
    .filter(Boolean)
    .join(" ");

  if (
    error.code === "42703" ||
    error.code === "PGRST204" ||
    rawMessage.includes("does not exist") ||
    rawMessage.includes("schema cache")
  ) {
    return "O banco do Supabase está com o schema antigo. Rode a migração supabase-migration-proposals-v2.sql no SQL Editor do Supabase e tente gerar novamente.";
  }

  if (error.code === "42501") {
    return "Sem permissão para salvar a proposta. Confira se as políticas RLS do Supabase foram aplicadas.";
  }

  if (error.code === "23502") {
    return "O Supabase recusou o salvamento porque existe uma coluna obrigatória sem valor. Revise o schema e os campos preenchidos.";
  }

  return error.message || "Erro ao salvar proposta no Supabase.";
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message;
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }

  return "Ocorreu um erro inesperado.";
}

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
        diferenciais: prev.diferenciais || data.default_differentials || "",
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

  function handleFillExample(type: "design" | "dev" | "marketing") {
    const examples: Record<"design" | "dev" | "marketing", Partial<ProposalFormData>> = {
      design: {
        template_niche: "design",
        tone: "consultivo",
        nome_empresa: formData.nome_empresa || "Estúdio Horizon Design",
        nome_cliente: "Cafeteria Grão Real",
        servico: "Redesign de Identidade Visual e Cardápios Digitais",
        valor: "R$ 4.800,00",
        prazo: "15 dias úteis",
        diferenciais: "Manual de identidade completo, arquivos em alta para impressão e assets para redes sociais.",
        problema: "A marca atual transmite aspecto amador e não gera conexão com o público jovem e corporativo da nova unidade.",
      },
      dev: {
        template_niche: "web",
        tone: "tecnico",
        nome_empresa: formData.nome_empresa || "ByteCraft Soluções Digitais",
        nome_cliente: "LogiTech Distribuidora",
        servico: "Desenvolvimento de Plataforma Web de Rastreamento de Cargas",
        valor: "R$ 14.500,00",
        prazo: "45 dias corridos",
        diferenciais: "Arquitetura serverless escalável em Next.js e Supabase, sincronização em tempo real e painel responsivo.",
        problema: "Os clientes da distribuidora precisam ligar diariamente para saber o status dos pedidos por falta de consulta online.",
      },
      marketing: {
        template_niche: "marketing",
        tone: "direto",
        nome_empresa: formData.nome_empresa || "Impulso Growth Marketing",
        nome_cliente: "Clínica Vida & Saúde",
        servico: "Gestão de Tráfego Pago e Otimização de Conversão no WhatsApp",
        valor: "R$ 3.200,00 / mês",
        prazo: "Início imediato (contrato trimestral)",
        diferenciais: "Relatórios semanais de ROI, testes A/B de criativos e suporte direto com especialista.",
        problema: "A clínica possui agenda ociosa nas terças e quintas e depende exclusivamente de indicações locais.",
      },
    };

    setFormData((prev) => ({
      ...prev,
      ...examples[type],
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setGenerationSource("");
    setLoading(true);

    try {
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

      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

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

      if (dbError) {
        console.error("Erro ao salvar proposta no Supabase:", dbError);
        throw new Error(formatProposalSaveError(dbError));
      }

      router.push(`/dashboard/proposta/${data.id}`);
      router.refresh();
    } catch (err: unknown) {
      setError(getErrorMessage(err));
      setLoading(false);
    }
  }

  const requiredFields = [
    formData.nome_empresa,
    formData.nome_cliente,
    formData.servico,
    formData.valor,
    formData.prazo,
    formData.problema,
  ];
  const completedRequired = requiredFields.filter(
    (value) => value.trim().length > 0
  ).length;
  const completion = Math.round((completedRequired / requiredFields.length) * 100);

  return (
    <div className="mx-auto max-w-6xl animate-fade-up">
      <div className="mb-6 border-b border-[var(--border)] pb-5 sm:mb-8 sm:pb-6">
        <span className="mb-2 block text-xs font-extrabold uppercase text-[var(--accent)]">
          Briefing da proposta
        </span>
        <h1 className="text-2xl font-extrabold sm:text-3xl">Nova proposta</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)]">
          Preencha os dados comerciais essenciais. O PropFlow gera uma base
          editável para revisão, exportação em PDF e compartilhamento.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--subtle-bg)] p-3">
          <span className="text-xs font-extrabold uppercase text-[var(--muted)]">
            Preenchimento rápido:
          </span>
          <button
            type="button"
            onClick={() => handleFillExample("design")}
            className="rounded-lg border border-[var(--border)] bg-[var(--card-bg)] px-3 py-1.5 text-xs font-bold text-[var(--accent)] transition-all hover:border-[var(--accent)] hover:shadow-sm"
          >
            ✦ Exemplo Design
          </button>
          <button
            type="button"
            onClick={() => handleFillExample("dev")}
            className="rounded-lg border border-[var(--border)] bg-[var(--card-bg)] px-3 py-1.5 text-xs font-bold text-[var(--sky)] transition-all hover:border-[var(--sky)] hover:shadow-sm"
          >
            ✦ Exemplo Dev Software
          </button>
          <button
            type="button"
            onClick={() => handleFillExample("marketing")}
            className="rounded-lg border border-[var(--border)] bg-[var(--card-bg)] px-3 py-1.5 text-xs font-bold text-[var(--mint)] transition-all hover:border-[var(--mint)] hover:shadow-sm"
          >
            ✦ Exemplo Marketing
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-lg border border-[var(--danger)] bg-[rgba(248,113,113,0.1)] p-4 text-sm text-[var(--danger)]">
          {error}
        </div>
      )}

      {generationSource && generationSource !== "gemini" && (
        <div className="mb-6 rounded-lg border border-[rgba(64,217,168,0.35)] bg-[rgba(64,217,168,0.08)] p-4 text-sm leading-6 text-[var(--mint)]">
          Proposta criada com o gerador local gratuito. Revise o texto antes de
          enviar ao cliente.
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <form onSubmit={handleSubmit} className="card flex flex-col gap-6 p-0">
          <section className="border-b border-[var(--border)] p-5 sm:p-6">
            <div className="mb-5">
              <h2 className="text-base font-extrabold">Direção do texto</h2>
              <p className="mt-1 text-sm leading-6 text-[var(--muted)]">
                Defina o nicho e o tom para orientar a estrutura da proposta.
              </p>
            </div>

            <div className="grid gap-5">
              <div>
                <span className="label" id="template_niche_label">
                  Template por nicho
                </span>
                <div
                  aria-labelledby="template_niche_label"
                  className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3"
                  role="radiogroup"
                >
                  {PROPOSAL_NICHES.map((niche) => (
                    <button
                      key={niche.id}
                      type="button"
                      aria-pressed={formData.template_niche === niche.id}
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          template_niche: niche.id,
                        }))
                      }
                      className={`min-h-[86px] rounded-lg border p-3 text-left transition-colors ${
                        formData.template_niche === niche.id
                          ? "border-[var(--accent)] bg-[rgba(32,199,178,0.12)] text-[var(--white)]"
                          : "border-[var(--border)] bg-[var(--subtle-bg)] text-[var(--muted)] hover:border-[rgba(110,168,254,0.42)] hover:bg-[var(--subtle-bg-hover)] hover:text-[var(--white)]"
                      }`}
                    >
                      <span className="block text-sm font-extrabold">
                        {niche.label}
                      </span>
                      <span className="mt-1 block text-xs leading-5">
                        {niche.description}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="label" id="tone_label">
                  Tom da proposta
                </span>
                <div
                  aria-labelledby="tone_label"
                  className="grid gap-2 sm:grid-cols-2 xl:grid-cols-5"
                  role="radiogroup"
                >
                  {PROPOSAL_TONES.map((tone) => (
                    <button
                      key={tone.id}
                      type="button"
                      aria-pressed={formData.tone === tone.id}
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          tone: tone.id,
                        }))
                      }
                      className={`min-h-[74px] rounded-lg border p-3 text-left transition-colors ${
                        formData.tone === tone.id
                          ? "border-[var(--sky)] bg-[rgba(47,111,237,0.18)] text-[var(--white)]"
                          : "border-[var(--border)] bg-[var(--subtle-bg)] text-[var(--muted)] hover:border-[rgba(110,168,254,0.42)] hover:bg-[var(--subtle-bg-hover)] hover:text-[var(--white)]"
                      }`}
                    >
                      <span className="block text-sm font-extrabold">
                        {tone.label}
                      </span>
                      <span className="mt-1 block text-xs leading-5">
                        {tone.description}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className="border-b border-[var(--border)] p-5 sm:p-6">
            <div className="mb-5">
              <h2 className="text-base font-extrabold">Identificação</h2>
              <p className="mt-1 text-sm leading-6 text-[var(--muted)]">
                Informe quem envia e quem receberá a proposta.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="label" htmlFor="nome_empresa">
                  Sua empresa ou nome
                </label>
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
                <label className="label" htmlFor="nome_cliente">
                  Cliente ou empresa cliente
                </label>
                <input
                  id="nome_cliente"
                  name="nome_cliente"
                  type="text"
                  className="input"
                  placeholder="Ex: Restaurante Sabor"
                  value={formData.nome_cliente}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </section>

          <section className="border-b border-[var(--border)] p-5 sm:p-6">
            <div className="mb-5">
              <h2 className="text-base font-extrabold">Escopo comercial</h2>
              <p className="mt-1 text-sm leading-6 text-[var(--muted)]">
                Descreva a entrega, o investimento e o prazo com precisão.
              </p>
            </div>

            <div className="grid gap-4">
              <div>
                <label className="label" htmlFor="servico">
                  Serviço a ser prestado
                </label>
                <input
                  id="servico"
                  name="servico"
                  type="text"
                  className="input"
                  placeholder="Ex: Desenvolvimento de site institucional"
                  value={formData.servico}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="label" htmlFor="valor">
                    Valor do investimento
                  </label>
                  <input
                    id="valor"
                    name="valor"
                    type="text"
                    className="input"
                    placeholder="Ex: R$ 4.500,00"
                    value={formData.valor}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div>
                  <label className="label" htmlFor="prazo">
                    Prazo de entrega
                  </label>
                  <input
                    id="prazo"
                    name="prazo"
                    type="text"
                    className="input"
                    placeholder="Ex: 30 dias úteis"
                    value={formData.prazo}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
            </div>
          </section>

          <section className="p-5 sm:p-6">
            <div className="mb-5">
              <h2 className="text-base font-extrabold">Contexto da decisão</h2>
              <p className="mt-1 text-sm leading-6 text-[var(--muted)]">
                Explique o problema que será resolvido e os diferenciais do
                prestador.
              </p>
            </div>

            <div className="grid gap-4">
              <div>
                <label className="label" htmlFor="problema">
                  Problema do cliente
                </label>
                <textarea
                  id="problema"
                  name="problema"
                  className="input min-h-[120px]"
                  placeholder="Ex: O site atual é lento, não gera contatos qualificados e dificulta a apresentação da empresa."
                  value={formData.problema}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label className="label" htmlFor="diferenciais">
                  Diferenciais ou metodologia
                </label>
                <textarea
                  id="diferenciais"
                  name="diferenciais"
                  className="input min-h-[120px]"
                  placeholder="Ex: Validações semanais, suporte próximo, experiência no segmento e entrega por etapas."
                  value={formData.diferenciais}
                  onChange={handleChange}
                />
              </div>
            </div>
          </section>

          <div className="flex flex-col-reverse gap-3 border-t border-[var(--border)] bg-[var(--subtle-bg)] p-5 sm:flex-row sm:justify-end sm:p-6">
            <button
              type="button"
              onClick={() => router.push("/dashboard")}
              className="btn-outline w-full sm:w-auto"
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn-primary w-full sm:w-auto"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner" />
                  Gerando proposta...
                </>
              ) : (
                "Gerar proposta"
              )}
            </button>
          </div>
        </form>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-32 lg:self-start">
          <div className="card border-[rgba(32,199,178,0.28)] bg-[rgba(32,199,178,0.06)]">
            <h2 className="text-base font-extrabold">Progresso do briefing</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              Campos obrigatórios preenchidos para gerar uma proposta completa.
            </p>

            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between text-xs font-extrabold uppercase text-[var(--muted)]">
                <span>{completedRequired} de {requiredFields.length} campos</span>
                <span>{completion}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded bg-[var(--surface-2)]">
                <div
                  className="h-full rounded bg-[var(--accent)]"
                  style={{ width: `${completion}%` }}
                />
              </div>
            </div>
          </div>

          <div className="card">
            <h2 className="text-base font-extrabold">O que será gerado</h2>
            <div className="mt-4 grid gap-3 text-sm leading-6 text-[var(--muted)]">
              {[
                "Apresentação e diagnóstico",
                "Solução proposta e escopo",
                "Diferenciais e metodologia",
                "Cronograma, investimento e aceite",
              ].map((item) => (
                <div
                  key={item}
                  className="flex gap-3 rounded border border-[var(--border)] bg-[var(--subtle-bg)] p-3"
                >
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[var(--accent)]" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-[var(--border)] bg-[var(--subtle-bg)] p-4 text-xs leading-5 text-[var(--muted)]">
            {profile ? (
              <>
                Perfil carregado. Nome da empresa, diferenciais, termos e
                assinatura podem ser reutilizados automaticamente.
              </>
            ) : (
              <>
                Complete o perfil comercial para reaproveitar empresa,
                diferenciais, termos e assinatura nas próximas propostas.
              </>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
