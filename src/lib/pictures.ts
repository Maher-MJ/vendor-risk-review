import { drawings, sources } from "../data";
import type { PeriodCheck } from "./checks";
import { shortDate } from "./format";
import { findingById, periodCheck, sourceOf, voucherOf } from "./review";
import type { Finding, Picture, Scene } from "./types";

function timeline(check: PeriodCheck, pin: string, claim?: string): Scene {
  const from = check.periodStart.getTime();
  const at = (date: Date) => ((date.getTime() - from) / (check.assessedOn.getTime() - from)) * 100;
  return {
    kind: "timeline",
    from: shortDate(check.periodStart),
    until: shortDate(check.periodEnd),
    today: `Assessed ${shortDate(check.assessedOn)}`,
    covered: at(check.periodEnd),
    days: check.ok ? 0 : check.daysSinceEnd,
    pin: check.ok ? "Up to date" : pin,
    claim: claim ? { text: claim, from: at(check.windowStart) } : undefined,
  };
}

export function pictureFor(finding: Finding): Picture | null {
  const check = periodCheck(finding);
  if (check)
    return {
      title: check.ok ? "The report is current" : "The report is out of date",
      text: check.ok
        ? `It ended ${check.daysSinceEnd} days before this assessment.`
        : `It ended ${check.daysSinceEnd} days ago, and covers ${check.daysInWindow === 0 ? "none" : `only ${check.daysInWindow} days`} of the ${check.claimText}.`,
      alt: `The report covers ${shortDate(check.periodStart)} to ${shortDate(check.periodEnd)}. The agent said it covers the ${check.claimText}.`,
      tag: "Date check",
      scene: timeline(check, "days not covered", `"The ${check.claimText}"`),
    };
  if (drawings[finding.id]) return drawings[finding.id]!;
  const voucher = voucherOf(finding);
  const borrowed = voucher ? periodCheck(findingById(voucher)) : null;
  if (!borrowed || borrowed.ok) return null;
  const until = shortDate(borrowed.periodEnd);
  return {
    title: `Only proven until ${until}`,
    text: `The proof is in the ${sources.find(s => s.id === sourceOf(finding).id)!.name}, and that report is out of date.`,
    alt: `The proof stops on ${until}, ${borrowed.daysSinceEnd} days before this assessment.`,
    tag: "Date check",
    scene: timeline(borrowed, "days without proof"),
  };
}
