import Link from "next/link";
import Image from "next/image";
import { ThemeToggle } from "@/components/theme-toggle";

export default function HomePage() {
  return (
    <main className="min-h-screen px-4 py-4 sm:px-6 sm:py-6">
      <div className="mx-auto flex min-h-[calc(100vh-32px)] max-w-6xl flex-col sm:min-h-[calc(100vh-48px)]">
        <header className="flex flex-col gap-3 border-b border-[var(--border)] pb-4 sm:flex-row sm:items-center sm:justify-between sm:pb-5">
          <Link href="/" className="flex items-center gap-1.5">
            <Image
              src="/propflow-icon.png"
              alt="PropFlow Logo"
              width={42}
              height={42}
              priority
            />
            <span className="brand-mark hidden text-xl sm:inline-flex sm:text-2xl">
              <span className="brand-mark__prop">prop</span>
              <span className="brand-mark__flow">flow</span>
            </span>
          </Link>
          <nav className="grid grid-cols-[auto_1fr_1fr] gap-2 sm:flex sm:shrink-0 sm:items-center">
            <ThemeToggle />
            <Link href="/login" className="btn-outline px-3 py-2 text-sm sm:px-4">
              Entrar
            </Link>
            <Link href="/cadastro" className="btn-primary px-3 py-2 text-sm sm:px-4">
              Começar
            </Link>
          </nav>
        </header>

        <section className="grid flex-1 items-center gap-8 py-10 sm:py-12 lg:grid-cols-[1fr_460px] lg:gap-12 lg:py-14">
          <div className="animate-fade-up">
            <div className="mb-6 inline-flex items-center rounded border border-[var(--border)] bg-[var(--subtle-bg)] px-3 py-1 text-sm font-extrabold text-[var(--accent)]">
              Propostas comerciais para serviços B2B
            </div>

            <h1 className="max-w-3xl text-[2.1rem] font-extrabold leading-tight sm:text-5xl md:text-6xl">
              PropFlow transforma briefing em proposta pronta para revisar.
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-7 text-[var(--muted)] sm:mt-6 sm:text-lg sm:leading-8">
              Informe cliente, serviço, valor, prazo e contexto. O PropFlow gera uma proposta estruturada com diagnóstico, escopo, investimento e próximos passos para você ajustar antes de enviar.
            </p>

            <div className="mt-6 grid gap-3 text-sm text-[var(--muted)] sm:grid-cols-3">
              {[
                ["5 campos essenciais", "Briefing objetivo para começar sem travar."],
                ["Texto editável", "Revise tudo antes de exportar ou compartilhar."],
                ["Controle comercial", "Acompanhe status, visualizações e aceite."],
              ].map(([title, text]) => (
                <div key={title} className="rounded border border-[var(--border)] bg-[var(--subtle-bg)] p-3">
                  <span className="block font-extrabold text-[var(--white)]">{title}</span>
                  <span className="mt-1 block leading-6">{text}</span>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap">
              <Link href="/cadastro" className="btn-primary w-full px-6 py-3 text-base sm:w-auto">
                Começar grátis
              </Link>
              <Link href="/login" className="btn-outline w-full px-6 py-3 text-base sm:w-auto">
                Acessar minha conta
              </Link>
            </div>
          </div>

          <div className="card animate-fade-up p-0">
            <div className="border-b border-[var(--border)] p-4 sm:p-5">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-sm font-extrabold">Como funciona</span>
                <span className="rounded bg-[rgba(32,199,178,0.12)] px-2.5 py-1 text-xs font-extrabold text-[var(--accent)]">
                  Fluxo completo
                </span>
              </div>
            </div>

            <div className="grid gap-0">
              {[
                ["01", "Preencha o essencial", "Dados da empresa, cliente, serviço, investimento, prazo, diferenciais e problema a resolver."],
                ["02", "Gere uma base estruturada", "A proposta sai com apresentação, diagnóstico, solução, metodologia, cronograma, investimento e aceite."],
                ["03", "Revise antes de enviar", "Edite o texto, escolha um tema visual e exporte em PDF quando estiver tudo conferido."],
                ["04", "Compartilhe e acompanhe", "Ative um link público para o cliente visualizar e registrar o aceite com nome e e-mail."],
              ].map(([step, title, text]) => (
                <div key={step} className="grid grid-cols-[42px_1fr] gap-3 border-b border-[var(--border)] p-4 last:border-b-0 sm:grid-cols-[48px_1fr] sm:gap-4 sm:p-5">
                  <span className="flex h-9 w-9 items-center justify-center rounded bg-[var(--surface-2)] text-sm font-extrabold text-[var(--sky)]">
                    {step}
                  </span>
                  <div>
                    <h2 className="font-extrabold">{title}</h2>
                    <p className="mt-1 text-sm leading-6 text-[var(--muted)]">{text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <footer className="border-t border-[var(--border)] py-5 text-sm leading-6 text-[var(--muted)]">
          Feito para freelancers, agências, consultores e prestadores de serviço que precisam enviar propostas comerciais com mais clareza.
        </footer>
      </div>
    </main>
  );
}
