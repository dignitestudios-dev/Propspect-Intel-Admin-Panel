import { useState } from "react";
import { Outlet } from "react-router";
import { Lock, Users, Trophy, Bell, GraduationCap, MapPin, BarChart3 } from "lucide-react";
import { Logo } from "../assets/export";
import bgImg from "../assets/auth-bg.webp";

// A loose, hand-placed cluster instead of a grid: mixed sizes, tilts and fills.
const CLUSTER = [
  { icon: Trophy, label: "Athletes", cls: "bg-signal text-white shadow-[0_8px_30px_-8px_rgba(14,165,233,0.8)] text-[15px] px-5 py-2.5 -rotate-3" },
  { icon: Users, label: "Users", cls: "border border-white/25 bg-white/10 text-white backdrop-blur px-4 py-2 rotate-2 translate-y-2" },
  { icon: BarChart3, label: "Analytics", cls: "border border-sky-300/40 text-sky-200 px-3.5 py-1.5 text-xs -rotate-1 translate-x-4" },
  { icon: Bell, label: "Notifications", cls: "bg-white text-ink px-4 py-2 rotate-[4deg] -translate-y-1" },
  { icon: GraduationCap, label: "Schools", cls: "border border-white/20 bg-white/5 text-slate-200 px-3.5 py-1.5 text-xs -rotate-2 -translate-y-1" },
  { icon: MapPin, label: "Locations", cls: "bg-indigo-500/30 text-indigo-100 ring-1 ring-indigo-300/30 px-4 py-2 rotate-1 translate-x-2" },
];

/** Admin console sign-in: a dark control-room panel on the left, the form on the right. */
const AuthLayout = () => {
  // Each pill gets its own random delay, spin and sideways drift, picked once per visit.
  const [drops] = useState(() =>
    CLUSTER.map(() => ({
      delay: +(Math.random() * 0.9).toFixed(2),
      from: Math.round((Math.random() - 0.5) * 120),
      x: Math.round((Math.random() - 0.5) * 80),
    })),
  );

  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      {/* Console panel */}
      <aside className="relative hidden overflow-hidden bg-[#070B14] p-10 text-white lg:flex lg:flex-col lg:justify-between">
        {/* stadium photo under a see-through dark layer */}
        <img src={bgImg} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div aria-hidden="true" className="absolute inset-0 bg-[#070B14]/80" />
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.12] [background-image:linear-gradient(to_right,#94a3b8_1px,transparent_1px),linear-gradient(to_bottom,#94a3b8_1px,transparent_1px)] [background-size:40px_40px] [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_80%)]"
        />
        <div aria-hidden="true" className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-signal/25 blur-3xl" />
        <div aria-hidden="true" className="absolute -bottom-32 -right-24 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl" />

        <div className="relative flex items-center gap-2.5">
          <img src={Logo} alt="" className="h-9 w-9" />
          <div className="leading-tight">
            <span className="block text-base font-semibold tracking-tight">Prospect Intel</span>
            <span className="block text-[11px] font-medium uppercase tracking-widest text-sky-300">Admin console</span>
          </div>
        </div>

        <div className="relative">
          <h1 className="max-w-md text-[30px] font-semibold leading-tight tracking-tight">
            Run the platform from one console.
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300">
            Manage accounts, athlete profiles and schools, send announcements, and keep an eye on how the app is used.
          </p>

          <ul className="mt-10 flex max-w-md flex-wrap items-center gap-x-4 gap-y-5" aria-label="Console areas">
            {CLUSTER.map(({ icon: Icon, label, cls }, i) => (
              <li
                key={label}
                className="auth-drop"
                style={{
                  "--drop-delay": `${drops[i].delay}s`,
                  "--drop-from": `${drops[i].from}deg`,
                  "--drop-x": `${drops[i].x}px`,
                }}
              >
                <span className={`inline-flex items-center gap-2 rounded-full text-[13px] font-medium ${cls}`}>
                  <Icon className="h-4 w-4" />
                  {label}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative flex items-center gap-1.5 text-xs text-slate-400">
          <Lock className="h-3.5 w-3.5" />
          Sign-ins to this console are monitored.
        </p>
      </aside>

      {/* Form */}
      <main className="flex items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-[400px]">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <img src={Logo} alt="" className="h-9 w-9" />
            <div className="leading-tight">
              <span className="block text-base font-semibold tracking-tight text-ink">Prospect Intel</span>
              <span className="block text-[11px] font-medium uppercase tracking-widest text-signal-700">Admin console</span>
            </div>
          </div>
          <div className="card p-7 sm:p-8">
            <Outlet />
          </div>
          <p className="mt-6 text-center text-xs text-ink-500">
            &copy; {new Date().getFullYear()} Prospect Intel
          </p>
        </div>
      </main>
    </div>
  );
};

export default AuthLayout;
