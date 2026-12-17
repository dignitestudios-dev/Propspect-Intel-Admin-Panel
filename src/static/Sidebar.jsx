import {
  LayoutDashboard,
  Users,
  Trophy,
  BellRing,
  MapPin,
  BarChart3,
  GraduationCap,
  MessageSquareText,
  Mail,
} from "lucide-react";

// Navigation for the admin sidebar. `link` values are the real routes: do not rename.
// `icon` is a component (rendered by the sidebar), not an element.
export const sidebarData = [
  { title: "Dashboard", icon: LayoutDashboard, link: "dashboard" },
  { title: "User Management", icon: Users, link: "/app/users" },
  { title: "Athlete Management", icon: Trophy, link: "/app/athletes" },
  { title: "Push Notifications", icon: BellRing, link: "/app/notifications" },
  { title: "Login Location", icon: MapPin, link: "/app/location" },
  { title: "Filter Analytics", icon: BarChart3, link: "/app/analytic" },
  { title: "School Management", icon: GraduationCap, link: "/app/school-management" },
  { title: "Contact Form", icon: MessageSquareText, link: "/app/contact-form" },
  { title: "Email Logs", icon: Mail, link: "/app/email-logs" },
];
