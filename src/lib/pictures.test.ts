import { describe, expect, it } from "vitest";
import { pictureFor } from "./pictures";
import { findings, findingById } from "./review";

describe("pictureFor", () => {
  it("has a picture with alt text for every finding", () => {
    for (const f of findings) expect(pictureFor(f)?.alt.length, f.id).toBeGreaterThan(20);
  });
  it("builds the timeline from the dates in the quote", () => {
    const { scene } = pictureFor(findingById("F-03"))!;
    if (scene.kind !== "timeline") throw new Error("F-03 should be a timeline");
    expect(scene.days).toBe(370);
    expect(scene.covered).toBeCloseTo((364 / 734) * 100, 0);
    expect(scene.claim!.from).toBeGreaterThan(scene.covered);
  });
  it("uses the report's dates for a finding that cites it", () => {
    const picture = pictureFor(findingById("F-01"))!;
    expect(picture.title).toBe("Only proven until Sep 30, 2025");
    expect(picture.scene).toMatchObject({ kind: "timeline", days: 370, claim: undefined });
  });
});
