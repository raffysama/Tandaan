import { ApiConnectionTest } from "../../components/api-connection-test";

const photoCards = Array.from({ length: 4 });

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <nav className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:h-20 sm:px-6 lg:px-8">
          <a
            href="/"
            className="shrink-0 text-lg font-bold tracking-tight text-primary sm:text-xl"
          >
            Tandaan Studio
          </a>

          <div className="flex shrink-0 items-center gap-3 sm:gap-6">
            <a
              href="/login"
              className="text-sm font-medium text-foreground transition hover:text-primary"
            >
              Login
            </a>

            <a
              href="/register"
              className="rounded-lg bg-primary px-3 py-2 text-xs font-medium text-white transition hover:opacity-90 sm:px-5 sm:py-2.5 sm:text-sm"
            >
              Register
            </a>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="mx-auto grid max-w-7xl items-center gap-16 px-6 py-20 lg:grid-cols-2 lg:px-8 lg:py-28">
        <div className="max-w-xl">
          <p className="mb-5 text-sm font-semibold uppercase tracking-widest text-primary">
            ID Photo Preparation
          </p>

          <h1 className="text-4xl font-semibold leading-tight tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            ID photos, ready for printing.
          </h1>

          <p className="mt-6 max-w-lg text-base leading-8 text-muted">
            Prepare professional ID photos and print-ready layouts in just a few
            steps. Upload a photo, select your requirements, and let Tandaan
            handle the rest.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <a
              href="/sign-up"
              className="rounded-lg bg-primary px-6 py-3 text-sm font-medium text-white transition hover:opacity-90"
            >
              Get started
            </a>

            <a
              href="#how-it-works"
              className="text-sm font-medium text-foreground transition hover:text-primary"
            >
              See how it works →
            </a>
          </div>

          <p className="mt-6 text-xs text-muted">
            Made for photo studios, printing shops, and small businesses.
          </p>
        </div>

        {/* Print Layout Preview */}
        <div className="rounded-2xl border border-border bg-surface p-6 sm:p-10">
          <div className="mx-auto max-w-sm rounded-lg bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <span className="text-xs font-semibold text-foreground">
                PRINT PREVIEW
              </span>

              <span className="text-xs text-muted">4R · 4 × 6 in</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {photoCards.map((_, index) => (
                <div
                  key={index}
                  className="aspect-[3/4] overflow-hidden border border-dashed border-border bg-[#edf2f5] p-2"
                >
                  <div className="flex h-full flex-col items-center justify-center bg-[#dce6eb]">
                    <div className="h-12 w-12 rounded-full bg-[#9bafbb]" />
                    <div className="mt-2 h-16 w-24 rounded-t-full bg-[#9bafbb]" />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
              <span className="text-xs text-muted">Automatically arranged</span>

              <span className="text-xs font-medium text-primary">
                Print ready
              </span>
            </div>
          </div>

          <p className="mt-5 text-center text-xs text-muted">
            A simple preview of your print-ready layout
          </p>
        </div>
      </section>
      {/* Temporary API Connection Test */}
      <section className="mx-auto max-w-7xl px-6 py-8 lg:px-8">
        <ApiConnectionTest />
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-border">
        <div className="mx-auto max-w-7xl px-6 py-6 lg:px-8">
          <p className="text-center text-xs text-muted">
            © 2026 Tandaan Studio. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}
