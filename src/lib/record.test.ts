import { describe, expect, it } from "vitest";
import { recordText } from "./record";
import { reducer, type Action } from "./reducer";
import { initial } from "./review";

describe("recordText", () => {
  it("includes the decision, the reason and every finding", () => {
    const actions: Action[] = [
      { type: "choose", choice: "escalate" },
      { type: "rationale", text: "The SOC 2 report is out of date" },
      { type: "sign", at: Date.UTC(2026, 9, 5, 9, 10) },
    ];
    const text = recordText(actions.reduce(reducer, initial()));
    expect(text).toContain("Northwind Analytics: Escalated to the CISO");
    expect(text).toContain("Reason: The SOC 2 report is out of date");
    expect(text.match(/^- F-0\d/gm)).toHaveLength(6);
    expect(text).toContain("Evidence: SOC 2 Type II, p.1 (out of date)");
  });
});
