import { CarFront, BadgeCheck, TrainFront, Coffee } from 'lucide-react';

export default function ParentQuickPanel() {
  return (
    <section aria-label="Visiting Parent Quick Guide" className="grid gap-3 sm:grid-cols-2">
      {/* Visitor Check-in Steps */}
      <div className="rounded-2xl border border-meadow-600/20 bg-white p-4 shadow-xs">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-meadow-100 text-meadow-700">
              <BadgeCheck className="h-4 w-4" />
            </span>
            <h2 className="text-sm font-bold text-navy-900">Parent Gate Check-In</h2>
          </div>
          <span className="rounded-full bg-meadow-50 px-2.5 py-0.5 text-[11px] font-semibold text-meadow-700">
            Gate 1
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-navy-50 p-2.5">
            <p className="text-[10px] font-bold text-meadow-700">STEP 1</p>
            <p className="mt-0.5 text-xs font-semibold text-navy-900">ID at Gate</p>
          </div>
          <div className="rounded-xl bg-navy-50 p-2.5">
            <p className="text-[10px] font-bold text-meadow-700">STEP 2</p>
            <p className="mt-0.5 text-xs font-semibold text-navy-900">Visitor Pass</p>
          </div>
          <div className="rounded-xl bg-navy-50 p-2.5">
            <p className="text-[10px] font-bold text-meadow-700">STEP 3</p>
            <p className="mt-0.5 text-xs font-semibold text-navy-900">Dept. Lounge</p>
          </div>
        </div>
      </div>

      {/* Parking & Bhimavaram Transit */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-navy-100 text-navy-800">
              <CarFront className="h-4 w-4" />
            </span>
            <h2 className="text-sm font-bold text-navy-900">Parking & Transit</h2>
          </div>
          <span className="rounded-full bg-navy-50 px-2.5 py-0.5 text-[11px] font-semibold text-navy-800">
            P1 Free
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="flex items-center gap-2 rounded-xl bg-slate-50 p-2.5">
            <TrainFront className="h-4 w-4 shrink-0 text-navy-700" />
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-navy-900">Bhimavaram Town</p>
              <p className="text-[11px] text-slate-500">4.5 km · ~12 min</p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-slate-50 p-2.5">
            <Coffee className="h-4 w-4 shrink-0 text-meadow-700" />
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-navy-900">AC Waiting Lounge</p>
              <p className="text-[11px] text-slate-500">Beside Guest House</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
