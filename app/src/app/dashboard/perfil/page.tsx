"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { CompanyProfile } from "@/lib/types";

type ProfileForm = Pick<
  CompanyProfile,
  | "company_name"
  | "contact_name"
  | "signature"
  | "default_differentials"
  | "default_terms"
  | "brand_primary"
  | "brand_accent"
>;

const emptyProfile: ProfileForm = {
  company_name: "",
  contact_name: "",
  signature: "",
  default_differentials: "",
  default_terms: "",
  brand_primary: "#3B4254",
  brand_accent: "#2D7DD2",
};

function normalizeHex(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return "#000000";
  return trimmed.startsWith("#") ? trimmed : `#${trimmed}`;
}

function toColorInputValue(value: string) {
  const normalized = normalizeHex(value);
  return /^#[0-9A-Fa-f]{6}$/.test(normalized) ? normalized : "#000000";
}

export default function PerfilPage() {
  const [form, setForm] = useState<ProfileForm>(emptyProfile);
  const [profileId, setProfileId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProfile() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setLoading(false);
        return;
      }

      const { data } = await supabase
        .from("company_profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (data) {
        setProfileId(data.id);
        setForm({
          company_name: data.company_name || "",
          contact_name: data.contact_name || "",
          signature: data.signature || "",
          default_differentials: data.default_differentials || "",
          default_terms: data.default_terms || "",
          brand_primary: data.brand_primary || "#3B4254",
          brand_accent: data.brand_accent || "#2D7DD2",
        });
      }

      setLoading(false);
    }

    loadProfile();
  }, []);

  function updateField(field: keyof ProfileForm, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback("");
    setError("");

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) throw new Error("Usuário não autenticado.");

      const payload = {
        ...form,
        brand_primary: normalizeHex(form.brand_primary),
        brand_accent: normalizeHex(form.brand_accent),
      };

      if (profileId) {
        const { error: updateError } = await supabase
          .from("company_profiles")
          .update(payload)
          .eq("id", profileId);

        if (updateError) throw updateError;
      } else {
        const { data, error: insertError } = await supabase
          .from("company_profiles")
          .insert({ ...payload, user_id: user.id })
          .select("id")
          .single();

        if (insertError) throw insertError;
        setProfileId(data.id);
      }

      setForm(payload);
      setFeedback("Perfil salvo com sucesso.");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erro ao salvar perfil.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <span className="spinner" />
      </div>
    );
  }

  const completedFields = [
    form.company_name,
    form.contact_name,
    form.default_differentials,
    form.default_terms,
    form.signature,
  ].filter((value) => value.trim().length > 0).length;

  const profileProgress = Math.round((completedFields / 5) * 100);
  const previewCompany = form.company_name || "Sua empresa";
  const previewContact = form.contact_name || "Responsável comercial";
  const safePrimary = normalizeHex(form.brand_primary);
  const safeAccent = normalizeHex(form.brand_accent);
  const primaryColorInput = toColorInputValue(form.brand_primary);
  const accentColorInput = toColorInputValue(form.brand_accent);

  return (
    <div className="mx-auto max-w-6xl animate-fade-up">
      <div className="mb-6 border-b border-[var(--border)] pb-5 sm:mb-8 sm:pb-6">
        <span className="mb-2 block text-xs font-extrabold uppercase text-[var(--accent)]">
          Configuração
        </span>
        <h1 className="text-2xl font-extrabold sm:text-3xl">
          Perfil comercial
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)]">
          Defina os dados que serão reaproveitados nas propostas: empresa,
          diferenciais, termos comerciais, assinatura e cores de referência.
        </p>
      </div>

      {feedback && (
        <div className="mb-6 rounded-lg border border-[rgba(64,217,168,0.35)] bg-[rgba(64,217,168,0.08)] p-4 text-sm text-[var(--mint)]">
          {feedback}
        </div>
      )}

      {error && (
        <div className="mb-6 rounded-lg border border-[var(--danger)] bg-[rgba(248,113,113,0.1)] p-4 text-sm text-[var(--danger)]">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <form onSubmit={handleSubmit} className="card flex flex-col gap-0 p-0">
          <section className="border-b border-[var(--border)] p-5 sm:p-6">
            <div className="mb-5">
              <h2 className="text-base font-extrabold">Dados da empresa</h2>
              <p className="mt-1 text-sm leading-6 text-[var(--muted)]">
                Usados para preencher automaticamente o emissor da proposta.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="label" htmlFor="company_name">
                  Nome da empresa
                </label>
                <input
                  id="company_name"
                  className="input"
                  value={form.company_name}
                  onChange={(e) => updateField("company_name", e.target.value)}
                  placeholder="Ex: Agência Pixel Digital"
                />
              </div>
              <div>
                <label className="label" htmlFor="contact_name">
                  Responsável
                </label>
                <input
                  id="contact_name"
                  className="input"
                  value={form.contact_name}
                  onChange={(e) => updateField("contact_name", e.target.value)}
                  placeholder="Ex: Pedro Silva"
                />
              </div>
            </div>
          </section>

          <section className="border-b border-[var(--border)] p-5 sm:p-6">
            <div className="mb-5">
              <h2 className="text-base font-extrabold">Base comercial</h2>
              <p className="mt-1 text-sm leading-6 text-[var(--muted)]">
                Conteúdos recorrentes que ajudam o texto gerado a sair mais
                consistente.
              </p>
            </div>

            <div className="grid gap-4">
              <div>
                <label className="label" htmlFor="default_differentials">
                  Diferenciais padrão
                </label>
                <textarea
                  id="default_differentials"
                  className="input min-h-[120px]"
                  value={form.default_differentials}
                  onChange={(e) =>
                    updateField("default_differentials", e.target.value)
                  }
                  placeholder="Ex: Atendimento próximo, entregas validadas por etapa, experiência com negócios locais."
                />
              </div>

              <div>
                <label className="label" htmlFor="default_terms">
                  Termos comerciais padrão
                </label>
                <textarea
                  id="default_terms"
                  className="input min-h-[120px]"
                  value={form.default_terms}
                  onChange={(e) => updateField("default_terms", e.target.value)}
                  placeholder="Ex: Condições de pagamento, validade da proposta, revisões inclusas e ajustes de escopo."
                />
              </div>

              <div>
                <label className="label" htmlFor="signature">
                  Assinatura padrão
                </label>
                <textarea
                  id="signature"
                  className="input min-h-[90px]"
                  value={form.signature}
                  onChange={(e) => updateField("signature", e.target.value)}
                  placeholder={"Atenciosamente,\nSua Empresa"}
                />
              </div>
            </div>
          </section>

          <section className="p-5 sm:p-6">
            <div className="mb-5">
              <h2 className="text-base font-extrabold">Cores de referência</h2>
              <p className="mt-1 text-sm leading-6 text-[var(--muted)]">
                Mantém o perfil alinhado à identidade visual da empresa.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="label" htmlFor="brand_primary">
                  Cor principal
                </label>
                <div className="flex gap-3">
                  <input
                    id="brand_primary"
                    type="color"
                    className="input h-12 w-16 shrink-0 p-2"
                    value={primaryColorInput}
                    onChange={(e) => updateField("brand_primary", e.target.value)}
                  />
                  <input
                    className="input font-mono"
                    value={form.brand_primary}
                    onChange={(e) => updateField("brand_primary", e.target.value)}
                    aria-label="Hex da cor principal"
                  />
                </div>
              </div>

              <div>
                <label className="label" htmlFor="brand_accent">
                  Cor de destaque
                </label>
                <div className="flex gap-3">
                  <input
                    id="brand_accent"
                    type="color"
                    className="input h-12 w-16 shrink-0 p-2"
                    value={accentColorInput}
                    onChange={(e) => updateField("brand_accent", e.target.value)}
                  />
                  <input
                    className="input font-mono"
                    value={form.brand_accent}
                    onChange={(e) => updateField("brand_accent", e.target.value)}
                    aria-label="Hex da cor de destaque"
                  />
                </div>
              </div>
            </div>
          </section>

          <div className="flex justify-end border-t border-[var(--border)] bg-[rgba(255,255,255,0.02)] p-5 sm:p-6">
            <button
              type="submit"
              className="btn-primary w-full sm:w-auto"
              disabled={saving}
            >
              {saving ? <span className="spinner" /> : "Salvar perfil"}
            </button>
          </div>
        </form>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-32 lg:self-start">
          <div className="card border-[rgba(32,199,178,0.28)] bg-[rgba(32,199,178,0.06)]">
            <h2 className="text-base font-extrabold">Perfil na proposta</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              Nome da empresa e diferenciais entram no briefing. Termos e
              assinatura ajudam a compor o texto final.
            </p>

            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between text-xs font-extrabold uppercase text-[var(--muted)]">
                <span>Preenchimento</span>
                <span>{profileProgress}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded bg-[rgba(255,255,255,0.09)]">
                <div
                  className="h-full rounded bg-[var(--accent)]"
                  style={{ width: `${profileProgress}%` }}
                />
              </div>
            </div>
          </div>

          <div className="card p-0">
            <div className="border-b border-[var(--border)] p-5">
              <span className="text-xs font-extrabold uppercase text-[var(--accent)]">
                Prévia
              </span>
              <h3 className="mt-2 break-words text-xl font-extrabold">
                {previewCompany}
              </h3>
              <p className="mt-1 text-sm text-[var(--muted)]">{previewContact}</p>
            </div>

            <div className="grid gap-3 p-5">
              {[
                ["Principal", safePrimary, primaryColorInput],
                ["Destaque", safeAccent, accentColorInput],
              ].map(([label, value, color]) => (
                <div
                  key={label}
                  className="flex items-center gap-3 rounded border border-[var(--border)] bg-[rgba(255,255,255,0.025)] p-3"
                >
                  <span
                    className="h-9 w-9 shrink-0 rounded border border-white/20"
                    style={{ backgroundColor: color }}
                  />
                  <div className="min-w-0">
                    <span className="block text-xs font-extrabold uppercase text-[var(--muted)]">
                      {label}
                    </span>
                    <span className="block truncate font-mono text-sm font-extrabold text-[var(--white)]">
                      {value}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-[var(--border)] p-5 text-sm leading-6 text-[var(--muted)]">
              {form.signature.trim() ? (
                <p className="whitespace-pre-line">{form.signature}</p>
              ) : (
                <p>Adicione uma assinatura para padronizar o fechamento.</p>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
