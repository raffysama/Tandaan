const steps = [
  "Upload",
  "Select Size",
  "Select Copies",
  "Generate",
  "Download",
];

type StepperProps = {
  currentStep: number;
};

export function Stepper({ currentStep }: StepperProps) {
  return (
    <nav aria-label="Progress" className="border-b border-slate-200 bg-white">
      <ol className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-4 gap-y-3 px-3 py-4 sm:gap-x-6 sm:px-6">
        {steps.map((label, index) => {
          const step = index + 1;
          const isCurrent = step === currentStep;
          const isDone = step < currentStep;

          return (
            <li
              key={label}
              aria-current={isCurrent ? "step" : undefined}
              className="flex items-center gap-2"
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold sm:h-8 sm:w-8 ${
                  isCurrent || isDone
                    ? "bg-[#0B5A7F] text-white"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                {isDone ? "✓" : step}
              </span>

              <span
                className={`whitespace-nowrap text-xs sm:text-sm ${
                  isCurrent ? "font-semibold text-[#12263A]" : "text-slate-500"
                }`}
              >
                {label}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
