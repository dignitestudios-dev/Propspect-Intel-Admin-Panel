import { NavLink, useNavigate } from "react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import { sidebarData } from "../../static/Sidebar";
import { Logo } from "../../assets/export";
import { useAppDispatch, useAuth } from "../../lib/store/hook";
import { logout } from "../../lib/store/feature/authSlice";
import { getContactCount } from "../../lib/query/queryFn";
import Avatar from "../../ui/Avatar";
import Button from "../../ui/Button";
import Dialog from "../../ui/Dialog";
import { cn } from "../../ui/cn";

/** Sidebar content. Used as the fixed desktop rail and inside the phone drawer. */
const DummySidebar = ({ onNavigate }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data } = useQuery({
    queryKey: ["contactCount"],
    queryFn: getContactCount,
    keepPreviousData: true,
    staleTime: 1000 * 60 * 5,
  });
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    setShowLogoutModal(false);
    navigate("/auth/login");
  };

  const unread = data?.data?.totalContacts || 0;
  const name = user?.name || "Admin";

  return (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="flex items-center gap-2.5 px-5 pb-4 pt-5">
        <img src={Logo} alt="" className="h-8 w-8" />
        <div className="leading-tight">
          <p className="text-[15px] font-semibold tracking-tight text-ink">Prospect Intel</p>
          <p className="text-[11px] font-medium text-ink-500">Admin console</p>
        </div>
      </div>

      {/* Navigation */}
      <nav aria-label="Admin" className="flex-1 space-y-0.5 overflow-y-auto px-3 py-2">
        {sidebarData?.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.link}
              to={item.link}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  "group flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors",
                  isActive
                    ? "bg-white text-signal-700 shadow-card ring-1 ring-white"
                    : "text-ink-600 hover:bg-white/60 hover:text-ink",
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span className="flex min-w-0 items-center gap-3">
                    <Icon
                      className={cn("h-[18px] w-[18px] shrink-0", isActive ? "text-signal" : "text-ink-400 group-hover:text-ink-600")}
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.title}</span>
                  </span>
                  {item.link === "/app/contact-form" && unread > 0 && (
                    <span
                      className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1.5 text-[10px] font-semibold leading-none text-white"
                      aria-label={`${unread} new messages`}
                    >
                      {unread > 99 ? "99+" : unread}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Account */}
      <div className="border-t border-ink-900/10 p-3">
        <div className="flex items-center gap-2.5 rounded-lg px-2 py-1.5">
          <Avatar name={name} size="sm" className="!bg-ink-800 !text-white" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold text-ink">{name}</p>
            <p className="text-[11px] text-ink-500">Administrator</p>
          </div>
          <button
            type="button"
            onClick={() => setShowLogoutModal(true)}
            aria-label="Log out"
            title="Log out"
            className="rounded-md p-1.5 text-ink-400 transition-colors hover:bg-red-50 hover:text-red-600"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>

      <Dialog
        open={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        size="sm"
        title="Log out of the admin console?"
        description="You will need to sign in again to manage Prospect Intel."
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowLogoutModal(false)}>
              Stay signed in
            </Button>
            <Button variant="danger" onClick={handleLogout} data-autofocus>
              Log out
            </Button>
          </>
        }
      >
        <p className="text-sm text-ink-600">
          Signed in as <span className="font-semibold text-ink">{name}</span>.
        </p>
      </Dialog>
    </div>
  );
};

export default DummySidebar;
