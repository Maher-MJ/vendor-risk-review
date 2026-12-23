import { describe, expect, it } from "vitest";
import { reducer, type Action } from "./reducer";
import {
  badgeFor,
  cleared,
  findingById,
  initial,
  missing,
  periodCheck,
  queue,
  restsOn,
  uncovered,
  unreviewed,
  waitsOn,
  type State,
} from "./review";

const ids = (list: { id: string }[]) => list.map(f => f.id);
const correct = (state: State) =>
  reducer(state, {
    type: "correct",
    id: "F-03",
    at: 2,
    status: "Gap",
    severity: "High",
    cause: "Misread a date",
    reason: "The period ended a year ago",
  });

describe("checkPeriod", () => {
  it("flags a report that ended before the claimed window", () => {
    expect(periodCheck(findingById("F-03"))).toMatchObject({ daysSinceEnd: 370, daysInWindow: 0, ok: false });
  });
  it("accepts a recent report", () => {
    const f = {
      ...findingById("F-03"),
      evidence: { doc: "SOC 2", quote: "Report period: September 1, 2025 to August 31, 2026." },
    };
    expect(periodCheck(f)?.ok).toBe(true);
  });
});

describe("review queue", () => {
  it("puts F-03 first and leaves out cleared findings", () =>
    expect(ids(queue(initial()))).toEqual(["F-03", "F-02", "F-04", "F-05"]));
  it("reopens findings that cite the same report when F-03 is corrected", () => {
    const state = correct(reducer(initial(), { type: "agree", id: "F-05", at: 1 }));
    expect(ids(unreviewed(state))).toEqual(["F-01", "F-02", "F-04", "F-05"]);
  });
  it("suggests a condition for the correction, switched off", () => {
    const state = correct(initial());
    expect(state.conditions.at(-1)).toMatchObject({ findingId: "F-03", on: false, from: "suggested" });
    expect(ids(uncovered(state))).toEqual(["F-03"]);
  });
  it("restores the queue when the correction is undone", () => {
    const state = reducer(correct(initial()), { type: "undo", id: "F-03", at: 3 });
    expect(ids(queue(state))).toEqual(["F-03", "F-02", "F-04", "F-05"]);
    expect(state.conditions).toHaveLength(3);
  });
});

describe("waitsOn", () => {
  it("points to F-03 until it is reviewed", () => {
    const f = findingById("F-01");
    expect(waitsOn(initial(), f)).toBe("F-03");
    expect(waitsOn(reducer(initial(), { type: "agree", id: "F-03", at: 1 }), f)).toBeUndefined();
    expect(waitsOn(initial(), findingById("F-06"))).toBeUndefined();
  });
});

describe("changing a cleared finding", () => {
  const pullBack = (state: State) =>
    reducer(state, { type: "pullBack", id: "F-01", at: 5, cause: "Missing context", reason: "" });
  it("moves it to the queue", () => {
    const state = pullBack(initial());
    expect(ids(cleared(state))).toEqual(["F-06"]);
    expect(ids(unreviewed(state))).toContain("F-01");
  });
  it("can be undone", () => {
    expect(ids(cleared(reducer(pullBack(initial()), { type: "undo", id: "F-01", at: 6 })))).toEqual([
      "F-01",
      "F-06",
    ]);
    const changed = reducer(pullBack(initial()), {
      type: "correct",
      id: "F-01",
      at: 5,
      status: "Gap",
      severity: "Low",
      cause: "Missing context",
      reason: "Backups aren't covered",
    });
    expect(ids(cleared(changed))).toEqual(["F-06"]);
    expect(ids(cleared(reducer(changed, { type: "undo", id: "F-01", at: 7 })))).toEqual(["F-01", "F-06"]);
  });
});

describe("reopening an answered finding", () => {
  const reopen = (state: State) =>
    reducer(state, { type: "pullBack", id: "F-03", at: 40, cause: "New information", reason: "" });
  it("clears the answer and its suggested condition", () => {
    const state = reopen(correct(initial()));
    expect(ids(unreviewed(state))).toContain("F-03");
    expect(state.conditions).toHaveLength(3);
  });
  it("can be undone", () => {
    const state = reducer(reopen(correct(initial())), { type: "undo", id: "F-03", at: 41 });
    expect(state.reviews["F-03"]).toMatchObject({ kind: "corrected", status: "Gap" });
    expect(state.conditions).toHaveLength(4);
  });
});

describe("badgeFor", () => {
  const f03 = findingById("F-03");
  it("marks an unreviewed Pass as a claim", () => {
    expect(badgeFor(initial(), f03)).toMatchObject({ status: "Pass", claim: true });
    expect(badgeFor(reducer(initial(), { type: "agree", id: "F-03", at: 1 }), f03)).toMatchObject({
      status: "Pass",
      claim: false,
    });
    expect(badgeFor(correct(initial()), f03)).toMatchObject({ status: "Gap", claim: false });
  });
  it("does not mark gaps or cleared findings", () => {
    expect(badgeFor(initial(), findingById("F-02")).claim).toBe(false);
    expect(badgeFor(initial(), findingById("F-01")).claim).toBe(false);
  });
});

describe("restsOn", () => {
  const f01 = findingById("F-01");
  it("follows the review of F-03", () => {
    expect(restsOn(initial(), f01)).toEqual({ id: "F-03", confirmed: false });
    expect(restsOn(reducer(initial(), { type: "agree", id: "F-03", at: 1 }), f01)).toEqual({
      id: "F-03",
      confirmed: true,
    });
  });
  it("is empty once F-03 is corrected", () => expect(restsOn(correct(initial()), f01)).toBeNull());
  it("is empty for a finding with its own source", () =>
    expect(restsOn(initial(), findingById("F-06"))).toBeNull());
});

describe("decision", () => {
  const reason = { type: "rationale", text: "No current independent assurance" } as const;
  it("blocks approval until every finding is reviewed", () =>
    expect(missing(reducer(reducer(initial(), { type: "choose", choice: "conditions" }), reason))).toEqual([
      "Review F-03, F-02, F-04, and F-05",
      "Rate the risk",
    ]));
  it("requires a condition or an accepted risk for open findings", () => {
    let state = correct(initial());
    for (const id of ["F-01", "F-02", "F-04", "F-05"]) state = reducer(state, { type: "agree", id, at: 3 });
    state = [{ type: "choose", choice: "conditions" }, { type: "risk", risk: "High" }, reason].reduce(
      (s, a) => reducer(s, a as Action),
      state,
    );
    expect(missing(state)).toEqual(["Add a condition or accept the risk for F-03"]);
    expect(missing(reducer(state, { type: "accept", ids: ["F-03"], on: true }))).toEqual([]);
    expect(missing(reducer(state, { type: "condition", id: "C-4", on: true }))).toEqual([]);
  });
  it("allows escalation at any time, with a reason", () => {
    const state = reducer(initial(), { type: "choose", choice: "escalate" });
    expect(missing(state)).toEqual(["Give your reason"]);
    expect(missing(reducer(state, reason))).toEqual([]);
  });
});
