import { lazy, Suspense, useEffect, useState } from 'react';
import ErrorBoundary from './components/ErrorBoundary';
import Icon from './components/icons';

const SortingPage = lazy(() => import('./pages/SortingPage'));
const SearchPage = lazy(() => import('./pages/SearchPage'));
const DataStructuresPage = lazy(() => import('./pages/DataStructuresPage'));
const LinkedListPage = lazy(() => import('./pages/LinkedListPage'));
const BSTPage = lazy(() => import('./pages/BSTPage'));
const GraphPage = lazy(() => import('./pages/GraphPage'));
const PerformancePage = lazy(() => import('./pages/PerformancePage'));
const CircularQueuePage = lazy(() => import('./pages/CircularQueuePage'));
const DoublyLinkedListPage = lazy(() => import('./pages/DoublyLinkedListPage'));
const ArrayOperationsPage = lazy(() => import('./pages/ArrayOperationsPage'));
const HeapPage = lazy(() => import('./pages/HeapPage'));
const HashTablePage = lazy(() => import('./pages/HashTablePage'));
const RecursionPage = lazy(() => import('./pages/RecursionPage'));

const GROUPS = [
  {
    title: 'Algorithms',
    items: [
      { id: 'sorting', label: 'Sorting', icon: 'sorting' },
      { id: 'searching', label: 'Searching', icon: 'searching' },
      { id: 'recursion', label: 'Recursion', icon: 'recursion' },
    ],
  },
  {
    title: 'Data structures',
    items: [
      { id: 'arrays', label: 'Array operations', icon: 'arrays' },
      { id: 'structures', label: 'Stack & queue', icon: 'structures' },
      { id: 'circularQueue', label: 'Circular queue', icon: 'circularQueue' },
      { id: 'linkedList', label: 'Linked list', icon: 'linkedList' },
      { id: 'doublyLinkedList', label: 'Doubly linked list', icon: 'doublyLinkedList' },
      { id: 'bst', label: 'Binary search tree', icon: 'bst' },
      { id: 'heap', label: 'Heap & priority queue', icon: 'heap' },
      { id: 'hashTable', label: 'Hash table', icon: 'hashTable' },
    ],
  },
  {
    title: 'Graphs',
    items: [{ id: 'graph', label: 'Graph editor', icon: 'graph' }],
  },
  {
    title: 'Experiments',
    items: [{ id: 'performance', label: 'Performance lab', icon: 'performance' }],
  },
];

const PAGES = {
  sorting: SortingPage,
  searching: SearchPage,
  structures: DataStructuresPage,
  linkedList: LinkedListPage,
  bst: BSTPage,
  graph: GraphPage,
  performance: PerformancePage,
  arrays: ArrayOperationsPage,
  circularQueue: CircularQueuePage,
  doublyLinkedList: DoublyLinkedListPage,
  heap: HeapPage,
  hashTable: HashTablePage,
  recursion: RecursionPage,
};

const LABELS = Object.fromEntries(GROUPS.flatMap((g) => g.items.map((i) => [i.id, i.label])));

const SHORTCUTS = [
  ['Space', 'play or pause'],
  ['\u2190 \u2192', 'step'],
  ['Home End', 'first or last'],
  ['L', 'loop'],
  ['R', 'reset'],
];

function useTheme() {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('theme') === 'light' ? 'light' : 'dark'; // dark unless the user chose light
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('theme', theme);
    } catch {
      /* storage can be unavailable */
    }
  }, [theme]);

  return [theme, setTheme];
}

function Logo() {
  return (
    <span
      className="flex h-6 w-6 items-center justify-center rounded-[5px] bg-brand text-brand-ink"
      aria-hidden="true"
    >
      <Icon name="sorting" size={14} />
    </span>
  );
}

function ThemeToggle({ theme, onChange }) {
  const options = [
    ['dark', 'moon', 'Dark'],
    ['light', 'sun', 'Light'],
  ];
  return (
    <div role="group" aria-label="Theme" className="grid grid-cols-2 gap-0.5 rounded-md border border-line bg-sunken p-0.5">
      {options.map(([value, icon, label]) => (
        <button
          key={value}
          type="button"
          aria-pressed={theme === value}
          onClick={() => onChange(value)}
          className={`flex items-center justify-center gap-1.5 rounded-[5px] px-2 py-1 text-xs font-medium transition-colors ${
            theme === value ? 'bg-raised text-ink shadow-sm' : 'text-muted hover:text-ink'
          }`}
        >
          <Icon name={icon} size={13} />
          {label}
        </button>
      ))}
    </div>
  );
}

