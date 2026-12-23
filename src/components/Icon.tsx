const paths = {
  check: "m5 12.5 4.5 4.5L19 7.5",
  shield: "M12 3.5 5 6v5.5c0 4.300 2.900 7.700 7 9 4.100-1.300 7-4.700 7-9V6z",
  agent: "M5 9h14v10H5zM12 9V5.500M9 4.500h6M9.500 13v1.500M14.500 13v1.500",
  gap: "M12 4.5v9M12 19v.2",
  open: "M12 7.5V12l3 2M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17z",
  file: "M7 3.5h7l4 4v13H7zM14 3.5v4h4M10 12h5M10 15.5h5",
  pencil: "m5 19 .8-3.6L16 5.2l2.8 2.8L8.6 18.2z",
  undo: "M9 7 5 11l4 4M5 11h9a5 5 0 0 1 0 10h-2",
  right: "m9.5 6 6 6-6 6",
  link: "M10 14a4 4 0 0 0 6 .4l2.6-2.6a4 4 0 0 0-5.7-5.7L11.5 7.500M14 10a4 4 0 0 0-6-.4l-2.6 2.600a4 4 0 0 0 5.7 5.700l1.4-1.4",
  mail: "M4 6.500h16v11H4zM4.5 7l7.5 6 7.5-6",
  plus: "M12 6v12M6 12h12",
  you: "M12 12.500a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20c.8-3.600 3.800-5 7.500-5s6.700 1.400 7.500 5",
  pause: "M9 6v12M15 6v12",
  play: "M8 5.500v13l11-6.500z",
  lock: "M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3",
  key: "M7.500 15.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM11 12h9.500M17 12v3M20.500 12v2",
  server: "M4.500 4.500h15v6.500h-15zM4.500 13h15v6.500h-15zM8 7.750h.01M8 16.250h.01",
  dates: "M5 6.500h14v13H5zM5 10.500h14M9 4v4M15 4v4",
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name, size = 16 }: { name: IconName; size?: number }) {
  return (
    <svg
      className="icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
