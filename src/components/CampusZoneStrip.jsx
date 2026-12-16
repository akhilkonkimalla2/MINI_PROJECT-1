import { MapPin, Trees } from 'lucide-react';
import { CAMPUS_ZONES } from '../data/campusData';

export default function CampusZoneStrip({ activeZone, onSelectZone }) {
  return (
    <section
      aria-label="Green Meadows Campus Zones"
      className="rounded-2xl border border-meadow-600/20 bg-white p-3.5 shadow-xs"
    >
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-meadow-100 text-meadow-700">
            <Trees className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-navy-900">
              Green Meadows Zones
            </h2>
            <p className="text-[11px] text-slate-500">Tap a zone to filter campus spots</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-meadow-50 px-2.5 py-1 text-[11px] font-semibold text-meadow-700 ring-1 ring-meadow-600/15">
          <MapPin className="h-3 w-3" />
          Vishnupur
        </span>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
        {CAMPUS_ZONES.map((zone) => {
          const isSelected = activeZone === zone.id;
          return (
            <button
              key={zone.id}
              type="button"
              onClick={() => onSelectZone(zone.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                isSelected
                  ? 'bg-navy-900 text-white shadow-xs'
                  : 'bg-meadow-50 text-navy-800 hover:bg-meadow-100'
              }`}
            >
              <span
                className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                  isSelected
                    ? 'bg-meadow-500 text-white'
                    : 'bg-white text-meadow-700 ring-1 ring-meadow-600/15'
                }`}
              >
                {zone.code}
              </span>
              <span>{zone.label}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
