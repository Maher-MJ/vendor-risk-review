import { useEffect, useReducer, useState } from "react";
import { DecisionDialog } from "./features/Decision";
import { DecisionRecord } from "./features/DecisionRecord";
import { FindingDetail } from "./features/FindingDetail";
import { FindingList } from "./features/FindingList";
import { Outcome } from "./features/Outcome";
import { Pages } from "./features/Pages";
import { Tabs, type Tab } from "./features/Tabs";
import { assessment } from "./data";
import { reducer } from "./lib/reducer";
import { cleared, initial, queue, unreviewed } from "./lib/review";
import { inVendor, openFinding, pages, useRoute } from "./lib/route";
import { Shell } from "./shell/Shell";

export function App() {
  const [state, dispatch] = useReducer(reducer, undefined, initial);
  const { page, findingId } = useRoute();
  const [deciding, setDeciding] = useState(false);
  const signed = state.signedAt !== null;
  const needs = queue(state);
  const rest = cleared(state);
  // The tab follows the finding, which can move to "Needs you" after a correction.
  const tab: Tab = needs.some(f => f.id === state.selected) ? "needs" : "cleared";
  const showTab = (to: Tab) =>
    openFinding((to === "needs" ? (unreviewed(state)[0] ?? needs[0]!) : (rest[0] ?? needs[0]!)).id);
  const { controlsEvaluated } = assessment.agentRun;
  const missingResults = `${needs.length + rest.length} of ${controlsEvaluated} controls reported`;

  useEffect(() => {
    if (findingId) dispatch({ type: "select", id: findingId });
  }, [findingId]);
  useEffect(() => {
    document.title = `${pages[page]}, ${inVendor(page) ? assessment.vendor.name : "vendor risk"}`;
  }, [page]);
  useEffect(() => {
    if (page !== "review" || signed) return;
    const key = (e: KeyboardEvent) => {
      if (
        (e.key !== "ArrowDown" && e.key !== "ArrowUp") ||
        document.querySelector("dialog[open]") ||
        /^(INPUT|TEXTAREA)$/.test((e.target as HTMLElement).tagName)
      )
        return;
      e.preventDefault();
      const ids = (tab === "needs" ? needs : rest).map(f => f.id);
      openFinding(
        ids[(ids.indexOf(state.selected) + (e.key === "ArrowDown" ? 1 : -1) + ids.length) % ids.length]!,
      );
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [page, signed, state]);

  return (
    <Shell page={page} waiting={signed ? 0 : unreviewed(state).length}>
      {page !== "review" ? (
        <Pages page={page} state={state} />
      ) : signed ? (
        <DecisionRecord state={state} dispatch={dispatch} />
      ) : (
        <div className="review">
          <Outcome state={state} onDecide={() => setDeciding(true)} />
          <Tabs
            current={tab}
            onChange={showTab}
            tabs={[
              { id: "needs", label: "Needs you", count: unreviewed(state).length },
              { id: "cleared", label: "Cleared by agent", count: rest.length },
            ]}
          />
          <div className="frame" id="frame" role="tabpanel" aria-labelledby={`tab-${tab}`}>
            <FindingList
              state={state}
              items={tab === "needs" ? needs : rest}
              label={tab === "needs" ? "Findings that need you" : "Findings the agent cleared"}
              onSelect={openFinding}
              note={tab === "cleared" ? missingResults : undefined}
            />
            <FindingDetail
              state={state}
              dispatch={dispatch}
              onOpen={openFinding}
              onDecide={() => setDeciding(true)}
            />
          </div>
          {deciding && (
            <DecisionDialog
              state={state}
              dispatch={dispatch}
              onOpen={openFinding}
              close={() => {
                if (unreviewed(state).length) dispatch({ type: "choose", choice: null });
                setDeciding(false);
              }}
              onSigned={() => setDeciding(false)}
            />
          )}
        </div>
      )}
    </Shell>
  );
}
