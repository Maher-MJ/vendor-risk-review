import type { Finding } from "./types";

export interface PeriodCheck {
  periodStart: Date;
  periodEnd: Date;
  windowStart: Date;
  assessedOn: Date;
  daysSinceEnd: number;
  daysInWindow: number;
  ok: boolean;
  endText: string;
  claimText: string;
}

const DAY = 86_400_000;
// Reports are usually issued within three months of the period they cover.
const ISSUE_DAYS = 92;
const utc = (text: string) => new Date(`${text} UTC`);
const day = (iso: string) => new Date(iso.slice(0, 10) + "T00:00:00Z");
const days = (from: Date, to: Date) => Math.round((to.getTime() - from.getTime()) / DAY);

/** Compares the period in the quote with the one the agent claimed. */
export function checkPeriod(finding: Finding, assessedAt: string): PeriodCheck | null {
  const period = /period: (\w+ \d+, \d{4}) to (\w+ \d+, \d{4})/.exec(finding.evidence.quote);
  const claim = /last (\d+) months/.exec(finding.reasoning ?? "");
  if (!period || !claim) return null;
  const periodStart = utc(period[1]!);
  const periodEnd = utc(period[2]!);
  const assessedOn = day(assessedAt);
  const windowStart = new Date(assessedOn);
  windowStart.setUTCMonth(windowStart.getUTCMonth() - Number(claim[1]));
  const windowDays = days(windowStart, assessedOn);
  const daysSinceEnd = days(periodEnd, assessedOn);
  const daysInWindow = Math.max(0, Math.min(windowDays, windowDays - daysSinceEnd));
  return {
    periodStart,
    periodEnd,
    windowStart,
    assessedOn,
    daysSinceEnd,
    daysInWindow,
    ok: daysInWindow >= windowDays - ISSUE_DAYS,
    endText: period[2]!,
    claimText: claim[0],
  };
}
