import {
  Accessibility,
  AlertTriangle,
  Check,
  Clock,
  Compass,
  Copy,
  Footprints,
  MapPin,
  Navigation,
  Star,
  X,
} from 'lucide-react';
import { useState } from 'react';

export default function LocationModal({
  location,
  onClose,
  isFavorite = false,
  onToggleFavorite,
}) {
  const [copied, setCopied] = useState(false);

  if (!location) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(
        `${location.name} (${location.code}) — ${location.landmarkHint}, Vishnu Campus, Vishnupur, Bhimavaram`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-navy-950/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="location-modal-title"
    >
      <div
        className="w-full max-w-md rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-meadow-100 px-2 py-0.5 text-xs font-bold text-meadow-800">
                {location.code}
              </span>
              <span className="text-xs font-semibold text-slate-500">{location.status}</span>
            </div>
            <h2 id="location-modal-title" className="mt-1.5 text-lg font-bold text-navy-900">
              {location.name}
            </h2>
            <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-slate-500">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-meadow-600" />
              <span>{location.landmarkHint}</span>
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {onToggleFavorite && (
              <button
                type="button"
                onClick={() => onToggleFavorite(location.id)}
                aria-label={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
                className={`rounded-xl p-2 transition cursor-pointer ${
                  isFavorite
                    ? 'bg-amber-50 text-amber-500 ring-1 ring-amber-200'
                    : 'bg-slate-100 text-slate-500 hover:text-amber-500'
                }`}
              >
                <Star className={`h-4 w-4 ${isFavorite ? 'fill-amber-400' : ''}`} />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close route details"
              className="rounded-xl bg-slate-100 p-2 text-slate-600 hover:bg-slate-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Live Temporary Notice if active */}
        {location.tempNotice && (
          <div className="mb-3 flex items-center gap-2 rounded-2xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
            <span>{location.tempNotice}</span>
          </div>
        )}

        {/* Key Stats */}
        <div className="grid grid-cols-2 gap-2.5 rounded-2xl bg-navy-50 p-3">
          <div className="flex items-center gap-2">
            <Footprints className="h-4 w-4 shrink-0 text-meadow-600" />
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                Walk Time
              </p>
              <p className="text-xs font-bold text-navy-900">{location.walkTime} from Gate</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 shrink-0 text-navy-700" />
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                Timings
              </p>
              <p className="text-xs font-bold text-navy-900">{location.timings}</p>
            </div>
          </div>
        </div>

        {/* Accessibility & Map Coordinates */}
        <div className="mt-3 rounded-2xl border border-meadow-600/20 bg-meadow-50 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-meadow-800">
              <Accessibility className="h-4 w-4 text-meadow-600" />
              Accessibility & Shuttle
            </span>
            <span className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 text-[10px] font-bold text-navy-800 ring-1 ring-meadow-600/15">
              <Compass className="h-3 w-3 text-meadow-600" />
              X {location.coordinates.x}% · Y {location.coordinates.y}%
            </span>
          </div>
          <p className="mt-1 text-xs leading-snug text-navy-900/85">
            {location.accessibilityNotes}
          </p>
        </div>

        {/* 3 Crisp Walking Waypoints */}
        <div className="mt-4">
          <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-navy-800">
            <Navigation className="h-3.5 w-3.5 text-meadow-600" />
            Walking Directions from Main Gate 1
          </h3>
          <ol className="space-y-2">
            {location.waypoints.map((step, index) => (
              <li
                key={step}
                className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 text-xs font-medium text-navy-900"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-meadow-600 text-[11px] font-bold text-white">
                  {index + 1}
                </span>
                <span className="pt-0.5 leading-snug">{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-navy-900/15 bg-navy-50 py-2.5 text-xs font-bold text-navy-900 transition hover:bg-navy-100 cursor-pointer"
          >
            {copied ? <Check className="h-4 w-4 text-meadow-600" /> : <Copy className="h-4 w-4" />}
            <span>{copied ? 'Landmark Copied' : 'Copy Landmark'}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl bg-meadow-600 py-2.5 text-xs font-bold text-white transition hover:bg-meadow-700 cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
