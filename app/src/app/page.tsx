import Link from "next/link";
import Image from "next/image";

export default function HomePage() {
  return (
    <main className="min-h-screen px-6 py-6">
      <div className="mx-auto flex min-h-[calc(100vh-48px)] max-w-6xl flex-col">
        <header className="flex items-center justify-between border-b border-[var(--border)] pb-5">
          <Link href="/" className="flex items-center gap-1.5">
            <Image
              src="/propflow-icon.png"
              alt="PropFlow Logo"
              width={46}
              height={46}
              priority
            />
            <span className="brand-mark text-2xl">
              <span className="brand-mark__prop">prop</span>
              <span className="brand-mark__flow">flow</span>
            </span>
          </Link>
          <nav className="flex items-center gap-2">
            <Link href="/login" className="btn-outline px-4 py-2 text-sm">
              Entrar
            </Link>
            <Link href="/cadastro" className="btn-primary px-4 py-2 text-sm">
              Começar
            </Link>
          </nav>
        </header>

        <section className="grid flex-1 items-center gap-12 py-14 lg:grid-cols-[1fr_440px]">
          <div className="animate-fade-up">
            <div className="mb-6 inline-flex items-center rounded border border-[var(--border)] bg-[rgba(255,255,255,0.03)] px-3 py-1 text-sm font-extrabold text-[var(--accent)]">
              Propostas comerciais com IA
            </div>

            <h1 className="max-w-3xl text-5xl font-extrabold leading-tight md:text-6xl">
              Propostas claras para fechar serviços com mais confiança.
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-8 text-[var(--muted)]">
              Preencha os dados do cliente, revise o texto com calma e exporte uma proposta comercial pronta para enviar.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/cadastro" className="btn-primary px-6 py-3 text-base">
                Criar proposta grátis
              </Link>
              <Link href="/login" className="btn-outline px-6 py-3 text-base">
                Acessar minha conta
              </Link>
            </div>
          </div>

          <div className="card animate-fade-up p-0">
            <div className="border-b border-[var(--border)] p-5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-extrabold">Fluxo de proposta</span>
                <span className="rounded bg-[rgba(32,199,178,0.12)] px-2.5 py-1 text-xs font-extrabold text-[var(--accent)]">
                  Pronto em minutos
                </span>
              </div>
            </div>

            <div className="grid gap-0">
              {[
                ["01", "Briefing", "Empresa, cliente, serviço, investimento e prazo."],
                ["02", "Texto consultivo", "Diagnóstico, escopo, metodologia e próximos passos."],
                ["03", "Revisão final", "Editor amplo, tema visual e exportação em PDF."],
              ].map(([step, title, text]) => (
                <div key={step} className="grid grid-cols-[48px_1fr] gap-4 border-b border-[var(--border)] p-5 last:border-b-0">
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

        <footer className="border-t border-[var(--border)] py-5 text-sm text-[var(--muted)]">
          PropFlow organiza propostas para freelancers, agências e prestadores de serviço.
        </footer>
      </div>
    </main>
  );
}
