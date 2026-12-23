import { useEffect, useState } from "react";
import { now } from "../lib/clock";

export const UNDO_SECONDS = 15;

/** Seconds left to undo. */
export function useUndoTime(at: number | undefined) {
  const [, tick] = useState(0);
  const left = at === undefined ? 0 : Math.max(0, UNDO_SECONDS - (now() - at) / 1000);
  useEffect(() => {
    if (left <= 0) return;
    const timer = setInterval(() => tick(n => n + 1), 200);
    return () => clearInterval(timer);
  }, [at, left <= 0]);
  return left;
}

export function UndoButton({ left, onClick }: { left: number; onClick: () => void }) {
  const around = 2 * Math.PI * 6;
  return (
    <button
      className="btn undo"
      type="button"
      aria-label="Undo"
      title={`Undo within ${UNDO_SECONDS} seconds`}
      onClick={onClick}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="8" cy="8" r="6" />
        <circle
          cx="8"
          cy="8"
          r="6"
          strokeDasharray={around}
          strokeDashoffset={around * (1 - left / UNDO_SECONDS)}
        />
      </svg>
      Undo<span className="num">{Math.ceil(left)}s</span>
    </button>
  );
}
