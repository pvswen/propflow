# PropFlow — Documento de Memória do Projeto

> Criado em: maio de 2026  
> Finalidade: servir de referência completa sobre identidade, produto, stack e decisões de design do PropFlow.

---

## 1. O que é o PropFlow

**PropFlow** é um SaaS de geração de propostas comerciais com IA, voltado para freelancers, agências e prestadores de serviço brasileiros.

O produto resolve uma dor universal e imediata: profissionais perdem horas montando propostas do zero, sem padrão, sem persuasão e sem estrutura. O PropFlow automatiza isso com IA — o usuário preenche os dados do cliente e recebe uma proposta profissional em menos de 60 segundos.

### Tagline
> *"Propostas que fecham negócios."*

### Público-alvo
- Freelancers (designers, devs, redatores, fotógrafos)
- Agências de marketing e comunicação
- Consultores e coaches
- Prestadores de serviço B2B em geral

---

## 2. Stack Técnica

| Camada | Tecnologia | Custo |
|---|---|---|
| Frontend | Next.js 14 (App Router) + Tailwind CSS | Grátis |
| Backend / Auth / DB | Supabase | Grátis (tier free) |
| IA | Google Gemini 2.5 Flash API | Grátis (1.500 req/dia) |
| Deploy | Vercel | Grátis |
| PDF | jsPDF ou react-pdf | Grátis |

**Custo estimado de infra no início:** R$ 0/mês  
**Custo de IA por usuário/mês** (1 proposta/dia): ~$0,024 com Gemini pago — desprezível.

### Quando escalar a IA
- **Fase 1 — Validação (0–30 clientes):** Google Gemini 2.5 Flash gratuito
- **Fase 2 — Crescimento (30–200 clientes):** Gemini Flash pago (~$0,30/M tokens) ou Claude Haiku 4.5 (~$1,00/M tokens)

---

## 3. Funcionalidades do MVP

1. **Login / Cadastro** via Supabase Auth
2. **Formulário de proposta** com campos: nome da empresa, nome do cliente, serviço, valor, prazo, diferenciais, problema que resolve
3. **Geração com IA** — chamada ao Gemini via API Route do Next.js (`/api/generate`)
4. **Preview da proposta** formatado na tela
5. **Export em PDF** com um clique
6. **Histórico de propostas** salvas por usuário no Supabase
7. **Editor integrado** para ajustes antes de exportar
8. **Link compartilhável** para o cliente visualizar online *(roadmap)*
9. **Templates por nicho** *(roadmap)*

---

## 4. Prompt de Geração de Proposta (enviado ao Gemini)

```
Você é um Consultor Estratégico de Vendas B2B e Copywriter Profissional com mais de 20 anos de experiência em fechamento de projetos de alto valor.
Sua missão é redigir uma proposta comercial extremamente persuasiva, elegante e sob medida em português brasileiro, baseando-se nos seguintes dados:

- Empresa Emitente (Prestador): {nome_empresa}
- Empresa/Cliente Destinatário: {nome_cliente}
- Serviço a ser prestado: {servico}
- Valor do Investimento: {valor}
- Prazo de Execução: {prazo}
- Diferenciais do Prestador: {diferenciais}
- Diagnóstico da Dor/Problema que resolve: {problema}

Diretrizes Críticas de Copywriting e Tom:
1. ABORDAGEM CONSULTIVA (SPIN SELLING): Não adote um tom de vendedor agressivo. Aja como um especialista parceiro de negócios do cliente.
2. ENGENHARIA DE VALOR: Destaque o impacto financeiro ou operacional de resolver o problema. Mostre ao cliente que o investimento proposto é baixo diante do Retorno sobre Investimento (ROI) e do custo de manter o problema ativo (custo da inércia).
3. ESTRUTURA CLARA E IMPECÁVEL: Utilize marcadores, negritos estratégicos e espaçamentos elegantes para que a leitura seja escaneável e agradável.
4. EVITE CLICHÊS: Não utilize termos genéricos vazios como "solução inovadora sem igual" ou "revolucionário". Prefira demonstrar capacidade e processos sólidos.
```

