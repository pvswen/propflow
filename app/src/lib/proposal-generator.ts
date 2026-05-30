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
    "diagnóstico dos canais atuais e oportunidades de aquisição",
    "estruturação de campanha, conteúdo ou otimizações de performance",
    "acompanhamento de métricas e recomendações de melhoria",
  ],
  web: [
    "planejamento da arquitetura, experiência do usuário e conteúdo",
    "desenvolvimento responsivo com boas práticas de performance",
    "publicação, testes finais e orientação para uso",
  ],
  design: [
    "imersão no posicionamento e referências visuais da marca",
    "criação das peças ou identidade com critérios de consistência",
    "entrega dos arquivos finais organizados para uso",
  ],
  consulting: [
    "diagnóstico inicial e definição dos pontos críticos",
    "plano de ação com prioridades, responsáveis e próximos passos",
    "acompanhamento consultivo para apoiar a implementação",
  ],
  social_media: [
    "definição de linha editorial e pilares de conteúdo",
    "planejamento de calendário e produção das publicações",
    "análise de resultados e ajustes de comunicação",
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

function bulletList(items: string[]) {
  return items.map((item) => `- ${item}`).join("\n");
}

export function buildProposalPrompt(data: GenerationInput) {
  return `Você é um Consultor Estratégico de Vendas B2B e Copywriter Profissional.
Escreva uma proposta comercial em português brasileiro, com ${toneDirectives[data.tone]}.

- Nicho/template: ${getNicheLabel(data.template_niche)}
- Empresa Emitente: ${data.nome_empresa}
- Cliente Destinatário: ${data.nome_cliente}
- Serviço: ${data.servico}
- Valor: ${data.valor}
- Prazo: ${data.prazo}
- Diferenciais: ${data.diferenciais || "Atendimento consultivo, organização de entrega e compromisso com prazos."}
- Problema diagnosticado: ${data.problema}
- Termos padrão: ${data.defaultTerms || "Condições finais podem ser ajustadas em comum acordo antes do início."}

Diretrizes:
1. Seja consultivo e evite clichês.
2. Demonstre entendimento da dor e custo da inércia.
3. Mostre escopo, metodologia, cronograma, investimento e próximos passos.
4. Use Markdown com títulos #, ## e listas.
5. Retorne apenas a proposta, sem comentários extras.

Estrutura obrigatória:
# PROPOSTA COMERCIAL DE PRESTAÇÃO DE SERVIÇOS
## 1. APRESENTAÇÃO E DIAGNÓSTICO
## 2. A SOLUÇÃO PROPOSTA
## 3. DIFERENCIAIS E METODOLOGIA
## 4. CRONOGRAMA E ENTREGAS
## 5. INVESTIMENTO E CONDIÇÕES
## 6. PRÓXIMOS PASSOS E ACEITE`;
}

export function generateLocalProposal(data: GenerationInput) {
  const scopes = nicheScopes[data.template_niche] || nicheScopes.general;
  const differentials =
    data.diferenciais ||
    "Atendimento próximo, processo organizado e foco em entregar uma solução prática, bem acabada e dentro do prazo combinado.";
  const terms =
    data.defaultTerms ||
    "A proposta considera o escopo descrito acima. Ajustes relevantes de escopo, prazos ou entregáveis serão combinados previamente entre as partes.";
  const signature =
    data.signature ||
    `Atenciosamente,\n${data.nome_empresa}`;

  const proposal = `# PROPOSTA COMERCIAL DE PRESTAÇÃO DE SERVIÇOS

## 1. APRESENTAÇÃO E DIAGNÓSTICO

Prezado(a),

A ${data.nome_empresa} apresenta esta proposta para ${data.nome_cliente} com foco em ${data.servico}. O objetivo é transformar a necessidade identificada em um plano claro, executável e orientado a resultado.

Pelo diagnóstico apresentado, o principal desafio é: **${data.problema}**. Quando esse ponto permanece sem solução, a empresa tende a perder eficiência, clareza comercial e oportunidades que poderiam ser capturadas com uma execução mais bem estruturada.

## 2. A SOLUÇÃO PROPOSTA

A solução será conduzida de forma objetiva, com etapas visíveis e alinhamento ao longo do projeto. O escopo inicial contempla:

${bulletList(scopes)}

Essa abordagem reduz retrabalho, facilita a tomada de decisão e mantém todos os envolvidos cientes do que será entregue em cada etapa.

## 3. DIFERENCIAIS E METODOLOGIA

O trabalho será conduzido com ${toneDirectives[data.tone]}, mantendo comunicação clara e critérios de qualidade desde o início.

Principais diferenciais considerados para este projeto:

${bulletList(differentials.split(/\n|;/).map((item) => item.trim()).filter(Boolean))}

A metodologia combina alinhamento inicial, execução organizada e revisão final, para garantir que a entrega seja útil, apresentável e adequada ao contexto de ${data.nome_cliente}.

## 4. CRONOGRAMA E ENTREGAS

O prazo estimado para execução é de **${data.prazo}**.

Etapas previstas:

- Alinhamento inicial e confirmação do escopo.
- Execução das entregas combinadas.
- Revisão, ajustes finais e entrega dos materiais ou orientações finais.

## 5. INVESTIMENTO E CONDIÇÕES

O investimento para este projeto é de **${data.valor}**.

Esse valor contempla o planejamento, a execução e a entrega do serviço descrito nesta proposta. Mais do que um custo pontual, trata-se de um investimento para resolver um gargalo atual e criar uma base mais profissional para os próximos passos da empresa.

${terms}

## 6. PRÓXIMOS PASSOS E ACEITE

Para avançarmos, basta confirmar o aceite desta proposta. Após a aprovação, será feito o alinhamento inicial para organização dos materiais, agenda de execução e próximos marcos de entrega.

${signature}`;

  if (data.tone === "enxuto") {
    return proposal
      .replace(/Pelo diagnóstico[\s\S]*?## 2\./, "## 2.")
      .replace(/Essa abordagem[\s\S]*?## 3\./, "## 3.");
  }

  return proposal;
}
