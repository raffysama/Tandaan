import Link from "next/link";

function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-3">
      <span
        className={`flex h-10 w-10 items-center justify-center rounded-xl ${
          inverted ? "bg-white" : "bg-[#0B5A7F]"
        }`}
      >
        <span
          className={`h-4 w-4 rounded-full border-[3px] ${
            inverted ? "border-[#0B5A7F]" : "border-white"
          }`}
        />
      </span>
      <span className="leading-tight">
        <span
          className={`block text-base font-semibold ${
            inverted ? "text-white" : "text-[#12263A]"
          }`}
        >
          Tandaan Studio
        </span>
        <span
          className={`block text-xs ${
            inverted ? "text-white/70" : "text-slate-500"
          }`}
        >
          ID Photo Generator
        </span>
      </span>
    </Link>
  );
}

const steps = [
  { n: "01", text: "Upload the customer's photo" },
  { n: "02", text: "Set sizes, backgrounds, and quantities" },
  { n: "03", text: "Download a print-ready layout" },
];

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-2">
      <aside className="hidden flex-col justify-between bg-[#0B5A7F] p-12 text-white lg:flex">
        <Logo inverted />

        <div className="max-w-md">
          <p className="text-xs font-semibold tracking-widest text-white/70">
            ID PHOTO PREPARATION &amp; PRINTING
          </p>
          <h2 className="mt-4 text-5xl font-bold leading-tight">
            ID photos.
            <br />
            Ready to print.
          </h2>
          <p className="mt-5 text-base leading-relaxed text-white/80">
            Automatic background and layout processing, so your shop spends less
            time editing and more time serving customers.
          </p>

          <div className="mt-8 rounded-2xl bg-white/10 p-4 ring-1 ring-white/15">
            <div className="mb-3 flex items-center justify-between text-xs text-white/80">
              <span>Print Sheet Preview</span>
              <span className="rounded-full bg-white/15 px-2.5 py-1">
                4R · Print Ready
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="flex aspect-square items-center justify-center rounded-md bg-white/90"
                >
                  <span className="h-5 w-5 rounded-full border-[3px] border-[#0B5A7F]/70" />
                </div>
              ))}
            </div>
          </div>

          <ul className="mt-8 space-y-3">
            {steps.map((step) => (
              <li key={step.n} className="flex items-center gap-3 text-sm">
                <span className="flex h-7 w-9 items-center justify-center rounded-md bg-white/15 text-xs font-semibold">
                  {step.n}
                </span>
                <span className="text-white/90">{step.text}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-white/60">
          Made for photo studios and photographers.
        </p>
      </aside>

      <main className="flex items-center justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-sm">
          <div className="mb-10 lg:hidden">
            <Logo />
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
