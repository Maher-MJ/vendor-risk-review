import { useEffect, useRef, useState, type Dispatch } from "react";
import { CorrectionForm, EvidenceViewer, StatusBadge } from "../components";
import { now } from "../lib/clock";
import type { Action } from "../lib/reducer";
import {
  badgeFor,
  doubtedSources,
  findingById,
  periodCheck,
  queueReason,
  sourceOf,
  standing,
  type State,
} from "../lib/review";
import { Panel } from "../shell/Panel";
import { AgentClaim } from "./AgentClaim";
import { ChangeDialog } from "./ChangeDialog";
import { SourceList } from "./SourceList";
import { YourCall } from "./YourCall";

interface Props {
  state: State;
  dispatch: Dispatch<Action>;
  onOpen: (id: string) => void;
  onDecide: () => void;
}

export function FindingDetail({ state, dispatch, onOpen, onDecide }: Props) {
  const finding = findingById(state.selected);
  const source = sourceOf(finding);
  const review = state.reviews[finding.id];
  const reason = queueReason(state, finding);
  const doubted = doubtedSources(state).includes(source.id);
  const check = periodCheck(finding);
  const mismatch = check && !check.ok ? check : undefined;

  const [panel, setPanel] = useState<"" | "correct" | "change">("");
  // The finding answered just now. Only that answer animates in.
  const [fresh, setFresh] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const pane = useRef<HTMLElement>(null);
  const call = useRef<HTMLElement>(null);
  const focusHeading = () => heading.current?.focus({ preventScroll: true });

  useEffect(() => {
    setPanel("");
    setFresh("");
    pane.current?.scrollTo({ top: 0 });
  }, [finding.id]);
  useEffect(() => {
    if (!fresh) return;
    focusHeading();
    call.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [fresh]);
  const open = (id: string) => {
    onOpen(id);
    focusHeading();
  };

  return (
    <main className="detail pane" ref={pane}>
      <header className="detail-head">
        <p className="detail-meta">
          <span className="num">{finding.id}</span>
          <span className="why" data-hot={!!mismatch || (doubted && !review) || undefined}>
            {reason ?? "Cleared by the agent"}
          </span>
        </p>
        <div className="detail-title">
          <h2 ref={heading} tabIndex={-1}>
            {finding.control}
          </h2>
          {review?.kind === "corrected" && (
            <StatusBadge status={finding.status} severity={finding.severity} struck />
          )}
          <StatusBadge {...badgeFor(state, finding)} />
        </div>
      </header>

      <div className="compare">
        <AgentClaim finding={finding} mark={mismatch?.claimText} />
        <EvidenceViewer finding={finding} source={source} emphasis={mismatch?.endText}>
          <SourceList state={state} finding={finding} onOpen={open} />
        </EvidenceViewer>
      </div>

      <YourCall
        ref={call}
        state={state}
        finding={finding}
        fresh={fresh === finding.id}
        dispatch={dispatch}
        onOpen={open}
        onAgree={() => {
          dispatch({ type: "agree", id: finding.id, at: now() });
          setFresh(finding.id);
        }}
        onCorrect={() => setPanel("correct")}
        onChange={() => setPanel("change")}
        onDecide={onDecide}
      />

      {panel === "correct" && (
        <Panel title={`Correct ${finding.id}`} close={() => setPanel("")} side>
          <CorrectionForm
            key={finding.id}
            finding={finding}
            onCancel={() => setPanel("")}
            onSave={correction => {
              dispatch({ type: "correct", id: finding.id, at: now(), ...correction });
              setPanel("");
              setFresh(finding.id);
            }}
          />
        </Panel>
      )}
      {panel === "change" && (
        <ChangeDialog
          finding={finding}
          standing={standing(state, finding)}
          reviewed={!!review}
          dispatch={dispatch}
          close={() => {
            setPanel("");
            focusHeading();
          }}
        />
      )}
    </main>
  );
}
