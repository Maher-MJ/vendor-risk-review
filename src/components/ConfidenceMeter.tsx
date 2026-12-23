import { percent } from "../lib/format";

const word = (value: number) => (value >= 0.9 ? "Very sure" : value >= 0.7 ? "Fairly sure" : "Not sure");

/** Always grey: confidence is not a grade. */
export function ConfidenceMeter({ value }: { value: number }) {
  return (
    <span
      className="meter"
      role="img"
      aria-label={`Agent's confidence: ${percent(value)}, ${word(value).toLowerCase()}`}
      title="The agent's confidence"
    >
      <span className="meter-track">
        <i style={{ width: percent(value) }} />
      </span>
      <span className="num">{percent(value)}</span>
      <span className="muted">{word(value)}</span>
    </span>
  );
}
