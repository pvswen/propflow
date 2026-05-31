import type { ProposalFormData, ProposalNiche, ProposalTone } from "@/lib/types";
import { getNicheLabel } from "@/lib/proposal-options";

type GenerationInput = ProposalFormData & {
  signature?: string;
  defaultTerms?: string;
};

const nicheScopes: Record<ProposalNiche, string[]> = {
  general: [
    "levantamento de requisitos e alinhamento de objetivos",
    "execução do serviço com acompanhamento periódico",
    "entrega final com revisão e ajustes combinados",
  ],
  marketing: [
    "levantamento dos canais atuais e oportunidades de aquisição",
    "estruturação de campanha, conteúdo ou otimizações de performance",
    "acompanhamento de indicadores e recomendações de melhoria",
  ],
  web: [
    "planejamento da arquitetura, experiência do usuário e conteúdo",
    "desenvolvimento responsivo com boas práticas de carregamento",
    "publicação, testes finais e orientação para uso",
  ],
  design: [
    "imersão no posicionamento e referências visuais da marca",
    "criação das peças ou identidade com critérios de consistência",
    "entrega dos arquivos finais organizados para uso",
  ],
  consulting: [
    "levantamento inicial e definição dos pontos críticos",
    "plano de ação com prioridades, responsáveis e próximos passos",
    "acompanhamento consultivo para apoiar a implementação",
  ],
  social_media: [
    "definição de linha editorial e pilares de conteúdo",
    "planejamento de calendário e produção das publicações",
    "leitura de resultados e ajustes de comunicação",
  ],
  photo_video: [
    "planejamento de captação, roteiro ou briefing visual",
    "produção das imagens ou vídeos conforme escopo aprovado",
    "edição, tratamento e entrega dos arquivos finais",
  ],
};

const toneDirectives: Record<ProposalTone, string> = {
  consultivo: "tom consultivo, claro e equilibrado",
  direto: "tom objetivo, sem rodeios e orientado à decisão",
  premium: "tom sofisticado, confiante e adequado a projetos de alto valor",
  tecnico: "tom detalhado, com escopo, processo e critérios bem definidos",
  enxuto: "tom conciso, mantendo apenas o essencial para aprovação",
};

const generatedMarkerPattern =
  /\b(?:gerado\s+(?:via|por|com)|criado\s+(?:via|por|com)|produzido\s+(?:via|por|com)|como\s+(?:uma?\s+)?ia|inteligência artificial|gemini|chatgpt)\b/i;
const duplicatedHeaderPattern =
  /^\s*(?:\*\*)?(?:para|de|data|assunto)\s*:\s*.*(?:\*\*)?\s*$/i;
const placeholderPattern =
  /\[(?:[^\]]*\b(?:seu|sua|telefone|e-?mail|site|nome|cargo|assinatura|data|preencher|inserir)\b[^\]]*)\]/gi;
const placeholderLinePattern =
  /^\s*(?:[-*]\s*)?\[(?:[^\]]*\b(?:seu|sua|telefone|e-?mail|site|nome|cargo|assinatura|data|preencher|inserir)\b[^\]]*)\]\s*$/i;