function NavButton({ item, active, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(item.id)}
      aria-current={active ? 'page' : undefined}
      className={`group relative flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left text-[13px] transition-colors duration-100 ${
        active ? 'bg-raised text-ink' : 'text-muted hover:bg-raised/60 hover:text-ink'
      }`}
    >
      <span
        aria-hidden="true"
        className={`absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-brand transition-opacity duration-150 ${
          active ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <Icon
        name={item.icon}
        size={16}
        className={`transition-colors duration-100 ${active ? 'text-brand' : 'text-faint group-hover:text-muted'}`}
      />
      <span className="min-w-0 flex-1 break-words leading-snug">{item.label}</span>
    </button>
  );
}

function SidebarContent({ tab, onSelect, theme, onTheme }) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-12 shrink-0 items-center gap-2.5 border-b border-line px-4">
        <Logo />
        <span className="text-[13px] font-semibold tracking-tight text-ink">Algo Visualizer</span>
      </div>

      <nav aria-label="Visualizers" className="min-h-0 flex-1 overflow-y-auto px-2 pb-3 pt-1">
        {GROUPS.map((group) => (
          <div key={group.title}>
            <p className="px-2.5 pb-1 pt-4 text-[11px] font-medium tracking-wide text-faint">{group.title}</p>
            <ul className="space-y-px">
              {group.items.map((item) => (
                <li key={item.id}>
                  <NavButton item={item} active={tab === item.id} onSelect={onSelect} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="shrink-0 space-y-3 border-t border-line p-3">
        <ul className="flex flex-wrap gap-x-3 gap-y-1.5 text-[11px] text-faint" aria-label="Keyboard shortcuts">
          {SHORTCUTS.map(([keys, what]) => (
            <li key={keys} className="flex items-center gap-1.5">
              <kbd className="kbd">{keys}</kbd>
              {what}
            </li>
          ))}
        </ul>
        <ThemeToggle theme={theme} onChange={onTheme} />
      </div>
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState(() => {
    const fromHash = window.location.hash.slice(1);
    return fromHash in PAGES ? fromHash : 'sorting';
  });
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useTheme();
  const Page = PAGES[tab];

  useEffect(() => {
    window.location.hash = tab;
  }, [tab]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const select = (id) => {
    setTab(id);
    setMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-paper text-ink lg:flex">
      {/* Desktop and laptop: a fixed navigation panel that scrolls on its own */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 border-r border-line bg-sidebar lg:block">
        <SidebarContent tab={tab} onSelect={select} theme={theme} onTheme={setTheme} />
      </aside>

      {/* Tablet and mobile: a slim top bar and a slide-in drawer */}
      <header className="sticky top-0 z-30 flex h-12 items-center gap-3 border-b border-line bg-sidebar px-3 lg:hidden">
        <button
          type="button"
          className="btn btn-icon"
          aria-label="Open navigation"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(true)}
        >
          <Icon name="menu" size={17} />
        </button>
        <Logo />
        <span className="min-w-0 flex-1 truncate text-[13px] font-semibold tracking-tight">{LABELS[tab]}</span>
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <button
            type="button"
            aria-label="Close navigation"
            className="absolute inset-0 bg-black/55"
            onClick={() => setMenuOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw] border-r border-line bg-sidebar shadow-2xl">
            <button
              type="button"
              className="btn btn-icon absolute right-2 top-2"
              aria-label="Close menu"
              onClick={() => setMenuOpen(false)}
            >
              <Icon name="close" size={16} />
            </button>
            <SidebarContent tab={tab} onSelect={select} theme={theme} onTheme={setTheme} />
          </div>
        </div>
      )}

      <main className="min-w-0 flex-1 px-3 py-4 sm:px-6 sm:py-5 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <ErrorBoundary key={tab}>
            <Suspense fallback={<p className="text-sm text-muted">Loading...</p>}>
              <Page />
            </Suspense>
          </ErrorBoundary>
        </div>
      </main>
    </div>
  );
}
