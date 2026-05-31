import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  buildProposalPrompt,
  generateLocalProposal,
  sanitizeProposalContent,
} from "@/lib/proposal-generator";
import type { ProposalFormData } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { message: "Não autorizado." },
        { status: 401 }
      );
    }

    const body = (await request.json()) as ProposalFormData & {
      signature?: string;
      defaultTerms?: string;
    };

    if (
      !body.nome_empresa ||
      !body.nome_cliente ||
      !body.servico ||
      !body.valor ||
      !body.prazo ||
      !body.problema
    ) {
      return NextResponse.json(
        { message: "Campos obrigatórios ausentes." },
        { status: 400 }
      );
    }

    const normalizedBody = {
      ...body,
      template_niche: body.template_niche || "general",
      tone: body.tone || "consultivo",
    };

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json({
        content: generateLocalProposal(normalizedBody),
        source: "local",
      });
    }

    try {
      const geminiEndpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
      const response = await fetch(geminiEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: buildProposalPrompt(normalizedBody),
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.7,
          },
        }),
      });

      if (!response.ok) {
        throw new Error(`Gemini indisponível: ${response.statusText}`);
      }

      const responseData = await response.json();
      const generatedText =
        responseData?.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!generatedText) {
        throw new Error("A API do Gemini retornou uma resposta vazia.");
      }

      return NextResponse.json({
        content: sanitizeProposalContent(generatedText),
        source: "gemini",
      });
    } catch (geminiError) {
      console.warn("Fallback local de proposta acionado:", geminiError);
      return NextResponse.json({
        content: generateLocalProposal(normalizedBody),
        source: "local-fallback",
      });
    }
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Erro interno do servidor.";

    console.error("Generate API error:", error);
    return NextResponse.json({ message }, { status: 500 });
  }
}