### Estrutura esperada da proposta gerada
1. **Título Principal:** # PROPOSTA COMERCIAL DE PRESTAÇÃO DE SERVIÇOS
2. **## 1. APRESENTAÇÃO E DIAGNÓSTICO:** Apresentação formal elegante e diagnóstico profundo da dor e consequências reais da inércia.
3. **## 2. A SOLUÇÃO PROPOSTA:** Detalhamento lógico do escopo de serviços divididos em itens.
4. **## 3. DIFERENCIAIS E METODOLOGIA:** Reforço dos diferenciais competitivos e processos de trabalho.
5. **## 4. CRONOGRAMA E ENTREGAS:** Divisão clara do prazo de execução em fases lógicas.
6. **## 5. INVESTIMENTO E CONDIÇÕES:** Apresentação do valor com forte justificativa de ROI e retorno sobre investimento.
7. **## 6. PRÓXIMOS PASSOS E ACEITE:** Instruções profissionais de formalização e transição suave para fechamento com assinatura.


---

## 5. Planos e Preços

| Plano | Preço | Proposta/mês | Diferenciais |
|---|---|---|---|
| **Starter** | Grátis | 5 | PDF, histórico 30 dias |
| **Pro** | R$ 97/mês | Ilimitado | Templates, link compartilhável |
| **Business** | R$ 247/mês | Ilimitado | Até 5 usuários, branding, API |

**Margem estimada no plano Pro com 50 clientes:**
- Receita: R$ 4.850/mês
- Custo de infra + IA: ~R$ 30–155/mês
- **Margem: 96%+**

---

## 6. Identidade Visual

### 6.1 Nome e Conceito
**PropFlow**  
"Prop" de proposta + "Flow" de fluxo. Transmite agilidade e profissionalismo. Funciona em português e inglês. Fácil de pronunciar, memorável, adequado para domínio.

---

### 6.2 Paleta de Cores

| Token | Nome | Hex | Uso |
|---|---|---|---|
| `--navy` | Navy Deep | `#0A1628` | Background principal |
| `--card-bg` | Navy Card | `#0F1E36` | Cards e painéis |
| `--blue` | Brand Blue | `#1A4FBF` | Cor primária / CTA |
| `--sky` | Sky Blue | `#3B82F6` | Hover, gradientes |
| `--accent` | Cyan Accent | `#00D4FF` | Destaques de IA, badges |
| `--mint` | Mint Success | `#00F5C4` | Sucesso, checkmarks |
| `--white` | Off White | `#F8FAFF` | Texto principal |
| `--muted` | Muted | `#8899BB` | Texto secundário, labels |
| `--border` | Border | `rgba(59,130,246,0.18)` | Bordas de cards |

**Tema:** Dark mode profissional  
**Estética:** Tech corporativo com toque de modernidade — navy profundo como base, azul elétrico como primária, cyan como destaque de IA.

---

### 6.3 Tipografia

#### Fonte principal (interface e títulos)
**Nunito** — Google Fonts, gratuita  
- Geométrica, arredondada, terminais suaves
- Escolhida por ser a mais próxima da fonte da logo gerada
- Usar em: logo, H1, H2, H3, botões, body, labels

**Pesos utilizados:** 300 · 400 · 500 · 600 · 700 · 800

#### Fontes candidatas (avaliadas durante o projeto)
| Fonte | Avaliação |
|---|---|
| **Nunito** | 🥇 Mais próxima da logo — terminais e peso do bold batem bem |
| **Poppins** | 🥈 Geométrica clássica, um pouco mais quadrada |
| **M PLUS Rounded 1c** | 🥉 Muito arredondada, estilo japonês — também similar |