const placeholderArtifactLinePattern = /^\s*(?:[|,;./-]\s*)+$/;
const manualAcceptanceStartPattern =
  /^\s*(?:#{1,6}\s*)?aceite da proposta\s*$/i;
const manualAcceptanceLinePattern =
  /^\s*(?:nome completo|cargo|assinatura|data)\s*:\s*$/i;
const horizontalRulePattern = /^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/;

function bulletList(items: string[]) {
  return items.map((item) => `- ${item}`).join("\n");
}

function splitList(value: string) {
  return value
    .split(/\n|;/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function trimFinalPunctuation(value: string) {
  return value.trim().replace(/[.!?]+$/g, "");
}

export function sanitizeProposalContent(content: string) {
  const text = content
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/\bApós nossa análise e conversas\b/gi, "Com base nas informações fornecidas")
    .replace(/\bO custo da in[eé]rcia\s+(?:é|e)\s+claro\s*:?\s*/gi, "")
    .replace(/\bcusto da in[eé]rcia\b/gi, "impacto de manter o cenário atual")
    .replace(/\bRetorno sobre Investimento\s*\(ROI\)/gi, "clareza sobre o investimento")
    .replace(/\bROI\b/g, "resultado do projeto")
    .replace(/\bferramenta estratégica\b/gi, "estrutura de apoio")
    .replace(/\buma parceria estratégica\b/gi, "um novo projeto")
    .replace(/\bparceria estratégica\b/gi, "início do projeto")
    .replace(/\bA solução proposta\b/gi, "O escopo proposto")
    .replace(/\bsolução proposta\b/gi, "escopo proposto")
    .replace(/\bsolução será conduzida\b/gi, "trabalho será conduzido")
    .replace(/\btrará um retorno significativo\b/gi, "deixará a comunicação mais organizada")
    .replace(placeholderPattern, "");

  const cleanedLines: string[] = [];
  let skippingAcceptance = false;

  for (const line of text.split("\n")) {
    const trimmed = line.trim();

    if (manualAcceptanceStartPattern.test(trimmed)) {
      skippingAcceptance = true;
      continue;
    }

    if (skippingAcceptance) {
      if (/^#{1,6}\s+\S/.test(trimmed) && !/aceite/i.test(trimmed)) {
        skippingAcceptance = false;
      } else {
        continue;
      }
    }

    if (
      generatedMarkerPattern.test(trimmed) ||
      duplicatedHeaderPattern.test(trimmed) ||
      placeholderLinePattern.test(trimmed) ||
      placeholderArtifactLinePattern.test(trimmed) ||
      horizontalRulePattern.test(trimmed) ||
      manualAcceptanceLinePattern.test(trimmed)
    ) {
      continue;
    }

    cleanedLines.push(line.trimEnd());
  }

  return cleanedLines
    .join("\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function buildProposalPrompt(data: GenerationInput) {
  return `Redija uma proposta comercial em português brasileiro, com ${toneDirectives[data.tone]}.
Use apenas as informações fornecidas abaixo. Não invente reuniões, análises, conversas, datas, cargos, equipe, telefone, e-mail, site, métricas, retorno financeiro ou resultados.

Dados confirmados:
- Nicho/template: ${getNicheLabel(data.template_niche)}
- Empresa emitente: ${data.nome_empresa}
- Cliente destinatário: ${data.nome_cliente}
- Serviço: ${data.servico}
- Valor: ${data.valor}
- Prazo: ${data.prazo}
- Diferenciais: ${data.diferenciais || "Atendimento próximo, organização de entrega e compromisso com prazos."}
- Contexto/problema informado: ${data.problema}
- Termos comerciais: ${data.defaultTerms || "Condições finais podem ser ajustadas em comum acordo antes do início."}
- Assinatura: ${data.signature || `Atenciosamente, ${data.nome_empresa}`}

Diretrizes obrigatórias:
1. Não mencione IA, Gemini, ChatGPT, PropFlow, automação, ferramenta geradora ou origem do texto.
2. Não use expressões de copywriting genéricas como "custo da inércia", "ROI", "engenharia de valor", "parceria estratégica", "ferramenta estratégica" ou promessas absolutas.
3. Não crie cabeçalhos duplicados como PARA, DE, DATA ou ASSUNTO.
4. Não crie bloco manual de aceite com campos de assinatura, nome, cargo ou data.
5. Escreva como uma proposta real enviada por um prestador de serviço: clara, específica, profissional e sem exageros.
6. Use Markdown simples, com títulos # e ## e listas apenas quando ajudarem a leitura.

Use esta estrutura:
# Proposta comercial
## Contexto do projeto
## Escopo
## Como será conduzido
## Prazo e investimento
## Próximos passos`;
}

export function generateLocalProposal(data: GenerationInput) {
  const scopes = nicheScopes[data.template_niche] || nicheScopes.general;
  const service = trimFinalPunctuation(data.servico);
  const problem = trimFinalPunctuation(data.problema);
  const differentials = splitList(
    data.diferenciais ||
      "Atendimento próximo; processo organizado; comunicação clara durante o projeto"
  );
  const terms =
    data.defaultTerms ||
    "A proposta considera o escopo descrito acima. Ajustes relevantes de escopo, prazos ou entregáveis serão combinados previamente entre as partes.";
  const signature =
    data.signature ||
    `Atenciosamente,\n${data.nome_empresa}`;

  const proposal = `# Proposta comercial

Prezado(a),

A ${data.nome_empresa} apresenta esta proposta para ${data.nome_cliente}, referente a ${service}.

## Contexto do projeto

Com base nas informações fornecidas, o ponto central a resolver é: **${problem}**.

A proposta abaixo organiza o escopo, o prazo e as condições comerciais para que o trabalho comece com expectativas claras entre as partes.

## Escopo

O escopo inicial contempla:

${bulletList(scopes)}

Essas entregas podem ser ajustadas antes do início caso surjam necessidades específicas de ${data.nome_cliente}.

## Como será conduzido

O trabalho será conduzido com ${toneDirectives[data.tone]}, mantendo alinhamentos objetivos ao longo das etapas.

Diferenciais considerados para este projeto:

${bulletList(differentials)}

## Prazo e investimento

Prazo estimado: **${data.prazo}**.

Investimento: **${data.valor}**.

Esse valor considera o planejamento, a execução e a entrega do serviço descrito nesta proposta.

${terms}

## Próximos passos

Para iniciar, confirme a aprovação da proposta e envie os materiais necessários para o começo do projeto. Em seguida, a ${data.nome_empresa} organiza o cronograma de início e os pontos de acompanhamento.

${signature}`;

  if (data.tone === "enxuto") {
    return sanitizeProposalContent(
      proposal.replace(
        /\nA proposta abaixo organiza[\s\S]*?## Escopo/,
        "\n## Escopo"
      )
    );
  }

  return sanitizeProposalContent(proposal);
}
