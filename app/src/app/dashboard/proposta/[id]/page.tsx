"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Proposal } from "@/lib/types";
import Link from "next/link";
import jsPDF from "jspdf";

// Configurações de Temas Visuais para a Proposta Comercial
interface Theme {
  id: string;
  name: string;
  primary: string;
  secondary: string;
  bg: string;
  text: string;
  cardBg: string;
  border: string;
  accent: string;
  pdfBg: string;
  pdfText: string;
  pdfMuted: string;
  pdfSurface: string;
}

const THEMES: Theme[] = [
  {
    id: "navy",
    name: "Deep Navy (Padrão)",
    primary: "#1A4FBF",
    secondary: "#3B82F6",
    bg: "#0A1628",
    text: "#F8FAFF",
    cardBg: "#0F1E36",
    border: "rgba(59, 130, 246, 0.2)",
    accent: "#00D4FF",
    pdfBg: "#FFFFFF",
    pdfText: "#172033",
    pdfMuted: "#64748B",
    pdfSurface: "#F3F7FC",
  },
  {
    id: "light",
    name: "Minimalist Light",
    primary: "#0F172A",
    secondary: "#2563EB",
    bg: "#FFFFFF",
    text: "#1E293B",
    cardBg: "#F8FAFC",
    border: "rgba(15, 23, 42, 0.08)",
    accent: "#3B82F6",
    pdfBg: "#FFFFFF",
    pdfText: "#172033",
    pdfMuted: "#64748B",
    pdfSurface: "#F8FAFC",
  },
  {
    id: "emerald",
    name: "Emerald Agency",
    primary: "#064E3B",
    secondary: "#059669",
    bg: "#022C22",
    text: "#ECFDF5",
    cardBg: "#064E3B",
    border: "rgba(16, 185, 129, 0.2)",
    accent: "#34D399",
    pdfBg: "#FFFFFF",
    pdfText: "#16352B",
    pdfMuted: "#5F746B",
    pdfSurface: "#EFFAF5",
  },
  {
    id: "amber",
    name: "Sunset Gold",
    primary: "#78350F",
    secondary: "#D97706",
    bg: "#1C1917",
    text: "#FAFAF9",
    cardBg: "#292524",
    border: "rgba(217, 119, 6, 0.2)",
    accent: "#FBBF24",
    pdfBg: "#FFFFFF",
    pdfText: "#2C2118",
    pdfMuted: "#7C6F64",
    pdfSurface: "#FFF7ED",
  },
  {
    id: "executive",
    name: "Executive Slate",
    primary: "#334155",
    secondary: "#64748B",
    bg: "#0F172A",
    text: "#F8FAFC",
    cardBg: "#111827",
    border: "rgba(148, 163, 184, 0.22)",
    accent: "#CBD5E1",
    pdfBg: "#FFFFFF",
    pdfText: "#1E293B",
    pdfMuted: "#64748B",
    pdfSurface: "#F1F5F9",
  },
  {
    id: "consulting",
    name: "Consulting Blue",
    primary: "#1D4ED8",
    secondary: "#2563EB",
    bg: "#0B1220",
    text: "#F8FAFC",
    cardBg: "#101A2E",
    border: "rgba(37, 99, 235, 0.22)",
    accent: "#60A5FA",
    pdfBg: "#FFFFFF",
    pdfText: "#172033",
    pdfMuted: "#667085",
    pdfSurface: "#EFF6FF",
  },
  {
    id: "editorial",
    name: "Editorial Ivory",
    primary: "#4338CA",
    secondary: "#6366F1",
    bg: "#111827",
    text: "#F9FAFB",
    cardBg: "#1F2937",
    border: "rgba(129, 140, 248, 0.22)",
    accent: "#A5B4FC",
    pdfBg: "#FFFCF5",
    pdfText: "#28231D",
    pdfMuted: "#756B5E",
    pdfSurface: "#F6EFE3",
  },
  {
    id: "rose",
    name: "Rose Legal",
    primary: "#9F1239",
    secondary: "#BE123C",
    bg: "#1F1117",
    text: "#FFF1F2",
    cardBg: "#2A1720",
    border: "rgba(244, 63, 94, 0.22)",
    accent: "#FDA4AF",
    pdfBg: "#FFFFFF",
    pdfText: "#2A1720",
    pdfMuted: "#7F5B66",
    pdfSurface: "#FFF1F2",
  },
];

