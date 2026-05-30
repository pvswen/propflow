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

  function updateField(
    field: keyof ProfileForm,
    value: string
  ) {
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

      if (profileId) {
        const { error: updateError } = await supabase
          .from("company_profiles")
          .update(form)
          .eq("id", profileId);

        if (updateError) throw updateError;
      } else {
        const { data, error: insertError } = await supabase
          .from("company_profiles")
          .insert({ ...form, user_id: user.id })
          .select("id")
          .single();

        if (insertError) throw insertError;
        setProfileId(data.id);
      }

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

  return (
    <div className="mx-auto max-w-4xl animate-fade-up">
      <div className="mb-8 border-b border-[var(--border)] pb-6">
        <span className="mb-2 block text-xs font-extrabold uppercase text-[var(--accent)]">Configuração</span>
        <h1 className="text-3xl font-extrabold">Perfil da Empresa</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)]">
          Salve dados recorrentes para acelerar novas propostas sem depender de APIs pagas.
        </p>
      </div>

      {feedback && (
        <div className="mb-6 rounded-lg border border-[var(--accent)] bg-[rgba(32,199,178,0.08)] p-4 text-sm text-[var(--accent)]">
          {feedback}
        </div>
      )}

      {error && (
        <div className="mb-6 rounded-lg border border-[var(--danger)] bg-[rgba(248,113,113,0.1)] p-4 text-sm text-[var(--danger)]">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="card flex flex-col gap-7">
        <div>
          <h2 className="mb-1 text-base font-extrabold">Dados de apresentação</h2>
          <p className="text-sm text-[var(--muted)]">Usados como padrão ao criar novas propostas.</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="label" htmlFor="company_name">Nome da empresa</label>
            <input
              id="company_name"
              className="input"
              value={form.company_name}
              onChange={(e) => updateField("company_name", e.target.value)}
              placeholder="Ex: Agência Pixel Digital"
            />
          </div>
          <div>
            <label className="label" htmlFor="contact_name">Responsável</label>
            <input
              id="contact_name"
              className="input"
              value={form.contact_name}
              onChange={(e) => updateField("contact_name", e.target.value)}
              placeholder="Ex: Pedro Silva"
            />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="label" htmlFor="brand_primary">Cor do Prop</label>
            <input
              id="brand_primary"
              type="color"
              className="input h-12 p-2"
              value={form.brand_primary}
              onChange={(e) => updateField("brand_primary", e.target.value)}
            />
          </div>
          <div>
            <label className="label" htmlFor="brand_accent">Cor do Flow</label>
            <input
              id="brand_accent"
              type="color"
              className="input h-12 p-2"
              value={form.brand_accent}
              onChange={(e) => updateField("brand_accent", e.target.value)}
            />
          </div>
        </div>

        <div className="border-t border-[var(--border)] pt-7">
          <label className="label" htmlFor="default_differentials">Diferenciais padrão</label>
          <textarea
            id="default_differentials"
            className="input min-h-[110px]"
            value={form.default_differentials}
            onChange={(e) => updateField("default_differentials", e.target.value)}
            placeholder="Ex: Suporte próximo; entrega no prazo; experiência com negócios locais."
          />
        </div>

        <div>
          <label className="label" htmlFor="default_terms">Termos comerciais padrão</label>
          <textarea
            id="default_terms"
            className="input min-h-[110px]"
            value={form.default_terms}
            onChange={(e) => updateField("default_terms", e.target.value)}
            placeholder="Ex: Condições de pagamento, validade da proposta e ajustes de escopo."
          />
        </div>

        <div>
          <label className="label" htmlFor="signature">Assinatura padrão</label>
          <textarea
            id="signature"
            className="input min-h-[90px]"
            value={form.signature}
            onChange={(e) => updateField("signature", e.target.value)}
            placeholder="Atenciosamente,&#10;Sua Empresa"
          />
        </div>

        <div className="flex justify-end border-t border-[var(--border)] pt-6">
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? <span className="spinner" /> : "Salvar perfil"}
          </button>
        </div>
      </form>
    </div>
  );
}
