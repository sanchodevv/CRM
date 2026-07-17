import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useTheme } from "../hooks/useTheme";
import { useOrg } from "../hooks/useOrg";
import {
  LayoutDashboard,
  Users,
  BookOpen,
  ClipboardCheck,
  CreditCard,
  BarChart3,
  Calendar,
  Settings,
  LogOut,
  GraduationCap,
  Menu,
  AlertCircle,
  Sun,
  Moon,
} from "lucide-react";
import { useState } from "react";

const navItems = [
  { to: "/app", icon: LayoutDashboard, label: "Boshqaruv paneli" },
  { to: "/app/students", icon: Users, label: "O'quvchilar" },
  { to: "/app/courses", icon: BookOpen, label: "Kurslar" },
  { to: "/app/schedule", icon: Calendar, label: "Darslar jadvali" },
  { to: "/app/attendance", icon: ClipboardCheck, label: "Davomat" },
  { to: "/app/payments", icon: CreditCard, label: "To'lovlar" },
  { to: "/app/analytics", icon: BarChart3, label: "To'lovlar Analitika" },
  { to: "/app/settings", icon: Settings, label: "Sozlamalar" },
];

export default function Layout() {
  const { signOut, session } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const { org, isTrialExpired, daysLeftInTrial } = useOrg();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 dark:bg-slate-950 border-r border-slate-800 dark:border-slate-800 transform transition-transform duration-200 ease-in-out ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/25">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <h1 className="text-white font-bold text-lg leading-tight truncate">
                  {org?.name || "EduCRM"}
                </h1>
                <p className="text-slate-400 text-xs">CRM Tizimi</p>
              </div>
            </div>
          </div>

          {/* Trial status */}
          {org && org.plan === "trial" && !isTrialExpired && (
            <div className="mx-4 mt-4 px-3 py-2 bg-amber-500/10 border border-amber-500/20 rounded-lg">
              <p className="text-amber-400 text-xs font-medium flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5" />
                {daysLeftInTrial} kun sinov muddati qoldi
              </p>
            </div>
          )}

          {/* Trial expired warning */}
          {isTrialExpired && (
            <div className="mx-4 mt-4 px-3 py-2 bg-red-500/10 border border-red-500/20 rounded-lg">
              <p className="text-red-400 text-xs font-medium">
                Sinov muddati tugagan. To'lov qiling.
              </p>
            </div>
          )}

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1">
            {navItems.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/app"}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? "bg-emerald-500/10 text-emerald-400 shadow-sm"
                      : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
                  }`
                }
              >
                <Icon className="w-5 h-5" />
                {label}
              </NavLink>
            ))}
          </nav>

          {/* User section */}
          <div className="p-4 border-t border-slate-800">
            <div className="flex items-center gap-3 mb-3 px-4">
              <div className="w-8 h-8 bg-emerald-500/20 rounded-full flex items-center justify-center">
                <span className="text-emerald-400 text-sm font-bold">
                  {session?.user?.email?.[0]?.toUpperCase() || "A"}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-slate-300 truncate">Administrator</p>
                <p className="text-xs text-slate-500 truncate">
                  {session?.user?.email}
                </p>
              </div>
            </div>

            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className="flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-sm text-slate-400 hover:text-amber-400 hover:bg-amber-500/10 transition-all mb-1"
            >
              {resolvedTheme === "dark" ? (
                <>
                  <Sun className="w-4 h-4" />
                  Ochiq rejim
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4" />
                  Qorong'i rejim
                </>
              )}
            </button>

            <button
              onClick={handleSignOut}
              className="flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-sm text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
            >
              <LogOut className="w-4 h-4" />
              Chiqish
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 lg:ml-64">
        {/* Top bar for mobile */}
        <header className="lg:hidden sticky top-0 z-20 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
          >
            <Menu className="w-6 h-6" />
          </button>
          <div className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-emerald-600" />
            <span className="font-bold text-slate-900 dark:text-white">
              CRM
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className="text-slate-400 hover:text-amber-500"
            >
              {resolvedTheme === "dark" ? (
                <Sun className="w-5 h-5" />
              ) : (
                <Moon className="w-5 h-5" />
              )}
            </button>
            <button
              onClick={handleSignOut}
              className="text-slate-400 hover:text-red-500"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
