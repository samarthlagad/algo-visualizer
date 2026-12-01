import { useEffect, useState } from 'react';
import SortingPage from './pages/SortingPage';
import SearchPage from './pages/SearchPage';
import DataStructuresPage from './pages/DataStructuresPage';
import LinkedListPage from './pages/LinkedListPage';
import BSTPage from './pages/BSTPage';
import GraphPage from './pages/GraphPage';

const GROUPS = [
  {
    title: 'Algorithms',
    items: [
      { id: 'sorting', label: 'Sorting', hint: '5 algorithms' },
      { id: 'searching', label: 'Searching', hint: 'Linear, binary' },
    ],
  },
  {
    title: 'Data structures',
    items: [
      { id: 'structures', label: 'Stack & queue', hint: 'LIFO, FIFO' },
      { id: 'linkedList', label: 'Linked list', hint: 'Pointers' },
      { id: 'bst', label: 'Binary search tree', hint: 'Traversals' },
    ],
  },
  {
    title: 'Graphs',
    items: [{ id: 'graph', label: 'Graph editor', hint: 'Build your own' }],
  },
];

const PAGES = {
  sorting: SortingPage,
  searching: SearchPage,
  structures: DataStructuresPage,
  linkedList: LinkedListPage,
  bst: BSTPage,
  graph: GraphPage,
};

function useTheme() {
  const [theme, setTheme] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light'
  );
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  return [theme, () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))];
}

export default function App() {
  const [tab, setTab] = useState('sorting');
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, toggleTheme] = useTheme();
  const Page = PAGES[tab];

  const go = (id) => {
    setTab(id);
    setMenuOpen(false);
  };

  const nav = (
    <nav aria-label="Visualizers" className="flex h-full flex-col gap-6 p-4">
      <div>
        <p className="text-lg font-semibold tracking-tight text-ink">Algo Visualizer</p>
        <p className="mt-0.5 text-xs text-muted">Watch every step run.</p>
      </div>

      {GROUPS.map((group) => (
        <div key={group.title}>
          <p className="mb-1.5 px-2 text-xs font-medium text-faint">{group.title}</p>
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const active = tab === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => go(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`flex w-full items-baseline justify-between rounded-lg px-2.5 py-2 text-left text-sm transition-colors ${
                      active
                        ? 'bg-brand text-brand-ink'
                        : 'text-ink hover:bg-sunken'
                    }`}
                  >
                    <span className="font-medium">{item.label}</span>
                    <span className={`text-xs ${active ? 'opacity-80' : 'text-faint'}`}>
                      {item.hint}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}

      <div className="mt-auto space-y-3">
        <button type="button" onClick={toggleTheme} className="btn btn-sm w-full">
          {theme === 'dark' ? 'Switch to light' : 'Switch to dark'}
        </button>
        <p className="px-1 text-xs leading-relaxed text-faint">
          Space plays or pauses. Arrow keys step. R resets.
        </p>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen bg-paper text-ink lg:grid lg:grid-cols-[17rem_1fr]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen border-r border-line bg-surface lg:block">
        {nav}
      </aside>

      {/* Mobile top bar + drawer */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-surface px-4 py-2.5 lg:hidden">
        <p className="font-semibold tracking-tight">Algo Visualizer</p>
        <button
          type="button"
          className="btn btn-sm"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((o) => !o)}
        >
          {menuOpen ? 'Close' : 'Menu'}
        </button>
      </header>
      {menuOpen && (
        <div className="fixed inset-x-0 bottom-0 top-[3.25rem] z-20 overflow-y-auto bg-surface lg:hidden">
          {nav}
        </div>
      )}

      <main className="min-w-0 px-4 py-6 sm:px-8">
        <div className="mx-auto max-w-5xl">
          <Page />
        </div>
      </main>
    </div>
  );
}