function hexToRgbValue(hex: string) {
  const bigint = parseInt(hex.replace("#", ""), 16);
  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255,
  };
}

function getLuminance(hex: string) {
  const rgb = hexToRgbValue(hex);
  return (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
}

function isHorizontalRule(line: string) {
  return /^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/.test(line);
}

export default function DetalhesPropostaPage() {
  const params = useParams();
  const id = params.id as string;

  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [conteudo, setConteudo] = useState("");
  const [selectedTheme, setSelectedTheme] = useState<Theme>(THEMES[0]);
  const [feedback, setFeedback] = useState({ text: "", type: "" });
  const [shareUrl, setShareUrl] = useState("");

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("proposals")
        .select("*")
        .eq("id", id)
        .single();

      if (error || !data) {
        setFeedback({
          text: "Proposta não encontrada ou acesso negado.",
          type: "error",
        });
        setLoading(false);
        return;
      }

      setProposal(data);
      setConteudo(data.conteudo);
      if (data.share_token && typeof window !== "undefined") {
        setShareUrl(`${window.location.origin}/p/${data.share_token}`);
      }
      setLoading(false);
    }
    if (id) load();
  }, [id]);

  async function handleSave() {
    if (!proposal) return;
    setSaving(true);
    setFeedback({ text: "", type: "" });

    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("proposals")
        .update({ conteudo })
        .eq("id", id);

      if (error) throw error;

      setProposal((prev) => (prev ? { ...prev, conteudo } : null));
      setFeedback({ text: "Alterações salvas com sucesso!", type: "success" });
      setTimeout(() => setFeedback({ text: "", type: "" }), 3000);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Erro ao salvar alterações.";
      setFeedback({
        text: message,
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleShareToggle() {
    if (!proposal) return;

    setFeedback({ text: "", type: "" });

    try {
      const supabase = createClient();
      const nextEnabled = !proposal.share_enabled;
      const token = proposal.share_token || crypto.randomUUID();
      const { data, error } = await supabase
        .from("proposals")
        .update({
          share_enabled: nextEnabled,
          share_token: token,
          status: nextEnabled && proposal.status === "draft" ? "sent" : proposal.status,
        })
        .eq("id", id)
        .select("*")
        .single();

      if (error) throw error;

      setProposal(data);
      const url = `${window.location.origin}/p/${token}`;
      setShareUrl(nextEnabled ? url : "");
      setFeedback({
        text: nextEnabled ? "Link público ativado." : "Link público desativado.",
        type: "success",
      });

      if (nextEnabled) {
        await navigator.clipboard.writeText(url);
        setFeedback({
          text: "Link público ativado e copiado para a área de transferência.",
          type: "success",
        });
      }
    } catch (err: unknown) {
      setFeedback({
        text: err instanceof Error ? err.message : "Erro ao atualizar link público.",
        type: "error",
      });
    }
  }

  async function handleCopyShareLink() {
    if (!shareUrl) return;
    await navigator.clipboard.writeText(shareUrl);
    setFeedback({
      text: "Link copiado para a área de transferência.",
      type: "success",
    });
  }

  function handleExportPDF() {
    if (!proposal) return;

    try {
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 20;
      const contentWidth = pageWidth - (margin * 2);

      const hexToRgb = (hex: string) => {
        const bigint = parseInt(hex.replace("#", ""), 16);
        return {
          r: (bigint >> 16) & 255,
          g: (bigint >> 8) & 255,
          b: bigint & 255,
        };
      };

      const setFill = (hex: string) => {
        const rgb = hexToRgb(hex);
        doc.setFillColor(rgb.r, rgb.g, rgb.b);
      };

      const setText = (hex: string) => {
        const rgb = hexToRgb(hex);
        doc.setTextColor(rgb.r, rgb.g, rgb.b);
      };

      const luminance = (hex: string) => {
        const rgb = hexToRgb(hex);
        return (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
      };

      const primaryRgb = hexToRgb(selectedTheme.primary);
      const coverText = luminance(selectedTheme.bg) > 0.58 ? selectedTheme.pdfText : "#FFFFFF";
      const coverTitle = luminance(selectedTheme.bg) > 0.58 ? selectedTheme.primary : selectedTheme.accent;
      const bodyTextRgb = hexToRgb(selectedTheme.pdfText);
      const mutedRgb = hexToRgb(selectedTheme.pdfMuted);

      // Capa com identidade do tema.
      setFill(selectedTheme.bg);
      doc.rect(0, 0, pageWidth, pageHeight, "F");

      setFill(selectedTheme.primary);
      doc.rect(0, 0, 6, pageHeight, "F");
      setFill(selectedTheme.secondary);
      doc.rect(6, 0, 2, pageHeight, "F");

      setText(coverText);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.text(proposal.nome_empresa, margin, 35);

      doc.setFontSize(28);
      setText(coverTitle);
      const titleLines = doc.splitTextToSize("Proposta comercial", contentWidth);
      doc.text(titleLines, margin, 110);

      setFill(selectedTheme.primary);
      doc.rect(margin, 135, 45, 1.5, "F");

      setText(coverText);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(12);
      doc.text(`Preparado para: ${proposal.nome_cliente}`, margin, 148);
      doc.text(`Serviço: ${proposal.servico}`, margin, 156);
      doc.text(`Valor: ${proposal.valor} | Prazo: ${proposal.prazo}`, margin, 164);
      
      doc.setFontSize(10);
      setText(luminance(selectedTheme.bg) > 0.58 ? selectedTheme.pdfMuted : "#CBD5E1");
      doc.text(`Data de Emissão: ${new Date(proposal.created_at).toLocaleDateString("pt-BR")}`, margin, pageHeight - 30);

      // Miolo sempre em alto contraste para leitura e impressão.
      doc.addPage();

      const addHeader = () => {
        setFill(selectedTheme.pdfBg);
        doc.rect(0, 0, pageWidth, pageHeight, "F");
        setFill(selectedTheme.pdfSurface);
        doc.rect(0, 0, pageWidth, 28, "F");
        setFill(selectedTheme.primary);
        doc.rect(0, 27, pageWidth, 0.8, "F");

        setText(selectedTheme.pdfText);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.text(proposal.nome_empresa, margin, 16);
        
        doc.setFont("helvetica", "normal");
        doc.setTextColor(mutedRgb.r, mutedRgb.g, mutedRgb.b);
        doc.text(`Cliente: ${proposal.nome_cliente}`, pageWidth - margin, 16, { align: "right" });
      };

      const addFooter = (pageNum: number) => {
        setFill(selectedTheme.pdfBg);
        doc.rect(0, pageHeight - 15, pageWidth, 15, "F");
        setFill(selectedTheme.pdfSurface);
        doc.rect(0, pageHeight - 15, pageWidth, 0.5, "F");

        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.5);
        doc.setTextColor(mutedRgb.r, mutedRgb.g, mutedRgb.b);
        doc.text(`Página ${pageNum}`, margin, pageHeight - 6);
      };

      let yPosition = 45;
      let pageNum = 2;

      addHeader();
      addFooter(pageNum);

      const paragraphs = conteudo.split("\n");

      paragraphs.forEach((line) => {
        if (isHorizontalRule(line)) {
          yPosition += 4;
          return;
        }

        if (line.trim() === "") {
          yPosition += 4;
          return;
        }

        let isHeading = false;
        let isListItem = false;
        let cleanLine = line;

        if (line.startsWith("# ")) {
          cleanLine = line.replace("# ", "").trim();
          doc.setFont("helvetica", "bold");
          doc.setFontSize(15);
          doc.setTextColor(primaryRgb.r, primaryRgb.g, primaryRgb.b);
          isHeading = true;
          yPosition += 6;
        } else if (line.startsWith("## ")) {
          cleanLine = line.replace("## ", "").trim();
          doc.setFont("helvetica", "bold");
          doc.setFontSize(12.5);
          doc.setTextColor(primaryRgb.r, primaryRgb.g, primaryRgb.b);
          isHeading = true;
          yPosition += 4;
        } else if (line.startsWith("### ")) {
          cleanLine = line.replace("### ", "");
          doc.setFont("helvetica", "bold");
          doc.setFontSize(11);
          doc.setTextColor(hexToRgb(selectedTheme.accent).r, hexToRgb(selectedTheme.accent).g, hexToRgb(selectedTheme.accent).b);
          isHeading = true;
          yPosition += 2;
        } else if (line.startsWith("- ") || line.startsWith("* ")) {
          cleanLine = line.replace(/^[\-\*]\s+/, "").replace(/\*\*/g, "").replace(/[\*_]/g, "");
          doc.setFont("helvetica", "normal");
          doc.setFontSize(10);
          doc.setTextColor(bodyTextRgb.r, bodyTextRgb.g, bodyTextRgb.b);
          isListItem = true;
        } else {
          cleanLine = line.replace(/\*\*/g, "").replace(/[\*\_]/g, "");
          doc.setFont("helvetica", "normal");
          doc.setFontSize(10);
          doc.setTextColor(bodyTextRgb.r, bodyTextRgb.g, bodyTextRgb.b);
        }

        const splitText = doc.splitTextToSize(cleanLine, contentWidth - (isListItem ? 8 : 0));

        splitText.forEach((txt: string) => {
          if (yPosition > pageHeight - 25) {
            doc.addPage();
            pageNum++;
            yPosition = 45;
            addHeader();
            addFooter(pageNum);
          }

          if (isListItem) {
            setFill(selectedTheme.primary);
            doc.circle(margin + 2, yPosition - 1, 1, "F");
            doc.setTextColor(bodyTextRgb.r, bodyTextRgb.g, bodyTextRgb.b);
            doc.text(txt, margin + 7, yPosition);
          } else {
            doc.text(txt, margin, yPosition);
          }
          yPosition += 6.5;
        });

        if (isHeading) yPosition += 2;
      });

      doc.save(`Proposta-${proposal.nome_cliente.replace(/\s+/g, "-")}.pdf`);
    } catch (err) {
      console.error(err);
      alert("Erro ao exportar o PDF. Copie o texto ou tente novamente.");
    }
  }

  // Função auxiliar para interpretar negritos (**) no React
  function parseBold(text: string, color = selectedTheme.pdfText) {
    if (!text) return "";
    const parts = text.split("**");
    return parts.map((part, index) => {
      // Índices ímpares estão entre as marcas de **
      if (index % 2 === 1) {
        return (
          <strong key={index} className="font-extrabold" style={{ color }}>
            {part}
          </strong>
        );
      }
      return part;
    });
  }

  function splitSectionTitle(text: string) {
    const match = text.match(/^(\d+)\.\s*(.*)$/);
    return {
      number: match?.[1],
      title: match?.[2] || text,
    };
  }

  function getProposalScore(md: string) {
    const normalized = md.toLowerCase();
    const hasArtificialMarkers =
      /gerado\s+via|gerado\s+por|custo da inércia|\bROI\b|\[[^\]]+\]/i.test(md);

    const checks = [
      /contexto|necessidade|problema|objetivo/.test(normalized),
      /escopo|entrega|contempla|inclui/.test(normalized),
      /prazo|cronograma|dias|semanas/.test(normalized),
      /investimento|valor|condições|pagamento/.test(normalized),
      /próximos passos|iniciar|aprovação|confirmar/.test(normalized),
      /\n- |\n\* /.test(md),
      md.length > 1200,
      !hasArtificialMarkers,
    ];

    const score = Math.round((checks.filter(Boolean).length / checks.length) * 100);
    const label =
      score >= 85 ? "Muito forte" : score >= 70 ? "Boa" : score >= 50 ? "Revisar" : "Fraca";

    return { score, label };
  }

  // Função para renderizar o Markdown com hierarquia visual de proposta comercial.
  function renderMarkdown(md: string) {
    if (!md) return "";
    return md.split("\n").map((line, index) => {
      if (isHorizontalRule(line)) {
        return null;
      }

      if (line.startsWith("### ")) {
        return (
          <h4
            key={index}
            className="mb-2 mt-5 text-[13px] font-extrabold"
            style={{ color: selectedTheme.accent }}
          >
            {parseBold(line.replace("### ", ""), selectedTheme.accent)}
          </h4>
        );
      }
      if (line.startsWith("## ")) {
        const section = splitSectionTitle(line.replace("## ", ""));
        return (
          <h3
            key={index}
            className="mb-4 mt-7 flex items-start gap-3 border-b pb-3 text-lg font-extrabold"
            style={{ color: selectedTheme.primary, borderColor: selectedTheme.pdfSurface }}
          >
            {section.number && (
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded text-xs font-extrabold"
                style={{ backgroundColor: selectedTheme.primary, color: "#FFFFFF" }}
              >
                {section.number}
              </span>
            )}
            <span>{parseBold(section.title, selectedTheme.primary)}</span>
          </h3>
        );
      }
      if (line.startsWith("# ")) {
        return (
          <div
            key={index}
            className="mb-8 mt-1 border-b pb-5"
            style={{ borderColor: selectedTheme.pdfSurface }}
          >
            <span className="mb-3 block text-xs font-extrabold uppercase" style={{ color: selectedTheme.pdfMuted }}>
              Documento comercial
            </span>
            <h2 className="text-2xl font-extrabold leading-tight sm:text-3xl" style={{ color: selectedTheme.primary }}>
              {parseBold(line.replace("# ", ""), selectedTheme.primary)}
            </h2>
          </div>
        );
      }
      if (line.startsWith("- ") || line.startsWith("* ")) {
        return (
          <div
            key={index}
            role="listitem"
            className="my-2 flex items-start gap-3 text-[15px] leading-7"
            style={{ color: selectedTheme.pdfText }}
          >
            <span className="mt-3 h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: selectedTheme.primary }} />
            <span>{parseBold(line.substring(2), selectedTheme.pdfText)}</span>
          </div>
        );
      }
      if (line.trim() === "") {
        return <div key={index} className="h-4" />;
      }
      return (
        <p
          key={index}
          className="mb-4 text-[15px] leading-7"
          style={{ color: selectedTheme.pdfText }}
        >
          {parseBold(line, selectedTheme.pdfText)}
        </p>
      );
    });
  }

  // Inserção rápida de blocos de Markdown para facilitar a edição pelo usuário
  function insertFormat(prefix: string, suffix: string = "") {
    const textarea = document.getElementById("proposalTextarea") as HTMLTextAreaElement;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const selected = text.substring(start, end);
    const replacement = prefix + selected + suffix;

    const newValue = text.substring(0, start) + replacement + text.substring(end);
    setConteudo(newValue);
    
    // Reposiciona o cursor após a inserção
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + prefix.length, start + prefix.length + selected.length);
    }, 50);
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <span className="spinner" />
      </div>
    );
  }

  if (!proposal) {
    return (
      <div className="max-w-md mx-auto text-center py-16 animate-fade-up">
        <div className="bg-[rgba(255,77,106,0.1)] border border-[var(--danger)] text-[var(--danger)] rounded-lg p-4 mb-6">
          {feedback.text || "Proposta não encontrada."}
        </div>
        <Link href="/dashboard" className="btn-outline">
          Voltar para minhas propostas
        </Link>
      </div>
    );
  }

  const proposalScore = getProposalScore(conteudo);
  const issueDate = new Date(proposal.created_at).toLocaleDateString("pt-BR");
  const previewCoverText = getLuminance(selectedTheme.bg) > 0.58 ? selectedTheme.pdfText : "#FFFFFF";
  const previewCoverTitle = getLuminance(selectedTheme.bg) > 0.58 ? selectedTheme.primary : selectedTheme.accent;
  const previewCoverMuted = getLuminance(selectedTheme.bg) > 0.58 ? selectedTheme.pdfMuted : "#CBD5E1";

  return (
    <div className={`animate-fade-up ${editMode ? "w-full max-w-none" : "mx-auto max-w-6xl"}`}>
      {/* Top Header */}
      <div className="mb-6 flex flex-col gap-4 border-b border-[var(--border)] pb-5 md:flex-row md:items-end md:justify-between md:pb-6">
        <div className="min-w-0">
          <Link href="/dashboard" className="mb-2 block text-xs font-semibold text-[var(--accent)] hover:underline">
            ← Voltar para minhas propostas
          </Link>
          <h1 className="break-words text-2xl font-extrabold sm:text-3xl">{proposal.nome_cliente}</h1>
          <p className="mt-1 line-clamp-2 text-sm text-[var(--muted)]">
            Empresa: {proposal.nome_empresa} | Serviço: {proposal.servico}
          </p>
        </div>
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:gap-3">
          <button
            onClick={() => setEditMode(!editMode)}
            className="btn-outline w-full px-3 py-2.5 text-sm sm:w-auto sm:px-5"
          >
            {editMode ? "Visualizar Proposta" : "Editar e Customizar"}
          </button>

          <button
            onClick={handleSave}
            className="btn-primary w-full px-3 py-2.5 text-sm sm:w-auto sm:px-5"
            disabled={saving}
          >
            {saving ? <span className="spinner" /> : "Salvar Proposta"}
          </button>

          <button
            onClick={handleExportPDF}
            className="btn-primary w-full px-3 py-2.5 text-sm sm:w-auto sm:px-5"
            style={{ background: "var(--accent)", color: "var(--navy)" }}
          >
            Exportar PDF
          </button>
          <button
            onClick={handleShareToggle}
            className="btn-outline w-full px-3 py-2.5 text-sm sm:w-auto sm:px-5"
          >
            {proposal.share_enabled ? "Desativar Link" : "Compartilhar"}
          </button>
        </div>
      </div>

      {feedback.text && (
        <div
          className={`mb-6 rounded-lg border p-4 text-sm ${
            feedback.type === "success"
              ? "bg-[rgba(0,245,196,0.08)] border-[var(--mint)] text-[var(--mint)]"
              : "bg-[rgba(255,77,106,0.1)] border-[var(--danger)] text-[var(--danger)]"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {proposal.share_enabled && shareUrl && (
        <div className="mb-6 rounded-lg border border-[var(--border)] bg-[rgba(255,255,255,0.03)] p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-extrabold text-[var(--white)]">Link público ativo</p>
              <p className="mt-1 break-all text-sm text-[var(--muted)]">{shareUrl}</p>
            </div>
            <button onClick={handleCopyShareLink} className="btn-outline w-full shrink-0 px-4 py-2 text-sm md:w-auto">
              Copiar link
            </button>
          </div>
          <div className="mt-4 grid gap-3 text-sm md:grid-cols-3">
            <div className="rounded border border-[var(--border)] p-3">
              <span className="block text-xs font-extrabold uppercase text-[var(--muted)]">Status</span>
              <span className="font-extrabold text-[var(--accent)]">{proposal.status}</span>
            </div>
            <div className="rounded border border-[var(--border)] p-3">
              <span className="block text-xs font-extrabold uppercase text-[var(--muted)]">Visualizações</span>
              <span className="font-extrabold">{proposal.view_count || 0}</span>
            </div>
            <div className="rounded border border-[var(--border)] p-3">
              <span className="block text-xs font-extrabold uppercase text-[var(--muted)]">Aceite</span>
              <span className="font-extrabold">
                {proposal.approved_at ? new Date(proposal.approved_at).toLocaleDateString("pt-BR") : "Pendente"}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Editor & Visualizador Split layout */}
      <div className={editMode ? "flex flex-col sm:min-h-[calc(100vh-190px)]" : "grid items-start gap-6 lg:grid-cols-12 lg:gap-8"}>
        {!editMode && (
          <div className="flex flex-col gap-6 lg:col-span-3">
            <div className="card">
              <h3 className="mb-4 text-sm font-bold uppercase text-[var(--white)]">
                Tema da Proposta
              </h3>
              <p className="mb-4 text-xs text-[var(--muted)]">
                Selecione o tema visual para aplicar na tela e no PDF final gerado:
              </p>
              <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:flex lg:flex-col">
                {THEMES.map((theme) => (
                  <button
                    key={theme.id}
                    onClick={() => setSelectedTheme(theme)}
                    className={`flex min-w-0 flex-col items-start rounded-lg border p-3 text-left transition-all ${
                      selectedTheme.id === theme.id
                        ? "border-[var(--accent)] bg-[rgba(0,212,255,0.05)] shadow-md"
                        : "border-[var(--border)] hover:bg-[rgba(255,255,255,0.02)]"
                    }`}
                  >
                    <span className="text-xs font-bold text-[var(--white)]">{theme.name}</span>
                    <div className="mt-2 flex gap-1.5">
                      <span className="h-4 w-4 rounded-full border border-black/20" style={{ backgroundColor: theme.primary }} />
                      <span className="h-4 w-4 rounded-full border border-black/20" style={{ backgroundColor: theme.accent }} />
                      <span className="h-4 w-4 rounded-full border border-black/20" style={{ backgroundColor: theme.bg }} />
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="card">
              <h3 className="mb-4 text-sm font-bold uppercase text-[var(--white)]">
                Resumo da Proposta
              </h3>
              <div className="flex flex-col gap-2.5 text-xs text-[var(--muted)]">
                <div>
                  <span className="block font-semibold text-[var(--white)]">Serviço:</span>
                  {proposal.servico}
                </div>
                <div>
                  <span className="block font-semibold text-[var(--white)]">Investimento:</span>
                  {proposal.valor}
                </div>
                <div>
                  <span className="block font-semibold text-[var(--white)]">Prazo de Entrega:</span>
                  {proposal.prazo}
                </div>
              </div>
            </div>

            <div className="card">
              <h3 className="mb-4 text-sm font-bold uppercase text-[var(--white)]">
                Score Comercial
              </h3>
              <div className="mb-3 h-2 overflow-hidden rounded bg-[rgba(255,255,255,0.08)]">
                <div
                  className="h-full rounded bg-[var(--accent)]"
                  style={{ width: `${proposalScore.score}%` }}
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-2xl font-extrabold">{proposalScore.score}</span>
                <span className="text-sm font-extrabold text-[var(--accent)]">{proposalScore.label}</span>
              </div>
              <p className="mt-3 text-xs leading-5 text-[var(--muted)]">
                Avaliação local baseada em estrutura, clareza, escopo, investimento e próximos passos.
              </p>
            </div>
          </div>
        )}

        <div className={editMode ? "flex min-h-0 flex-1 flex-col" : "flex min-w-0 flex-col gap-4 lg:col-span-9"}>
          {editMode ? (
            <div className="card flex flex-1 flex-col gap-4 p-4 sm:min-h-[calc(100vh-190px)] md:p-5">
              <div className="flex flex-col gap-3 border-b border-[var(--border)] pb-4 xl:flex-row xl:items-center xl:justify-between">
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => insertFormat("# ", "")}
                    className="rounded bg-[rgba(255,255,255,0.05)] px-3 py-1.5 text-xs font-semibold text-[var(--white)] transition-colors hover:bg-[rgba(255,255,255,0.1)]"
                    title="Título Principal"
                  >
                    # Título 1
                  </button>
                  <button
                    onClick={() => insertFormat("## ", "")}
                    className="rounded bg-[rgba(255,255,255,0.05)] px-3 py-1.5 text-xs font-semibold text-[var(--white)] transition-colors hover:bg-[rgba(255,255,255,0.1)]"
                    title="Subtítulo"
                  >
                    ## Título 2
                  </button>
                  <button
                    onClick={() => insertFormat("### ", "")}
                    className="rounded bg-[rgba(255,255,255,0.05)] px-3 py-1.5 text-xs font-semibold text-[var(--white)] transition-colors hover:bg-[rgba(255,255,255,0.1)]"
                    title="Seção"
                  >
                    ### Seção 3
                  </button>
                  <span className="my-auto h-6 w-px bg-[var(--border)]" />
                  <button
                    onClick={() => insertFormat("**", "**")}
                    className="rounded bg-[rgba(255,255,255,0.05)] px-3 py-1.5 text-xs font-bold text-[var(--white)] transition-colors hover:bg-[rgba(255,255,255,0.1)]"
                    title="Negrito"
                  >
                    B
                  </button>
                  <button
                    onClick={() => insertFormat("* ", "")}
                    className="rounded bg-[rgba(255,255,255,0.05)] px-3 py-1.5 text-xs font-semibold text-[var(--white)] transition-colors hover:bg-[rgba(255,255,255,0.1)]"
                    title="Item de Lista"
                  >
                    • Lista
                  </button>
                </div>

                <div className="flex max-w-full gap-2 overflow-x-auto pb-1">
                  {THEMES.map((theme) => (
                    <button
                      key={theme.id}
                      onClick={() => setSelectedTheme(theme)}
                      className={`flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold transition-all ${
                        selectedTheme.id === theme.id
                          ? "border-[var(--accent)] bg-[rgba(0,212,255,0.08)] text-[var(--white)]"
                          : "border-[var(--border)] text-[var(--muted)] hover:text-[var(--white)]"
                      }`}
                    >
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: theme.primary }} />
                      {theme.name}
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                id="proposalTextarea"
                className="input min-h-[55vh] w-full flex-1 resize-none bg-[rgba(0,0,0,0.18)] p-4 font-mono text-sm leading-7 text-[var(--white)] focus:border-[var(--accent)] sm:min-h-[calc(100vh-330px)] sm:p-5"
                value={conteudo}
                onChange={(e) => setConteudo(e.target.value)}
                placeholder="Insira e estilize o texto da sua proposta aqui..."
                autoFocus
              />
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              <div
                className="relative aspect-[210/297] min-h-[520px] overflow-hidden rounded-lg border shadow-2xl transition-all duration-300"
                style={{
                  backgroundColor: selectedTheme.bg,
                  borderColor: selectedTheme.border,
                  color: previewCoverText,
                }}
              >
                <div className="absolute inset-y-0 left-0 w-[6px]" style={{ backgroundColor: selectedTheme.primary }} />
                <div className="absolute inset-y-0 left-[6px] w-[2px]" style={{ backgroundColor: selectedTheme.secondary }} />

                <div className="flex h-full flex-col px-8 py-10 sm:px-12 md:px-16 md:py-14">
                  <div className="text-sm font-extrabold sm:text-base" style={{ color: previewCoverText }}>
                    {proposal.nome_empresa}
                  </div>

                  <div className="flex flex-1 flex-col justify-center">
                    <h2 className="max-w-lg text-4xl font-extrabold leading-tight sm:text-5xl" style={{ color: previewCoverTitle }}>
                      Proposta comercial
                    </h2>
                    <div className="mt-6 h-1.5 w-24 rounded-full" style={{ backgroundColor: selectedTheme.primary }} />

                    <div className="mt-8 space-y-3 text-sm leading-6 sm:text-base" style={{ color: previewCoverText }}>
                      <p>Preparado para: {proposal.nome_cliente}</p>
                      <p>Serviço: {proposal.servico}</p>
                      <p>
                        Valor: {proposal.valor} | Prazo: {proposal.prazo}
                      </p>
                    </div>
                  </div>

                  <div className="text-xs sm:text-sm" style={{ color: previewCoverMuted }}>
                    Data de Emissão: {issueDate}
                  </div>
                </div>
              </div>

              <div
                className="overflow-hidden rounded-lg border shadow-2xl transition-all duration-300"
                style={{
                  backgroundColor: selectedTheme.pdfBg,
                  borderColor: selectedTheme.pdfSurface,
                  color: selectedTheme.pdfText,
                }}
              >
                <div className="border-b" style={{ backgroundColor: selectedTheme.pdfSurface, borderColor: selectedTheme.primary }}>
                  <div className="flex flex-col gap-2 px-5 py-4 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-8">
                    <span className="font-extrabold" style={{ color: selectedTheme.pdfText }}>
                      {proposal.nome_empresa}
                    </span>
                    <span style={{ color: selectedTheme.pdfMuted }}>Cliente: {proposal.nome_cliente}</span>
                  </div>
                  <div className="h-1" style={{ backgroundColor: selectedTheme.primary }} />
                </div>

                <div className="px-5 py-8 sm:px-8 md:px-12 md:py-10">
                  {renderMarkdown(conteudo)}
                </div>

                <div
                  className="border-t px-5 py-3 text-xs sm:px-8"
                  style={{
                    backgroundColor: selectedTheme.pdfBg,
                    borderColor: selectedTheme.pdfSurface,
                    color: selectedTheme.pdfMuted,
                  }}
                >
                  Página 2
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
