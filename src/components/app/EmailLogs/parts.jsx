import { Link } from "react-router";
import Badge from "../../../ui/Badge";

export const formatSentAt = (value) =>
  value ? new Date(value).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" }) : "N/A";

export const athleteNameOf = (log) => log?.athlete?.name || log?.athleteName || "N/A";

/** "2 sent" / "1 failed" badges for one log. */
export function StatusSummary({ recipients = [] }) {
  const failed = recipients.filter((r) => r.status === "failed").length;
  const sent = recipients.length - failed;
  return (
    <div className="flex flex-wrap gap-1.5">
      {sent > 0 && <Badge tone="success">{sent} sent</Badge>}
      {failed > 0 && <Badge tone="danger">{failed} failed</Badge>}
    </div>
  );
}

/** Every address with its result, and the provider's error when it failed. */
export function RecipientList({ recipients = [] }) {
  return (
    <ul className="divide-y divide-ink-900/[0.07]">
      {recipients.map((r) => (
        <li key={r.email} className="py-2">
          <div className="flex items-center justify-between gap-3">
            <span className="min-w-0 break-all text-[13px] text-ink">{r.email}</span>
            <Badge tone={r.status === "sent" ? "success" : "danger"}>{r.status === "sent" ? "Sent" : "Failed"}</Badge>
          </div>
          {r.error && <p className="mt-1 break-words text-xs text-red-600">{r.error}</p>}
        </li>
      ))}
    </ul>
  );
}

const LINK = "text-signal-700 hover:underline";

/** Opens the athlete's profile. Plain text when the athlete no longer exists. */
export function AthleteLink({ log }) {
  const id = log?.athlete?._id;
  if (!id) return athleteNameOf(log);
  return (
    <Link to={`/app/athlete-details/${id}`} className={LINK}>
      {athleteNameOf(log)}
    </Link>
  );
}

/** There is no single user page, so this opens User Management searched to the sender. */
export function SenderLink({ user }) {
  if (!user?.email) return user?.name || "N/A";
  return (
    <Link to={`/app/users?q=${encodeURIComponent(user.email)}`} className={LINK}>
      {user.name || user.email}
    </Link>
  );
}
