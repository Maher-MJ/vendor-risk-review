import { CalendarDays, Database } from "lucide-react";
import { Icon, VendorMark } from "../components";
import { assessment, vendorName } from "../data";
import type { ReactNode, Ref } from "react";
import { count, inline, list, percent, shortDate } from "../lib/format";
import { CHOICES, corrections, unreviewed, type State } from "../lib/review";

export function VendorHeader({
  state,
  title,
  line,
  children,
}: {
  state: State;
  title?: Ref<HTMLHeadingElement>;
  line?: ReactNode;
  children: ReactNode;
}) {
  const { vendor, agentRun } = assessment;
  const choice = state.signedAt === null ? null : state.choice;
  return (
    <header className="outcome">
      <VendorMark size={44} choice={choice} />
      <div>
        <h1 className="outcome-name" ref={title} tabIndex={-1}>
          {vendor.name}
          <span className="tier" data-tier={vendor.tier}>
            {vendor.tier} vendor
          </span>
          {choice && (
            <span className="decided" data-choice={choice}>
              {CHOICES[choice].record}
            </span>
          )}
        </h1>
        <ul className="outcome-facts">
          <li>
            <Database size={13} />
            {inline(vendor.dataAccess)}
          </li>
          <li>
            <CalendarDays size={13} />
            Assessed {shortDate(new Date(agentRun.completedAt))}
          </li>
          {line}
        </ul>
      </div>
      {children}
    </header>
  );
}

export function Outcome({ state, onDecide }: { state: State; onDecide: () => void }) {
  const { overallRisk, recommendation, confidence } = assessment;
  const left = unreviewed(state).length;
  const corrected = corrections(state);
  return (
    <VendorHeader
      state={state}
      line={
        <li className="outcome-agent">
          <Icon name="agent" size={15} />
          <span>
            Agent: <b>{recommendation.toLowerCase()}</b>
            <span className="outcome-rest">
              , {overallRisk.toLowerCase()} risk, {percent(confidence)} sure
            </span>
            {corrected.length > 0 && (
              <strong role="status">, before you corrected {list(corrected.map(f => f.id))}</strong>
            )}
          </span>
        </li>
      }
    >
      <button
        className={left ? "btn second" : "btn primary"}
        type="button"
        onClick={onDecide}
        aria-label={left ? `Decide on ${vendorName}, ${count(left, "finding")} left` : undefined}
      >
        Decide on {vendorName}
        {left > 0 && (
          <span className="btn-count" title={`${count(left, "finding")} left`}>
            {left}
          </span>
        )}
      </button>
    </VendorHeader>
  );
}
