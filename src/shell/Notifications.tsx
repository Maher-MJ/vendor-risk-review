import { Bell, FileQuestion, Inbox } from "lucide-react";
import { useState } from "react";
import { assessment } from "../data";
import { firstFinding, unfinished } from "../lib/review";
import { openFinding } from "../lib/route";

const notices = [
  {
    icon: FileQuestion,
    title: "Missing subprocessor list",
    text: `Waiting for ${assessment.vendor.name}`,
    finding: unfinished.id,
  },
  {
    icon: Inbox,
    title: "Assessment complete",
    text: `${assessment.vendor.name}, Oct 5`,
    finding: firstFinding.id,
  },
];

interface Props {
  open: boolean;
  setOpen: (open: boolean) => void;
}

export function Notifications({ open, setOpen }: Props) {
  const [read, setRead] = useState(false);
  return (
    <div className="popup">
      <button
        type="button"
        className="bell"
        aria-label={read ? "Notifications" : "Notifications, 2 new"}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <Bell size={17} />
        {!read && <i />}
      </button>
      {open && (
        <div className="menu notices">
          <header>
            <h2>Notifications</h2>
            {!read && (
              <button type="button" onClick={() => setRead(true)}>
                Mark all as read
              </button>
            )}
          </header>
          {notices.map(({ icon: Icon, ...n }) => (
            <button
              key={n.title}
              type="button"
              className="notice"
              onClick={() => {
                setOpen(false);
                setRead(true);
                openFinding(n.finding);
              }}
            >
              <Icon size={17} />
              <span>
                {n.title}
                <small>{n.text}</small>
              </span>
              {!read && <i />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
