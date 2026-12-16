import {
  Compass,
  GraduationCap,
  HeartPulse,
  LogOut,
  Search,
  ShieldCheck,
  User,
  Users,
  X,
} from 'lucide-react';
import { ROLES } from '../data/campusData';

const ROLE_ICONS = {
  fresher: GraduationCap,
  parent: Users,
  manager: ShieldCheck,
};

export default function TopNavbar({
  activeRole,
  onRoleChange,
  searchQuery,
  onSearchChange,
  onOpenSos,
  resultCount,
  studentUser,
  managerUser,
  onOpenStudentSignIn,
  onStudentSignOut,
  onOpenManagerLogin,
}) {
  return (
    <header className="sticky top-0 z-40 bg-navy-900 text-white shadow-lg shadow-navy-950/15">
      {/* Green Meadows Accent Stripe */}
      <div className="h-1 w-full bg-gradient-to-r from-meadow-500 via-meadow-600 to-navy-700" />

      <div className="mx-auto max-w-4xl px-3.5 pt-3 pb-3.5 space-y-2.5">
        {/* Top Row: Brand + Auth Pill + Emergency SOS/Medical Button */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-meadow-600 text-white ring-1 ring-white/15 shadow-sm">
              <Compass className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 className="truncate text-sm font-bold tracking-tight text-white sm:text-base">
                  Vishnu Navigator
                </h1>
                <span className="hidden sm:inline-flex items-center rounded-full bg-meadow-600/25 px-2 py-0.5 text-[10px] font-semibold text-meadow-100 ring-1 ring-meadow-500/30">
                  Green Meadows
                </span>
              </div>
              <p className="truncate text-[10px] font-medium text-navy-100/80 sm:text-[11px]">
                Vishnupur · Bhimavaram
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {activeRole === 'manager' ? (
              <button
                type="button"
                onClick={onOpenManagerLogin}
                className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1.5 text-[11px] font-semibold text-white ring-1 ring-white/15 hover:bg-white/20 cursor-pointer"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-meadow-400" />
                <span className="hidden xs:inline">
                  {managerUser ? 'Admin' : 'Login'}
                </span>
              </button>
            ) : studentUser ? (
              <button
                type="button"
                onClick={onStudentSignOut}
                title={`Signed in as ${studentUser} — click to sign out`}
                className="inline-flex items-center gap-1 rounded-full bg-meadow-600/30 px-2.5 py-1.5 text-[11px] font-semibold text-meadow-100 ring-1 ring-meadow-400/40 hover:bg-meadow-600/50 cursor-pointer"
              >
                <User className="h-3.5 w-3.5" />
                <span className="max-w-[72px] truncate">{studentUser}</span>
                <LogOut className="h-3 w-3 opacity-80" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenStudentSignIn}
                className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1.5 text-[11px] font-semibold text-navy-100 ring-1 ring-white/15 hover:bg-white/20 cursor-pointer"
              >
                <User className="h-3.5 w-3.5 text-meadow-400" />
                <span>Sign In</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenSos}
              aria-label="Open Emergency SOS and Medical Help"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-rose-600 px-2.5 py-1.5 text-xs font-bold text-white shadow-sm ring-1 ring-rose-400/50 transition hover:bg-rose-500 active:scale-95 sm:px-3 sm:py-2 cursor-pointer"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
              </span>
              <HeartPulse className="h-4 w-4" />
              <span>SOS</span>
              <span className="hidden sm:inline">/ Medical</span>
            </button>
          </div>
        </div>

        {/* Role Switcher */}
        <nav aria-label="Campus Role Switcher">
          <div className="grid grid-cols-3 gap-1 rounded-xl bg-navy-950/70 p-1 ring-1 ring-white/10">
            {ROLES.map((role) => {
              const Icon = ROLE_ICONS[role.id];
              const isActive = activeRole === role.id;
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => onRoleChange(role.id)}
                  aria-pressed={isActive}
                  className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold transition cursor-pointer ${
                    isActive
                      ? 'bg-meadow-600 text-white shadow-sm'
                      : 'text-navy-100/80 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate sm:hidden">{role.shortLabel}</span>
                  <span className="hidden truncate sm:inline">{role.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Quick Search Bar */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-100/60" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Quick search: blocks, library, hostels, canteen..."
            aria-label="Quick search campus locations"
            className="w-full rounded-xl bg-navy-800/90 py-2.5 pl-9 pr-20 text-sm text-white placeholder:text-navy-100/55 ring-1 ring-white/15 transition focus:bg-navy-800 focus:outline-none focus:ring-2 focus:ring-meadow-500"
          />
          {searchQuery ? (
            <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1.5">
              <span className="rounded-md bg-meadow-600/30 px-1.5 py-0.5 text-[10px] font-semibold text-meadow-100">
                {resultCount} found
              </span>
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="rounded-lg p-1 text-navy-100/70 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <span className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] font-medium text-navy-100/70 sm:inline">
              Quick Jump
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
