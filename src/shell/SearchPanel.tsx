import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { assessment } from "../data";
import { findings } from "../lib/review";
import { hrefFor, inVendor, pages, type Page } from "../lib/route";
import { Panel } from "./Panel";

export function SearchPanel({ close }: { close: () => void }) {
  const [query, setQuery] = useState("");
  const [at, setAt] = useState(0);
  const entries = [
    ...findings.map(f => ({
      key: f.id,
      label: f.control,
      kind: f.id,
      text: `${f.id} ${f.evidence.doc} ${f.evidence.quote}`,
      href: hrefFor("review", f.id),
    })),
    ...(Object.keys(pages) as Page[]).map(id => ({
      key: id,
      label: pages[id],
      kind: inVendor(id) ? assessment.vendor.name : "Page",
      text: inVendor(id) ? assessment.vendor.name : "",
      href: hrefFor(id),
    })),
  ].filter(e => `${e.label} ${e.text}`.toLowerCase().includes(query.trim().toLowerCase()));
  const pick = (href: string) => {
    location.hash = href;
    close();
  };
  return (
    <Panel title="Search" close={close}>
      <input
        type="search"
        id="search"
        autoComplete="off"
        value={query}
        placeholder="Find a vendor, control or page"
        aria-label="Search the workspace"
        onChange={e => {
          setQuery(e.target.value);
          setAt(0);
        }}
        onKeyDown={e => {
          if (e.key === "Enter" && entries[at]) pick(entries[at].href);
          if ((e.key === "ArrowDown" || e.key === "ArrowUp") && entries.length) {
            e.preventDefault();
            setAt((at + (e.key === "ArrowDown" ? 1 : -1) + entries.length) % entries.length);
          }
        }}
      />
      <div className="results">
        {entries.length === 0 && <p>No matches. Try another word.</p>}
        {entries.map((e, i) => (
          <button
            key={e.key}
            type="button"
            data-on={i === at || undefined}
            onMouseMove={() => setAt(i)}
            onClick={() => pick(e.href)}
          >
            {e.label}
            <small>{e.kind}</small>
            <ArrowUpRight size={14} />
          </button>
        ))}
      </div>
    </Panel>
  );
}
