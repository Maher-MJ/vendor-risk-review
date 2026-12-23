import { useEffect, useState } from "react";
import { assessment } from "../data";

export const pages = {
  overview: "Overview",
  vendors: "Vendors",
  review: "Review",
  run: "Agent run",
  sources: "Sources",
  activity: "Activity",
} as const;
export type Page = keyof typeof pages;

export const workspacePages = ["overview", "vendors"] as const satisfies Page[];
export const vendorPages = ["review", "run", "sources", "activity"] as const satisfies Page[];
export const inVendor = (page: Page) => (vendorPages as readonly Page[]).includes(page);

export const hrefFor = (page: Page, findingId?: string) => `#${page}${findingId ? `-${findingId}` : ""}`;
export const openFinding = (id: string) => {
  location.hash = hrefFor("review", id);
};

function read(): { page: Page; findingId?: string } {
  const hash = location.hash.slice(1);
  const finding = /^review-(F-\d+)$/.exec(hash)?.[1];
  if (finding && assessment.findings.some(f => f.id === finding))
    return { page: "review", findingId: finding };
  return { page: Object.hasOwn(pages, hash) ? (hash as Page) : "review" };
}

export function useRoute() {
  const [route, set] = useState(read);
  useEffect(() => {
    const change = () => set(read());
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  return route;
}
