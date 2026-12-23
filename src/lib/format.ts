// Matches the timestamps in the agent run.
const timeZone = "UTC";
export const time = (at: number) =>
  new Date(at).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone });
export const day = (at: number) =>
  new Date(at).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone });
export const dateTime = (at: number) =>
  new Date(at).toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone,
  });
export const dayTime = (at: number) =>
  new Date(at).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone,
  });
export const shortDate = (date: Date) =>
  date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone });
export const percent = (value: number) => `${Math.round(value * 100)}%`;
export const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
export const list = (items: string[]) => new Intl.ListFormat("en-US").format(items);

export function duration(from: string, to: string) {
  const minutes = Math.round((Date.parse(to) - Date.parse(from)) / 60_000);
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

/** ["Customer PII", "Transaction metadata"] → "Customer PII, transaction metadata" */
export const inline = ([first = "", ...rest]: string[]) =>
  [first, ...rest.map(item => item.charAt(0).toLowerCase() + item.slice(1))].join(", ");
