import {
  Activity,
  ChevronLeft,
  ChevronRight,
  Database,
  FileSearch,
  Files,
  FolderKanban,
  Home,
  ShieldCheck,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';

export const navigationGroups = [
  {
    label: 'Overview',
    items: [{ label: 'Dashboard', to: '/dashboard', icon: Home }],
  },
  {
    label: 'Intake',
    items: [
      { label: 'Submitters', to: '/submitters', icon: Files },
      { label: 'Claim Studio', to: '/claims/new', icon: FolderKanban },
    ],
  },
  {
    label: 'Evidence',
    items: [{ label: 'Evidence Lab', to: '/evidence', icon: ShieldCheck }],
  },
  {
    label: 'Review',
    items: [{ label: 'Review Flow', to: '/reviews', icon: Activity }],
  },
  {
    label: 'Explore',
    items: [{ label: 'Claim Explorer', to: '/explorer', icon: FileSearch }],
  },
  {
    label: 'SQL Runner',
    items: [{ label: 'Query Console', to: '/query-runner', icon: Database }],
  },
];

export const routeMeta = {
  '/dashboard': { title: 'Dashboard', kicker: 'Overview' },
  '/submitters': { title: 'Submitters', kicker: 'Intake' },
  '/claims/new': { title: 'Claim Studio', kicker: 'Intake' },
  '/evidence': { title: 'Evidence Lab', kicker: 'Evidence' },
  '/reviews': { title: 'Review Flow', kicker: 'Review' },
  '/explorer': { title: 'Claim Explorer', kicker: 'Explore' },
  '/query-runner': { title: 'SQL Runner', kicker: 'Console' },
};

function Sidebar({ mobile = false, open = true, pinned = false, onPinToggle, onMouseEnter, onMouseLeave }) {
  return (
    <aside
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={mobile ? 'flex flex-col' : `fixed left-4 top-4 bottom-4 z-40 hidden w-72 rounded-[22px] bg-[rgba(255,255,255,0.72)] px-6 py-7 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur-xl transition duration-200 ease-in-out lg:flex lg:flex-col ${open ? 'translate-x-0 opacity-100' : '-translate-x-[calc(100%+1.5rem)] opacity-0 pointer-events-none'}`}
    >
      <div className="mb-10">
        {!mobile ? (
          <div className="mb-5 flex justify-end">
            <button
              type="button"
              onClick={onPinToggle}
              className="inline-flex items-center gap-2 rounded-[12px] bg-white/86 px-3 py-2 text-xs font-semibold text-slate-600 transition duration-150 ease-in-out hover:bg-white hover:text-slate-900"
            >
              {pinned ? <ChevronLeft className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
              {pinned ? 'Collapse' : 'Keep open'}
            </button>
          </div>
        ) : null}
        <p className="section-kicker">ClaimLens</p>
        <h1 className="mt-4 font-display text-[1.7rem] font-semibold tracking-[-0.05em] text-slate-900">
          Workflow
        </h1>
        <p className="mt-3 max-w-[15rem] text-sm leading-6 text-slate-500">
          A calm place to follow claims, evidence, review, and final decisions.
        </p>
      </div>

      <nav className="space-y-8">
        {navigationGroups.map((group) => (
          <div key={group.label}>
            <p className="mb-3 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-slate-400">{group.label}</p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `group flex items-center gap-3 rounded-[12px] px-4 py-3 text-sm font-medium transition duration-150 ease-in-out ${
                        isActive
                          ? 'bg-white/85 text-slate-900'
                          : 'text-slate-500 hover:bg-white/60 hover:text-slate-900'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 opacity-80" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="mt-auto rounded-[14px] bg-white/58 p-4">
        <p className="section-kicker">Quiet detail</p>
        <p className="mt-3 text-sm leading-6 text-slate-500">
          SQL stays close by, but only steps forward when you need to explain the logic.
        </p>
      </div>
    </aside>
  );
}

export default Sidebar;
