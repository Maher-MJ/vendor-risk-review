import { reviewStart } from "../data";

const opened = Date.now();
/** Starts at `reviewStart` (mocked), then runs in real time. */
export const now = () => new Date(new Date(reviewStart).getTime() + (Date.now() - opened)).getTime();
