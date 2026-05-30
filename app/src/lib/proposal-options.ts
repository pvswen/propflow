import type { ProposalNiche, ProposalTone } from "@/lib/types";

export const PROPOSAL_NICHES: Array<{
  id: ProposalNiche;
  label: string;
  description: string;
}> = [
  {
    id: "general",
    label: "Geral B2B",
    description: "Serviços profissionais, consultorias e projetos sob medida.",
  },
  {
    id: "marketing",
    label: "Marketing Digital",
    description: "Campanhas, funis, mídia paga, SEO e performance.",
  },
  {
    id: "web",
    label: "Sites e Sistemas",
    description: "Websites, landing pages, apps e automações.",
  },
  {
    id: "design",
    label: "Design e Branding",
    description: "Identidade visual, peças gráficas e direção de marca.",
  },
  {
    id: "consulting",
    label: "Consultoria",
    description: "Diagnóstico, estratégia, processos e acompanhamento.",
  },
  {
    id: "social_media",
    label: "Social Media",
    description: "Conteúdo, calendário editorial, gestão e crescimento.",
  },
  {
    id: "photo_video",
    label: "Foto e Vídeo",
    description: "Captação, edição, cobertura de eventos e produção.",
  },
];

export const PROPOSAL_TONES: Array<{
  id: ProposalTone;
  label: string;
  description: string;
}> = [
  {
    id: "consultivo",
    label: "Consultivo",
    description: "Equilibrado, estratégico e bom para a maioria dos casos.",
  },
  {
    id: "direto",
    label: "Direto",
    description: "Mais objetivo, com menos floreio e foco em decisão.",
  },
  {
    id: "premium",
    label: "Premium",
    description: "Mais sofisticado, indicado para propostas de maior valor.",
  },
  {
    id: "tecnico",
    label: "Técnico",
    description: "Mais detalhado, com escopo e metodologia em evidência.",
  },
  {
    id: "enxuto",
    label: "Enxuto",
    description: "Versão curta para propostas simples ou já conversadas.",
  },
];

export function getNicheLabel(niche: ProposalNiche) {
  return PROPOSAL_NICHES.find((item) => item.id === niche)?.label || "Geral B2B";
}

export function getToneLabel(tone: ProposalTone) {
  return PROPOSAL_TONES.find((item) => item.id === tone)?.label || "Consultivo";
}
