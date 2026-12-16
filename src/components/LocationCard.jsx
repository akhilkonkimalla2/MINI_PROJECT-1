import {
  Accessibility,
  AlertTriangle,
  ArrowRight,
  BedDouble,
  Building2,
  Clock,
  Footprints,
  Landmark,
  MapPin,
  Radio,
  Star,
  Stethoscope,
  Trophy,
  Utensils,
} from 'lucide-react';

function getLocationIcon(location) {
  if (location.id === 'medical-center-ambulance') return Stethoscope;
  if (location.id === 'radio-vishnu-904') return Radio;
  if (location.id === 'main-canteen-food-court') return Utensils;
  if (
    location.id === 'boys-hostels' ||
    location.id === 'girls-hostels' ||
    location.id === 'guest-house-parents'
  ) {
    return BedDouble;
  }
  switch (location.category) {
    case 'admin':
      return Landmark;
    case 'hostels-sports':
      return Trophy;
    default:
      return Building2;
  }
}

function getStatusClasses(status) {
  if (status === '24/7' || status === 'Maintenance') {
    return { pill: 'bg-rose-50 text-rose-700', dot: 'bg-rose-500' };
  }
  if (status === 'Crowded') {
    return { pill: 'bg-amber-50 text-amber-800', dot: 'bg-amber-500' };
  }
  return { pill: 'bg-meadow-100 text-meadow-800', dot: 'bg-meadow-500' };
}

export default function LocationCard({
  location,
  onSelect,
  isHighlighted = false,
  isFavorite = false,
  onToggleFavorite,
}) {
  const Icon = getLocationIcon(location);
  const isMedical = location.id === 'medical-center-ambulance';
  const statusStyle = getStatusClasses(location.status);

  return (
    <article
      id={`location-card-${location.id}`}
      className={`group flex flex-col justify-between rounded-2xl border p-4 transition ${
        isHighlighted
          ? 'border-meadow-600 bg-meadow-50/50 ring-2 ring-meadow-500/70 shadow-md'
          : 'border-slate-200/90 bg-white shadow-xs hover:border-meadow-500/50 hover:shadow-md'
      }`}
    >
      <div>
        <div className="flex items-start gap-3 min-w-0">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
              isMedical
                ? 'bg-rose-50 text-rose-600 ring-1 ring-rose-200'
                : 'bg-meadow-100 text-meadow-700'
            }`}
          >
            <Icon className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-md bg-navy-50 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-navy-800 ring-1 ring-navy-900/10">
                {location.code}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${statusStyle.pill}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${statusStyle.dot}`} />
                {location.status}
              </span>
              {isHighlighted && (
                <span className="rounded-full bg-meadow-600 px-2 py-0.5 text-[10px] font-bold text-white">
                  Destination
                </span>
              )}
              {onToggleFavorite && (
                <button
                  type="button"
                  onClick={() => onToggleFavorite(location.id)}
                  aria-label={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
                  className={`ml-auto rounded-lg p-1 transition cursor-pointer ${
                    isFavorite
                      ? 'bg-amber-50 text-amber-500'
                      : 'text-slate-300 hover:bg-slate-100 hover:text-amber-500'
                  }`}
                >
                  <Star className={`h-4 w-4 ${isFavorite ? 'fill-amber-400' : ''}`} />
                </button>
              )}
            </div>

            <h3 className="mt-1 text-sm font-bold leading-snug text-navy-900">
              {location.name}
            </h3>
            <p className="mt-1 flex items-center gap-1 text-xs font-medium text-slate-500">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-meadow-600" />
              <span className="truncate">{location.landmarkHint}</span>
            </p>
          </div>
        </div>

        {/* Temporary Crowd / Accessibility Notice from Campus Manager */}
        {location.tempNotice && (
          <div className="mt-2.5 flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] font-bold text-amber-900">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
            <span className="truncate">{location.tempNotice}</span>
          </div>
        )}

        {/* Crisp metadata row */}
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-slate-600">
          <span className="inline-flex items-center gap-1 text-meadow-700">
            <Footprints className="h-3.5 w-3.5" />
            {location.walkTime} from Gate
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-navy-700" />
            {location.timings}
          </span>
          <span className="inline-flex items-center gap-0.5 text-[11px] text-slate-400">
            <Accessibility className="h-3.5 w-3.5 text-meadow-600" />
          </span>
        </div>
      </div>

      {/* Tags & Route CTA */}
      <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <div className="flex flex-wrap gap-1.5">
          {location.tags.slice(0, 2).map((tag) => (
            <span
              key={tag}
              className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
            >
              {tag}
            </span>
          ))}
        </div>
        <button
          type="button"
          onClick={() => onSelect(location)}
          className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-meadow-600 active:scale-95 cursor-pointer"
        >
          <span>Route</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </article>
  );
}
