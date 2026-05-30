export interface Proposal {
  id: string;
  user_id: string;
  status: ProposalStatus;
  template_niche: ProposalNiche;
  tone: ProposalTone;
  nome_empresa: string;
  nome_cliente: string;
  servico: string;
  valor: string;
  prazo: string;
  diferenciais: string;
  problema: string;
  conteudo: string;
  share_token: string | null;
  share_enabled: boolean;
  view_count: number;
  last_viewed_at: string | null;
  approved_at: string | null;
  approved_by_name: string | null;
  approved_by_email: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProposalFormData {
  template_niche: ProposalNiche;
  tone: ProposalTone;
  nome_empresa: string;
  nome_cliente: string;
  servico: string;
  valor: string;
  prazo: string;
  diferenciais: string;
  problema: string;
}

export type ProposalStatus =
  | "draft"
  | "sent"
  | "viewed"
  | "approved"
  | "rejected";

export type ProposalNiche =
  | "general"
  | "marketing"
  | "web"
  | "design"
  | "consulting"
  | "social_media"
  | "photo_video";

export type ProposalTone =
  | "consultivo"
  | "direto"
  | "premium"
  | "tecnico"
  | "enxuto";

export interface CompanyProfile {
  id: string;
  user_id: string;
  company_name: string;
  contact_name: string;
  signature: string;
  default_differentials: string;
  default_terms: string;
  brand_primary: string;
  brand_accent: string;
  created_at: string;
  updated_at: string;
}
