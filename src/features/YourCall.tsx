import type { Dispatch, ReactNode, Ref } from "react";
import { Icon, ProofScene } from "../components";
import { vendorName } from "../data";
import { now } from "../lib/clock";
import { list, percent } from "../lib/format";
import { pictureFor } from "../lib/pictures";
import type { Action } from "../lib/reducer";
import {
  dependents,
  doubtedSources,
  queueReason,
  restsOn,
  sourceOf,
  unreviewed,
  waitsOn,
  type Review,
  type State,
} from "../lib/review";
import { STATUS } from "../lib/status";
import type { Finding } from "../lib/types";
import { UndoButton, useUndoTime } from "./UndoButton";

interface Props {
  state: State;
  finding: Finding;
  fresh: boolean;
  dispatch: Dispatch<Action>;
  onOpen: (id: string) => void;
  onAgree: () => void;
  onCorrect: () => void;
  onChange: () => void;
  onDecide: () => void;
  ref?: Ref<HTMLElement>;
}

export function YourCall({ ref, ...props }: Props) {
  const { state, finding, dispatch } = props;
  const review = state.reviews[finding.id];
  const pulled = state.pulledBack[finding.id];
  const picture = pictureFor(finding);
  const undoLeft = useUndoTime(review?.at ?? pulled?.at);
  const undo = undoLeft > 0 && (
    <UndoButton left={undoLeft} onClick={() => dispatch({ type: "undo", id: finding.id, at: now() })} />
  );
  return (
    <section className="call card" ref={ref} aria-labelledby="call-title">
      <header className="card-head">
        <Icon name="you" />
        <h3 id="call-title">Your call</h3>
        {picture && <span className="muted">{picture.tag}</span>}
      </header>
      {picture && <ProofScene picture={picture} />}
      {pulled && !review && (
        <div className="pulled">
          <p>
            <b>You're reviewing this</b> <span className="muted">{pulled.cause}</span>
            {pulled.reason && (
              <>
                <br />"{pulled.reason}"
              </>
            )}
          </p>
          {undo}
        </div>
      )}
      {review ? (
        <Answered {...props} review={review} undo={undo} />
      ) : queueReason(state, finding) ? (
        <Question {...props} />
      ) : (
        <Cleared {...props} />
      )}
    </section>
  );
}

function Question({ state, finding, dispatch, onOpen, onAgree, onCorrect }: Props) {
  const { agreeLabel, correctLabel, verdict } = STATUS[finding.status];
  const waits = waitsOn(state, finding);
  const doubted = doubtedSources(state).includes(sourceOf(finding).id);
  const unresolved = finding.status === "Unresolved";
  return (
    <div className="act">
      <div className="ask">
        <p>
          {unresolved
            ? "Can you answer this?"
            : doubted
              ? "The report behind this is out of date. Is the agent still right?"
              : "Is the agent right?"}
        </p>
        {waits && (
          <span className="relies">
            It relies on a report not reviewed yet:{" "}
            <button
              type="button"
              className="num"
              title={`Review ${waits} first`}
              onClick={() => onOpen(waits)}
            >
              {waits}
            </button>
          </span>
        )}
      </div>
      {unresolved && state.nudged && (
        <span className="nudged">
          <Icon name="check" />
          The agent is chasing it
        </span>
      )}
      {unresolved && !state.nudged && (
        <button
          className="btn"
          type="button"
          onClick={() => dispatch({ type: "nudge", id: finding.id, at: now() })}
        >
          <Icon name="mail" />
          Chase {vendorName}
        </button>
      )}
      <button className="btn second" type="button" onClick={onAgree}>
        <Icon name="check" />
        {agreeLabel}
      </button>
      <button className={`btn ${verdict ? "no" : "second"}`} type="button" onClick={onCorrect}>
        <Icon name="pencil" />
        {correctLabel}
      </button>
    </div>
  );
}

function Cleared({ state, finding, dispatch, onOpen, onChange }: Props) {
  const waits = waitsOn(state, finding);
  const rests = restsOn(state, finding);
  const sure = `${percent(finding.confidence)} sure`;
  return (
    <div className="done" data-kind="cleared">
      <Icon name="shield" />
      <div>
        <b>The agent cleared this</b>
        {waits ? (
          <span className="relies">
            {sure}, but it relies on the report in{" "}
            <button type="button" className="num" onClick={() => onOpen(waits)}>
              {waits}
            </button>
          </span>
        ) : (
          <span className="muted">
            {sure}
            {rests?.confirmed && `, and you confirmed ${rests.id}, which it relies on`}
          </span>
        )}
      </div>
      <span className="done-acts">
        <button
          className="btn second"
          type="button"
          onClick={() => dispatch({ type: "agree", id: finding.id, at: now() })}
        >
          <Icon name="check" />
          Keep it
        </button>
        <button className="btn no" type="button" onClick={onChange}>
          <Icon name="pencil" />
          Change it
        </button>
      </span>
    </div>
  );
}

function Answered({
  state,
  finding,
  fresh,
  review,
  undo,
  onOpen,
  onChange,
  onDecide,
}: Props & { review: Review; undo: ReactNode }) {
  const next = unreviewed(state).find(f => f.id !== finding.id);
  const doubted = doubtedSources(state).includes(sourceOf(finding).id);
  const sentBack = review.kind === "corrected" && doubted ? dependents(finding.id) : [];
  return (
    <div className="done" data-kind={review.kind} data-fresh={fresh || undefined} role="status">
      <Icon name={review.kind === "agreed" ? "check" : "pencil"} />
      <div>
        <b>
          {review.kind === "agreed"
            ? "You agreed with the agent"
            : `You changed this from ${finding.status} to ${STATUS[review.status!].label}`}
        </b>
        {review.cause && <span className="muted">{review.cause}</span>}
        {review.reason && <p>"{review.reason}"</p>}
      </div>
      <span className="done-acts">
        {undo || (
          <button className="btn" type="button" onClick={onChange}>
            <Icon name="pencil" />
            Change it
          </button>
        )}
        {next ? (
          <button className="btn second" type="button" onClick={() => onOpen(next.id)}>
            Next: {next.id}
            <Icon name="right" />
          </button>
        ) : (
          <button className="btn primary" type="button" onClick={onDecide}>
            Decide on {vendorName}
            <Icon name="right" />
          </button>
        )}
      </span>
      {sentBack.length > 0 && (
        <p className="ripple">
          <Icon name="link" />
          <span>{list(sentBack.map(f => f.control))} rely on this report, so they're back on your list.</span>
        </p>
      )}
    </div>
  );
}
