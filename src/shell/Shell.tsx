import {
  Activity,
  ArrowLeft,
  Bot,
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  Files,
  Keyboard,
  LayoutDashboard,
  Moon,
  PanelLeft,
  Search,
  Sun,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { NorthwindLogo } from "../components";
import { assessment, reviewer } from "../data";
import { hrefFor, inVendor, pages, vendorPages, workspacePages, type Page } from "../lib/route";
import { ZaniaLogo } from "./Logo";
import { Notifications } from "./Notifications";
import { SearchPanel } from "./SearchPanel";
import { Shortcuts } from "./Shortcuts";

const icons: Record<Page, LucideIcon> = {
  overview: LayoutDashboard,
  vendors: Building2,
  review: ClipboardCheck,
  run: Bot,
  sources: Files,
  activity: Activity,
};
const typing = (target: EventTarget | null) =>
  target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);

interface Props {
  page: Page;
  waiting: number;
  children: ReactNode;
}

export function Shell({ page, waiting, children }: Props) {
  const [mini, setMini] = useState<boolean | null>(null);
  const [tight, setTight] = useState(() => window.innerWidth < 1400);
  const [dark, setDark] = useState(false);
  const [open, setOpen] = useState<"" | "switch" | "notices" | "search" | "keys">("");
  // Collapsed on small review screens until the user chooses.
  const small = mini ?? (tight && page === "review");

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [dark]);
  useEffect(() => {
    const size = () => setTight(window.innerWidth < 1400);
    const key = (e: KeyboardEvent) => {
      if (document.querySelector("dialog[open]")) return;
      if (e.key === "Escape") setOpen("");
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen("search");
      }
      if (e.key === "?" && !typing(e.target)) setOpen("keys");
    };
    const outside = (e: Event) => {
      if (!(e.target as Element).closest(".popup"))
        setOpen(o => (o === "switch" || o === "notices" ? "" : o));
    };
    window.addEventListener("resize", size);
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", outside);
    return () => {
      window.removeEventListener("resize", size);
      document.removeEventListener("keydown", key);
      document.removeEventListener("pointerdown", outside);
    };
  }, []);

  const { vendor } = assessment;
  const siblings: readonly Page[] = inVendor(page) ? vendorPages : workspacePages;
  const link = (id: Page) => {
    const Icon = icons[id];
    return (
      <a
        key={id}
        className="rail-link"
        href={hrefFor(id)}
        aria-label={pages[id]}
        title={small ? pages[id] : undefined}
        aria-current={page === id ? "page" : undefined}
      >
        <Icon size={17} />
        <span>{pages[id]}</span>
        {id === "review" && waiting > 0 && <em aria-label={`${waiting} waiting`}>{waiting}</em>}
      </a>
    );
  };
  const rail = (label: string, Icon: LucideIcon, onClick: () => void) => (
    <button
      type="button"
      className="rail-link"
      title={small ? label : undefined}
      aria-label={label}
      onClick={onClick}
    >
      <Icon size={17} />
      <span>{label}</span>
    </button>
  );

  return (
    <div className="shell" data-mini={small || undefined}>
      <aside className="rail">
        <div className="brand">
          <a href={hrefFor("overview")} aria-label="Zania, overview">
            <ZaniaLogo />
          </a>
          <button
            type="button"
            className="icon-btn"
            aria-label="Toggle sidebar"
            aria-expanded={!small}
            onClick={() => setMini(!small)}
          >
            <PanelLeft size={17} />
          </button>
        </div>
        {inVendor(page) ? (
          <nav key="vendor" className="rail-menu" data-from="right" aria-label={vendor.name}>
            <a
              className="rail-link rail-back"
              href={hrefFor("vendors")}
              title={small ? "All vendors" : undefined}
              aria-label="Back to all vendors"
            >
              <ArrowLeft size={17} />
              <span>All vendors</span>
            </a>
            <h2 className="rail-vendor" title={small ? vendor.name : undefined}>
              <NorthwindLogo size={22} />
              <span>{vendor.name}</span>
            </h2>
            {vendorPages.map(link)}
          </nav>
        ) : (
          <nav key="workspace" className="rail-menu" data-from="left" aria-label="Main">
            {workspacePages.map(link)}
          </nav>
        )}
        <div className="rail-foot">
          {rail("Keyboard shortcuts", Keyboard, () => setOpen("keys"))}
          {rail(dark ? "Light mode" : "Dark mode", dark ? Sun : Moon, () => setDark(!dark))}
          <div className="profile">
            <i>{reviewer.name[0]}</i>
            <p>
              <b>{reviewer.name}</b>
              <span>{reviewer.role}</span>
            </p>
          </div>
        </div>
      </aside>

      <div className="stage">
        <header className="topbar">
          <nav aria-label="Breadcrumb" className="crumbs">
            {inVendor(page) && (
              <>
                <a href={hrefFor("vendors")}>Vendors</a>
                <ChevronRight size={13} />
                <a href={hrefFor("review")}>{vendor.name}</a>
                <ChevronRight size={13} />
              </>
            )}
            <div className="popup">
              <button
                type="button"
                className="crumb-now"
                aria-expanded={open === "switch"}
                onClick={() => setOpen(open === "switch" ? "" : "switch")}
              >
                {pages[page]}
                <ChevronDown size={14} />
              </button>
              {open === "switch" && (
                <div className="menu start">
                  {siblings.map(id => (
                    <a key={id} href={hrefFor(id)} onClick={() => setOpen("")}>
                      {pages[id]}
                      {id === page && <Check size={15} />}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </nav>
          <button
            type="button"
            className="bell"
            aria-label="Search"
            title="Search, ⌘K"
            onClick={() => setOpen("search")}
          >
            <Search size={17} />
          </button>
          <Notifications open={open === "notices"} setOpen={show => setOpen(show ? "notices" : "")} />
        </header>
        <div className="sheet">{children}</div>
      </div>

      {open === "search" && <SearchPanel close={() => setOpen("")} />}
      {open === "keys" && <Shortcuts close={() => setOpen("")} />}
    </div>
  );
}
