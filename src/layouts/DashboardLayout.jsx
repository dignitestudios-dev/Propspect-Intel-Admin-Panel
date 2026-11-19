import { Outlet, useLocation } from "react-router";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import DummySidebaar from "../components/layout/DummySidebaar";
import NoInternetModal from "../components/global/NoInternet";
import { Logo } from "../assets/export";

const DashboardLayout = () => {
  const { pathname } = useLocation();
  const [openNoInternet, setOpenNoInternet] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!navigator.onLine) {
      // Handle no internet connection
      setOpenNoInternet(true);
    }
  }, []);

  // A new screen starts at the top, and the phone drawer closes.
  useEffect(() => {
    window.scrollTo({ top: 0 });
    setDrawerOpen(false);
  }, [pathname]);

  // Esc closes the drawer.
  useEffect(() => {
    if (!drawerOpen) return undefined;
    const onKey = (e) => e.key === "Escape" && setDrawerOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  return (
    <div className="min-h-screen">
      <a
        href="#main"
        className="sr-only z-[200] rounded-lg bg-white px-4 py-2 text-sm font-medium text-ink shadow-lift focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>

      {/* Desktop rail */}
      <aside className="glass fixed inset-y-0 left-0 z-40 hidden w-64 rounded-none border-y-0 border-l-0 lg:block">
        <DummySidebaar />
      </aside>

      {/* Phone top bar */}
      <header className="no-print sticky top-0 z-40 flex h-14 items-center gap-3 border-b border-white/70 bg-white/60 px-4 backdrop-blur-xl backdrop-saturate-150 lg:hidden">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="Open menu"
          aria-expanded={drawerOpen}
          className="-ml-1.5 rounded-md p-2 text-ink-600 hover:bg-ink-100"
        >
          <Menu className="h-5 w-5" />
        </button>
        <img src={Logo} alt="" className="h-7 w-7" />
        <span className="text-[15px] font-semibold tracking-tight text-ink">Prospect Intel</span>
        <span className="rounded-md bg-signal-50 px-1.5 py-0.5 text-[11px] font-medium text-signal-700">Admin</span>
      </header>

      {/* Phone drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-[90] lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 animate-fade-in bg-ink-900/40 backdrop-blur-[3px]" onClick={() => setDrawerOpen(false)} />
          <div className="glass-strong absolute inset-y-0 left-0 w-72 max-w-[85vw] animate-slide-in-right rounded-none [animation-direction:normal]">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close menu"
              className="absolute right-3 top-3 z-10 rounded-md p-1.5 text-ink-400 hover:bg-ink-100 hover:text-ink"
            >
              <X className="h-5 w-5" />
            </button>
            <DummySidebaar onNavigate={() => setDrawerOpen(false)} />
          </div>
        </div>
      )}

      <div className="lg:pl-64">
        <main id="main" className="mx-auto max-w-[1500px] px-4 pb-10 pt-5 sm:px-6 lg:pt-7">
          <div key={pathname} className="page-enter">
            <Outlet />
          </div>
        </main>
      </div>

      <NoInternetModal isOpen={openNoInternet} />
    </div>
  );
};

export default DashboardLayout;
