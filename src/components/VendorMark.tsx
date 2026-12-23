import { ArrowUpRight, Check } from "lucide-react";
import type { Choice } from "../lib/review";

export const NorthwindLogo = ({ size = 40 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
    <rect width="48" height="48" rx="13" fill="#2759c9" />
    <path fill="#a4ccff" d="M19 34 32 10l9 24z" />
    <path fill="white" d="M6 34 20 10l13 24h-9l-5-9-5 9z" />
  </svg>
);

export const VendorMark = ({ size, choice }: { size?: number; choice?: Choice | null }) => (
  <span className="vendor-mark" data-choice={choice || undefined}>
    <NorthwindLogo size={size} />
    {choice && (
      <i aria-hidden="true">
        {choice === "escalate" ? (
          <ArrowUpRight size={11} strokeWidth={3} />
        ) : (
          <Check size={11} strokeWidth={3.5} />
        )}
      </i>
    )}
  </span>
);
