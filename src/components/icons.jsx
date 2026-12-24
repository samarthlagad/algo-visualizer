/**
 * A small hand-drawn icon set (24 x 24, 1.75 stroke) so the app needs no icon dependency.
 * Every icon is decorative: the control it sits in carries the accessible name.
 */
const ICONS = {
  sorting: <path d="M5 20v-8M12 20V5M19 20V9" />,
  searching: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M20 20l-4.2-4.2" />
    </>
  ),
  recursion: (
    <>
      <path d="M17 2.5l3 3-3 3" />
      <path d="M4 11V9.5A4 4 0 018 5.5h12" />
      <path d="M7 21.5l-3-3 3-3" />
      <path d="M20 13v1.5a4 4 0 01-4 4H4" />
    </>
  ),
  arrays: (
    <>
      <rect x="3" y="8" width="18" height="8" rx="1.5" />
      <path d="M9 8v8M15 8v8" />
    </>
  ),
  structures: (
    <>
      <path d="M12 3.5l8.5 4.5-8.5 4.5L3.5 8 12 3.5z" />
      <path d="M3.5 12.5L12 17l8.5-4.5" />
      <path d="M3.5 16.5L12 21l8.5-4.5" />
    </>
  ),
  circularQueue: (
    <>
      <path d="M20 12a8 8 0 11-2.5-5.8" />
      <path d="M20.5 3.5v4h-4" />
    </>
  ),
  linkedList: (
    <>
      <rect x="2.5" y="9" width="6" height="6" rx="1.2" />
      <rect x="15.5" y="9" width="6" height="6" rx="1.2" />
      <path d="M8.5 12h7M13.5 10l2 2-2 2" />
    </>
  ),
  doublyLinkedList: (
    <>
      <rect x="2.5" y="9" width="6" height="6" rx="1.2" />
      <rect x="15.5" y="9" width="6" height="6" rx="1.2" />
      <path d="M8.5 10.5h7M13.5 8.7l2 1.8-2 1.8M8.5 13.5h7M10.5 11.7l-2 1.8 2 1.8" />
    </>
  ),
  bst: (
    <>
      <circle cx="12" cy="5.5" r="2.3" />
      <circle cx="6" cy="18" r="2.3" />
      <circle cx="18" cy="18" r="2.3" />
      <path d="M10.6 7.4L7.4 15.8M13.4 7.4l3.2 8.4" />
    </>
  ),
  heap: (
    <>
      <path d="M12 4l9 15.5H3L12 4z" />
      <path d="M8.2 14.5h7.6" />
    </>
  ),
  hashTable: <path d="M5 9h14M5 15h14M10.5 4L8.5 20M15.5 4l-2 16" />,
  graph: (
    <>
      <circle cx="6" cy="6.5" r="2.3" />
      <circle cx="18" cy="8" r="2.3" />
      <circle cx="12" cy="18" r="2.3" />
      <path d="M8.3 6.7l7.4.9M7.3 8.6l3.4 7.3M16.9 10.1l-3.5 5.8" />
    </>
  ),
  performance: <path d="M4 20V11M10 20V4M16 20v-7M21 20H3" />,

  // playback
  first: <path d="M6 5v14M18.5 6l-8 6 8 6" />,
  last: <path d="M18 5v14M5.5 6l8 6-8 6" />,
  prev: <path d="M15 6l-6 6 6 6" />,
  next: <path d="M9 6l6 6-6 6" />,
  play: <path d="M8 5.2v13.6a.6.6 0 00.9.5l10.6-6.8a.6.6 0 000-1L8.9 4.7a.6.6 0 00-.9.5z" fill="currentColor" stroke="none" />,
  pause: <path d="M8 5v14M16 5v14" strokeWidth="3" />,
  reset: (
    <>
      <path d="M3.5 12a8.5 8.5 0 108.5-8.5 9 9 0 00-6.3 2.6L3.5 8" />
      <path d="M3.5 3.5V8H8" />
    </>
  ),
  loop: (
    <>
      <path d="M17 2.5l3 3-3 3" />
      <path d="M4 11V9.5A4 4 0 018 5.5h12" />
      <path d="M7 21.5l-3-3 3-3" />
      <path d="M20 13v1.5a4 4 0 01-4 4H4" />
    </>
  ),
  speed: (
    <>
      <path d="M3.3 17a9 9 0 1117.4 0" />
      <path d="M12 14l3.5-4.5" />
    </>
  ),
  shuffle: (
    <>
      <path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />
    </>
  ),

  // chrome
  menu: <path d="M4 6.5h16M4 12h16M4 17.5h16" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M4.6 4.6L6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4" />
    </>
  ),
  moon: <path d="M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z" />,
};

export default function Icon({ name, size = 16, className = '' }) {
  const body = ICONS[name];
  if (!body) return null;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={`shrink-0 ${className}`}
    >
      {body}
    </svg>
  );
}

