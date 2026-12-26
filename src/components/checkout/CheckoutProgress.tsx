import { Check } from "lucide-react";

interface CheckoutProgressProps {
  currentStep: 1 | 2 | 3;
}

const STEPS = [
  { number: 1 as const, label: "Delivery Details", shortLabel: "Address" },
  { number: 2 as const, label: "Payment", shortLabel: "Payment" },
  { number: 3 as const, label: "Order Confirmed", shortLabel: "Confirmed" },
];

export function CheckoutProgress({ currentStep }: CheckoutProgressProps) {
  return (
    <nav
      aria-label="Checkout progress"
      className="mb-6 rounded-2xl border border-border bg-surface px-4 py-3.5 shadow-sm sm:mb-8 sm:rounded-full sm:px-8 sm:py-4"
    >
      <ol className="flex items-center justify-between gap-2">
        {STEPS.map((step, idx) => {
          const isCompleted = step.number < currentStep;
          const isCurrent = step.number === currentStep;

          return (
            <li
              key={step.number}
              aria-current={isCurrent ? "step" : undefined}
              className={`flex items-center ${idx < STEPS.length - 1 ? "flex-1" : ""}`}
            >
              <div className="flex items-center gap-2 sm:gap-2.5">
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-bold transition-colors sm:h-8 sm:w-8 ${
                    isCompleted
                      ? "border-teal bg-teal text-white"
                      : isCurrent
                        ? "border-plum bg-plum text-white ring-4 ring-plum/15"
                        : "border-border bg-bg-elevated text-ink-muted"
                  }`}
                >
                  {isCompleted ? (
                    <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={2.75} aria-hidden="true" />
                  ) : (
                    step.number
                  )}
                </span>

                <div className="min-w-0">
                  <span
                    className={`hidden text-xs font-semibold sm:inline ${
                      isCompleted
                        ? "text-teal"
                        : isCurrent
                          ? "text-plum"
                          : "text-ink-muted"
                    }`}
                  >
                    {step.label}
                  </span>
                  <span
                    className={`text-[11px] font-semibold sm:hidden ${
                      isCompleted
                        ? "text-teal"
                        : isCurrent
                          ? "text-plum"
                          : "text-ink-muted"
                    }`}
                  >
                    {step.shortLabel}
                  </span>
                </div>
              </div>

              {idx < STEPS.length - 1 ? (
                <div
                  aria-hidden="true"
                  className={`mx-2 h-0.5 flex-1 rounded-full sm:mx-4 ${
                    isCompleted ? "bg-teal" : "bg-border"
                  }`}
                />
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