> Para identificar com precisão a fonte da logo, usar: **whatfontis.com** ou **fontsquirrel.com/matcherator**

---

### 6.4 Efeitos Visuais da Interface

- **Noise overlay:** textura SVG fractalNoise sutil sobre o background (opacidade 0.4)
- **Glow orbs:** 3 orbs com `filter: blur(120px)` em azul, cyan e mint — criam profundidade atmosférica
- **Glassmorphism:** navbar com `backdrop-filter: blur(20px)` e fundo semi-transparente
- **Gradientes:** botões primários com `linear-gradient(135deg, #1A4FBF, #3B82F6)`
- **Animações de entrada:** `fadeUp` com `animation-delay` escalonado nos elementos do hero
- **Hover em cards:** `translateY(-4px)` + borda superior colorida com gradiente
- **Border sutil:** `rgba(59,130,246,0.18)` em todos os cards

---

## 7. Prompts de Geração de Logo

### Logo SEM o nome (ícone isolado)
```
Minimalist logo icon for a B2B SaaS proposal tool,
abstract letterform combining the letter P with a
flowing upward arrow, clean geometric shapes,
gradient from deep navy blue #0F2D5E to electric
blue #2D7DD2, white background, flat vector style,
no text, no shadows, no gradients on background,
single icon centered, professional corporate feel,
svg-ready design, ultra clean lines
```

### Logo COM o nome (wordmark)
```
Professional SaaS logo, wordmark design for "PropFlow",
bold modern sans-serif typography, the word "Prop" in
deep navy #0F2D5E and "Flow" in electric blue #2D7DD2,
small abstract flowing arrow icon to the left of the text,
clean white background, flat vector design, no shadows,
no gradients on background, minimalist corporate style,
horizontal layout, suitable for website header and app icon
```

### Plataformas recomendadas para gerar a logo
| Plataforma | Melhor para |
|---|---|
| **Ideogram** | Logo com texto — mais preciso com tipografia |
| **Leonardo AI** | Ícone sem nome — mais controle de estilo |
| **DALL-E (ChatGPT)** | Ambos — mas pode distorcer letras |

---

## 8. Seções da Landing Page

1. **Navbar** — logo, links de navegação, CTA "Começar grátis"
2. **Hero** — headline, subtítulo, 2 CTAs, badge "Com IA · Gratuito", mockup animado da interface
3. **Paleta de Cores** — 8 swatches com nome, hex e uso
4. **Tipografia** — 2 cards comparando Display e Body font com amostras visuais
5. **Funcionalidades** — grid 3×2 com 6 cards de features
6. **Preços** — 3 planos (Starter / Pro / Business) com tabela de features
7. **Footer** — logo, descrição, copyright

---

## 9. Arquivos do Projeto

| Arquivo / Pasta | Descrição |
|---|---|
| `propflow-landing.html` | Landing page completa em HTML/CSS/JS puro com efeitos premium e SVGs |
| `logo.png` | Arquivo original de logotipo do projeto PropFlow |
| `app/public/logo.png` | Cópia do logotipo disponibilizada para uso interno da aplicação Next.js |
| `app/` | Diretório contendo a aplicação completa em Next.js 14 |
| `app/src/app/globals.css` | Folha de estilos unificada com a identidade visual profissional |
| `app/src/app/page.tsx` | Página interna de entrada da aplicação (Hero e CTAs) |
| `app/src/app/login/` | Página de autenticação via Supabase Auth (E-mail e Senha) |
| `app/src/app/cadastro/` | Página de registro de novos usuários e empresas |
| `app/src/app/dashboard/` | Painel de controle para gerenciar, criar e excluir propostas comerciais |
| `app/src/app/dashboard/nova-proposta/` | Formulário para coleta de dados e interface com a IA de geração |
| `app/src/app/dashboard/proposta/[id]/` | Editor interativo de Markdown e gerador inteligente de PDF com jsPDF |
| `app/src/app/api/generate/` | Endpoint backend seguro para orquestração com o Gemini 2.5 Flash |
| `app/supabase-schema.sql` | Estrutura de tabelas e políticas de Row Level Security (RLS) |
| `app/.env.local.example` | Exemplo com as variáveis de ambiente necessárias para deploy e setup |
| `propflow-memoria.md` | Este documento de memória atualizado com a evolução técnica |

