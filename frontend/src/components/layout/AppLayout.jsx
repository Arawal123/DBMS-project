import { Menu } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import Sidebar, { routeMeta } from './Sidebar.jsx';

function AppLayout() {
  const location = useLocation();
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isSidebarPinned, setIsSidebarPinned] = useState(false);
  const [isSidebarPeekOpen, setIsSidebarPeekOpen] = useState(false);
  const currentRoute = useMemo(() => routeMeta[location.pathname], [location.pathname]);
  const isDesktopSidebarOpen = isSidebarPinned || isSidebarPeekOpen;

  return (
    <div className="min-h-screen bg-[#f8f8f6] text-slate-900">
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute left-[-10%] top-[-10%] h-80 w-80 rounded-full bg-white/90 blur-3xl" />
        <div className="absolute right-[-10%] top-[10%] h-[24rem] w-[24rem] rounded-full bg-slate-200/60 blur-3xl" />
        <div className="absolute bottom-[-10%] left-[28%] h-72 w-72 rounded-full bg-white/70 blur-3xl" />
      </div>

      <div className="hidden lg:block">
        <div className="fixed inset-y-0 left-0 z-30 w-4" onMouseEnter={() => setIsSidebarPeekOpen(true)} />
        <Sidebar
          open={isDesktopSidebarOpen}
          pinned={isSidebarPinned}
          onPinToggle={() => {
            setIsSidebarPinned((value) => !value);
            setIsSidebarPeekOpen(true);
          }}
          onMouseEnter={() => setIsSidebarPeekOpen(true)}
          onMouseLeave={() => {
            if (!isSidebarPinned) {
              setIsSidebarPeekOpen(false);
            }
          }}
        />
      </div>

      <div className="mx-auto flex min-h-screen max-w-[1600px]">
        <div className="flex min-h-screen flex-1 flex-col">
          <header className="sticky top-0 z-30 bg-[rgba(248,248,246,0.82)] px-4 py-5 backdrop-blur-xl sm:px-6 lg:px-10">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-[12px] bg-white/80 text-slate-700 transition duration-150 ease-in-out hover:bg-white lg:hidden"
                  onClick={() => setIsMobileNavOpen((value) => !value)}
                >
                  <Menu className="h-4 w-4" />
                </button>

                <div>
                  <p className="section-kicker">{currentRoute?.kicker || 'Workflow'}</p>
                  <h2 className="mt-1 font-display text-[1.15rem] font-semibold tracking-[-0.03em] text-slate-900">
                    {currentRoute?.title || 'ClaimLens'}
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  className="button-secondary hidden lg:inline-flex"
                  onClick={() => {
                    if (isDesktopSidebarOpen && isSidebarPinned) {
                      setIsSidebarPinned(false);
                      setIsSidebarPeekOpen(false);
                    } else {
                      setIsSidebarPinned(true);
                      setIsSidebarPeekOpen(true);
                    }
                  }}
                >
                  {isDesktopSidebarOpen ? 'Hide menu' : 'Show menu'}
                </button>
                <Link to="/query-runner" className="button-secondary hidden sm:inline-flex">
                  Open SQL
                </Link>
              </div>
            </div>

            {isMobileNavOpen ? (
              <div className="mt-4 rounded-[14px] bg-white/88 p-4 lg:hidden">
                <Sidebar mobile />
              </div>
            ) : null}
          </header>

          <main className="h-[calc(100vh-92px)] flex-1 overflow-y-auto overflow-x-hidden px-4 py-8 sm:px-6 lg:px-10">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}

export default AppLayout;
