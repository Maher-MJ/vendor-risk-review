import { Search, type LucideIcon } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";

export function Table({
  label,
  cols,
  heads,
  plain,
  children,
}: {
  label: string;
  cols: string;
  heads: [LucideIcon, string][];
  plain?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="table-wrap">
      <div
        className="table"
        data-plain={plain || undefined}
        role="table"
        aria-label={label}
        style={{ "--cols": cols } as CSSProperties}
      >
        <div className="tr th" role="row">
          {heads.map(([Icon, head]) => (
            <span key={head} role="columnheader">
              <Icon size={16} />
              {head}
            </span>
          ))}
          {!plain && <span role="columnheader" aria-label="Open" />}
        </div>
        {children}
      </div>
    </div>
  );
}

interface FiltersProps {
  label: string;
  options: [name: string, count: number][];
  value: string;
  onChange: (name: string) => void;
  search?: { query: string; onQuery: (query: string) => void; placeholder: string };
}

export function Filters({ label, options, value, onChange, search }: FiltersProps) {
  return (
    <div className="filters">
      <div role="group" aria-label={label}>
        {options.map(([name, count]) => (
          <button key={name} type="button" aria-pressed={value === name} onClick={() => onChange(name)}>
            {name}
            <span className="num">{count}</span>
          </button>
        ))}
      </div>
      {search && (
        <label>
          <Search size={15} />
          <input
            type="search"
            value={search.query}
            placeholder={search.placeholder}
            aria-label={search.placeholder}
            onChange={e => search.onQuery(e.target.value)}
          />
        </label>
      )}
    </div>
  );
}