---

## 10. Próximos Passos Sugeridos

- [x] Gerar o código do MVP completo (Landing Page + Next.js App)
- [x] Criar a tabela e segurança do Supabase via Script SQL preparado
- [ ] Criar o projeto no painel do Supabase e configurar as tabelas com o `supabase-schema.sql`
- [ ] Criar conta no Google AI Studio e obter a chave do Gemini
- [ ] Configurar variáveis de ambiente no `.env.local`
- [ ] Confirmar a fonte exata da logo via whatfontis.com
- [ ] Registrar o domínio `propflow.com.br`
- [ ] Fazer deploy da aplicação na Vercel
- [ ] Configurar Stripe ou Pagar.me para os planos pagos
- [ ] Validar com 5 clientes beta antes de lançar publicamente

---

## 11. Expansão Implementada Sem Custo Inicial

> Atualização: a aplicação foi expandida priorizando recursos que funcionam no início sem cobrança, sem Stripe/Pagar.me e sem dependência obrigatória de API paga.

### 11.1 Geração sem API paga obrigatória
- O endpoint `/api/generate` continua preparado para usar Gemini quando `GEMINI_API_KEY` existir.
- Se a chave não estiver configurada, ou se a chamada externa falhar, o app usa um **gerador local gratuito** baseado em templates estruturados.
- O gerador local cria propostas completas em Markdown com diagnóstico, escopo, metodologia, cronograma, investimento e aceite.

### 11.2 Templates e tom da proposta
Foram adicionados templates por nicho:
- Geral B2B
- Marketing Digital
- Sites e Sistemas
- Design e Branding
- Consultoria
- Social Media
- Foto e Vídeo

Foram adicionados tons de escrita:
- Consultivo
- Direto
- Premium
- Técnico
- Enxuto

### 11.3 Perfil da empresa
Nova área em `/dashboard/perfil` para salvar:
- Nome da empresa
- Responsável
- Diferenciais padrão
- Termos comerciais padrão
- Assinatura padrão
- Cores da marca

Esses dados são reaproveitados na criação de novas propostas.

### 11.4 Compartilhamento público e aceite
Cada proposta pode gerar um link público gratuito:
- URL pública em `/p/[token]`
- Status da proposta
- Registro simples de visualizações
- Data da última visualização
- Formulário de aceite com nome e e-mail do cliente

### 11.5 Tracking comercial simples
O dashboard exibe:
- Status da proposta
- Link ativo ou privado
- Quantidade de visualizações
- Valor da proposta

Status disponíveis:
- Rascunho
- Enviada
- Visualizada
- Aprovada
- Recusada

### 11.6 Score comercial local
A tela de proposta exibe um score local baseado em:
- Estrutura das seções
- Presença de escopo
- Clareza de investimento
- Próximos passos
- Uso de listas
- Tamanho e completude do texto

Esse score não usa IA externa e não gera custo.

### 11.7 Banco de dados expandido
O `supabase-schema.sql` agora inclui:
- `company_profiles`
- novos campos em `proposals` para status, template, tom, link público, tracking e aceite
- políticas RLS para usuário autenticado
- política pública controlada para propostas compartilhadas

### 11.8 Recursos pagos adiados
Para manter o início sem custo, ficaram fora da implementação imediata:
- Gateway de pagamento
- Assinaturas automáticas
- Multiusuário avançado
- API pública comercial
- Integrações com CRM

Esses recursos podem ser adicionados depois que o produto validar uso real e disposição de pagamento.
