import {
  AlertTriangle,
  ArrowLeftRight,
  Bus,
  Compass,
  Footprints,
  MapPin,
  Navigation,
  Route,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { CATEGORIES, MAIN_GATE_ORIGIN } from '../data/campusData';
import { computeCampusRoute, getAllRoutablePoints } from '../utils/campusRouter';

const CATEGORY_PIN_STYLES = {
  academic: { fill: '#18345E', stroke: '#FFFFFF', label: 'Academic' },
  admin: { fill: '#D97706', stroke: '#FFFFFF', label: 'Admin' },
  facilities: { fill: '#1B7A4B', stroke: '#FFFFFF', label: 'Facilities' },
  'hostels-sports': { fill: '#0284C7', stroke: '#FFFFFF', label: 'Hostels & Sports' },
};

const SVG_W = 1000;
const SVG_H = 680;

function toSvgX(xPercent) {
  return (xPercent / 100) * SVG_W;
}

function toSvgY(yPercent) {
  return (yPercent / 100) * SVG_H;
}

export default function CampusMap({
  locations,
  liveAlert,
  fromId,
  toId,
  onFromChange,
  onToChange,
  onOpenLocationModal,
}) {
  const [hoveredPinId, setHoveredPinId] = useState(null);

  const routablePoints = useMemo(() => getAllRoutablePoints(locations), [locations]);
  const route = useMemo(() => {
    if (!fromId || !toId) return null;
    return computeCampusRoute(fromId, toId, locations);
  }, [fromId, toId, locations]);

  const routePolyline = useMemo(() => {
    if (!route || route.points.length < 2) return '';
    return route.points.map((p) => `${toSvgX(p.x)},${toSvgY(p.y)}`).join(' ');
  }, [route]);

  const handlePinClick = (locId) => {
    if (locId === fromId && toId) {
      onFromChange(toId);
      onToChange(locId);
      return;
    }
    onToChange(locId);
  };

  const handleSwap = () => {
    if (!toId) return;
    const prevFrom = fromId;
    onFromChange(toId);
    onToChange(prevFrom);
  };

  const activePin = useMemo(() => {
    const targetId = hoveredPinId || toId;
    return routablePoints.find((p) => p.id === targetId) || null;
  }, [hoveredPinId, toId, routablePoints]);

  return (
    <section
      id="campus-map-section"
      aria-label="Interactive Campus Map & Route Finder"
      className="rounded-2xl border border-meadow-600/20 bg-white p-3.5 shadow-xs sm:p-4 space-y-3"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-navy-900 text-white shadow-xs">
            <Compass className="h-4 w-4 text-meadow-400" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-navy-900 sm:text-base">
              Vishnu Campus Interactive Map
            </h2>
            <p className="text-[11px] font-medium text-slate-500">
              Tap any pin or select From → To to draw walking & cart routes
            </p>
          </div>
        </div>
        {toId && (
          <button
            type="button"
            onClick={() => onToChange('')}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-200 cursor-pointer"
          >
            <X className="h-3 w-3" />
            Clear Route
          </button>
        )}
      </div>

      {/* From -> To Route Finder Dropdowns */}
      <div className="grid grid-cols-1 gap-2 rounded-2xl bg-navy-50/80 p-2.5 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
        <div>
          <label
            htmlFor="route-from-select"
            className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-navy-800"
          >
            From (Start)
          </label>
          <select
            id="route-from-select"
            value={fromId}
            onChange={(e) => onFromChange(e.target.value)}
            className="w-full rounded-xl border border-navy-900/15 bg-white px-3 py-2 text-xs font-semibold text-navy-900 focus:border-meadow-600 focus:outline-none focus:ring-2 focus:ring-meadow-500/30"
          >
            <option value={MAIN_GATE_ORIGIN.id}>{MAIN_GATE_ORIGIN.name} (Default)</option>
            {CATEGORIES.filter((c) => c.id !== 'all').map((cat) => (
              <optgroup key={cat.id} label={cat.label}>
                {locations.filter((l) => l.category === cat.id).map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name} ({loc.code})
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={handleSwap}
          disabled={!toId}
          title="Swap start and destination"
          aria-label="Swap From and To locations"
          className="flex h-9 w-full items-center justify-center rounded-xl border border-navy-900/15 bg-white text-navy-800 transition hover:bg-meadow-50 disabled:opacity-40 sm:w-9 cursor-pointer"
        >
          <ArrowLeftRight className="h-4 w-4" />
        </button>

        <div>
          <label
            htmlFor="route-to-select"
            className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-meadow-800"
          >
            To (Destination)
          </label>
          <select
            id="route-to-select"
            value={toId}
            onChange={(e) => onToChange(e.target.value)}
            className="w-full rounded-xl border border-meadow-600/30 bg-white px-3 py-2 text-xs font-semibold text-navy-900 focus:border-meadow-600 focus:outline-none focus:ring-2 focus:ring-meadow-500/30"
          >
            <option value="">Select destination or tap a pin...</option>
            <option value={MAIN_GATE_ORIGIN.id}>{MAIN_GATE_ORIGIN.name}</option>
            {CATEGORIES.filter((c) => c.id !== 'all').map((cat) => (
              <optgroup key={cat.id} label={cat.label}>
                {locations.filter((l) => l.category === cat.id).map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name} ({loc.code})
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
      </div>

      {/* Interactive SVG Campus Map */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-[#EAF5EE]">
        <svg
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          className="block h-auto w-full select-none"
          role="img"
          aria-label="Interactive map of Vishnu Educational Society campus in Vishnupur, Bhimavaram"
        >
          <defs>
            <pattern id="lawn-dots" width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="4" cy="4" r="1.2" fill="#B5DFC4" opacity="0.55" />
            </pattern>
            <filter id="route-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#1B7A4B" floodOpacity="0.45" />
            </filter>
          </defs>

          {/* Campus Base Greenery */}
          <rect width={SVG_W} height={SVG_H} fill="#E9F5ED" />
          <rect width={SVG_W} height={SVG_H} fill="url(#lawn-dots)" />

          {/* Zone: Sports Complex & Fields (North) */}
          <rect
            x="295"
            y="45"
            width="370"
            height="120"
            rx="24"
            fill="#D4EEDB"
            stroke="#9BD3AC"
            strokeWidth="2"
          />
          <ellipse
            cx="480"
            cy="102"
            rx="110"
            ry="38"
            fill="#BCE3C7"
            stroke="#87C99C"
            strokeWidth="2"
            strokeDasharray="6 4"
          />
          <text x="480" y="70" textAnchor="middle" fill="#14633D" fontSize="13" fontWeight="700">
            SPORTS COMPLEX &amp; GROUNDS
          </text>

          {/* Zone: Girls Hostels (North-West) */}
          <rect
            x="100"
            y="75"
            width="180"
            height="120"
            rx="20"
            fill="#E0F1FA"
            stroke="#9FD2EC"
            strokeWidth="2"
          />
          <text x="190" y="102" textAnchor="middle" fill="#0369A1" fontSize="12" fontWeight="700">
            GIRLS HOSTELS
          </text>

          {/* Zone: Boys Hostels (North-East) */}
          <rect
            x="725"
            y="65"
            width="195"
            height="125"
            rx="20"
            fill="#E0F1FA"
            stroke="#9FD2EC"
            strokeWidth="2"
          />
          <text x="822" y="92" textAnchor="middle" fill="#0369A1" fontSize="12" fontWeight="700">
            BOYS HOSTELS
          </text>

          {/* Campus Lake & Greenery Area */}
          <ellipse
            cx="720"
            cy="210"
            rx="72"
            ry="38"
            fill="#BAE6FD"
            stroke="#38BDF8"
            strokeWidth="2.5"
          />
          <path
            d="M685 206 Q705 198 725 206 T758 206"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2"
            opacity="0.7"
          />
          <text x="720" y="226" textAnchor="middle" fill="#0369A1" fontSize="11" fontWeight="700">
            CAMPUS LAKE
          </text>

          {/* Zone: West Academic & Media */}
          <rect
            x="120"
            y="225"
            width="285"
            height="220"
            rx="26"
            fill="#FFFFFF"
            fillOpacity="0.65"
            stroke="#CBD5E1"
            strokeWidth="1.5"
          />
          <text x="200" y="250" fill="#18345E" fontSize="12" fontWeight="700" opacity="0.8">
            WEST ACADEMIC ZONE
          </text>

          {/* Zone: East Academic, Pharmacy & Dental */}
          <rect
            x="565"
            y="245"
            width="315"
            height="215"
            rx="26"
            fill="#FFFFFF"
            fillOpacity="0.65"
            stroke="#CBD5E1"
            strokeWidth="1.5"
          />
          <text x="745" y="270" textAnchor="middle" fill="#18345E" fontSize="12" fontWeight="700" opacity="0.8">
            EAST ACADEMIC &amp; DENTAL ZONE
          </text>

          {/* Herbal Park Greenery */}
          <circle cx="820" cy="315" r="34" fill="#CBEBD4" stroke="#85CA9B" strokeWidth="1.5" />
          <text x="820" y="319" textAnchor="middle" fill="#14633D" fontSize="10" fontWeight="700">
            HERBAL PARK
          </text>

          {/* Green Meadows Central Lawn */}
          <rect
            x="380"
            y="505"
            width="240"
            height="90"
            rx="40"
            fill="#CBEBD4"
            stroke="#7EC796"
            strokeWidth="2"
          />
          <text x="500" y="555" textAnchor="middle" fill="#14633D" fontSize="13" fontWeight="800">
            GREEN MEADOWS LAWN
          </text>

          {/* Campus Road Network */}
          <g fill="none" stroke="#CBD5E1" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round">
            {/* Main Central Road */}
            <path d="M 500 626 L 500 150" />
            {/* Entrance Service Road */}
            <path d="M 300 585 L 500 626 L 680 585 L 780 462" />
            <path d="M 300 585 L 240 448" />
            {/* Academic Cross Road */}
            <path d="M 240 448 L 320 354 L 640 354 L 780 462" />
            {/* Central Loop */}
            <path d="M 320 354 L 340 245 L 500 258 L 640 231 L 640 354" />
            {/* North Hostel & Sports Loop */}
            <path d="M 340 245 L 240 163 L 480 150 L 780 163 L 640 231" />
          </g>

          {/* Road Center Markings */}
          <g fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeDasharray="10 10" strokeLinecap="round">
            <path d="M 500 626 L 500 150" />
            <path d="M 240 448 L 320 354 L 640 354 L 780 462" />
            <path d="M 300 585 L 500 626 L 680 585" />
            <path d="M 240 163 L 480 150 L 780 163" />
          </g>

          {/* Central Road Label */}
          <text
            x="486"
            y="420"
            transform="rotate(-90 486 420)"
            textAnchor="middle"
            fill="#475569"
            fontSize="11"
            fontWeight="700"
            letterSpacing="2"
          >
            CENTRAL BOULEVARD
          </text>

          {/* Highlighted Route Path */}
          {routePolyline && (
            <g filter="url(#route-glow)">
              <polyline
                points={routePolyline}
                fill="none"
                stroke="#0F2342"
                strokeWidth="10"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.25"
              />
              <polyline
                points={routePolyline}
                fill="none"
                stroke="#1B7A4B"
                strokeWidth="5.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polyline
                points={routePolyline}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="2.5"
                strokeDasharray="8 8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          )}

          {/* Main Entrance Gate 1 Arch Marker */}
          <g
            onClick={() => handlePinClick(MAIN_GATE_ORIGIN.id)}
            className="cursor-pointer"
          >
            <rect
              x="418"
              y="624"
              width="164"
              height="36"
              rx="12"
              fill={fromId === MAIN_GATE_ORIGIN.id || toId === MAIN_GATE_ORIGIN.id ? '#1B7A4B' : '#0F2342'}
              stroke="#FFFFFF"
              strokeWidth="2.5"
            />
            <text
              x="500"
              y="646"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="13"
              fontWeight="800"
            >
              MAIN ENTRANCE GATE 1
            </text>
          </g>

          {/* Clickable Campus Location Pins */}
          {locations.map((loc) => {
            const cx = toSvgX(loc.coordinates.x);
            const cy = toSvgY(loc.coordinates.y);
            const isFrom = fromId === loc.id;
            const isTo = toId === loc.id;
            const isHovered = hoveredPinId === loc.id;
            const isMedical = loc.id === 'medical-center-ambulance';
            const hasAlert = Boolean(loc.tempNotice || loc.crowdAlert || loc.accessibilityAlert || loc.status === 'Maintenance');
            const style = CATEGORY_PIN_STYLES[loc.category] || CATEGORY_PIN_STYLES.academic;
            const pinColor = isMedical ? '#E11D48' : style.fill;
            const radius = isTo || isFrom || isHovered ? 14 : 10;

            return (
              <g
                key={loc.id}
                transform={`translate(${cx}, ${cy})`}
                onClick={() => handlePinClick(loc.id)}
                onMouseEnter={() => setHoveredPinId(loc.id)}
                onMouseLeave={() => setHoveredPinId(null)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`${loc.name} (${loc.code})`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handlePinClick(loc.id);
                  }
                }}
              >
                {(isTo || isFrom) && (
                  <circle
                    r="21"
                    fill={isTo ? '#1B7A4B' : '#0F2342'}
                    opacity="0.22"
                  />
                )}
                <circle
                  r={radius}
                  fill={pinColor}
                  stroke="#FFFFFF"
                  strokeWidth="3"
                />
                {isMedical && (
                  <path
                    d="M -4 0 H 4 M 0 -4 V 4"
                    stroke="#FFFFFF"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                )}
                {hasAlert && (
                  <circle cx={radius - 1} cy={-(radius - 1)} r="5" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="1.5" />
                )}
                {/* Compact code label */}
                <rect
                  x="-24"
                  y={radius + 4}
                  width="48"
                  height="16"
                  rx="6"
                  fill={isTo ? '#1B7A4B' : isFrom ? '#0F2342' : '#FFFFFF'}
                  fillOpacity={isTo || isFrom ? 1 : 0.92}
                  stroke={isTo || isFrom ? '#FFFFFF' : '#CBD5E1'}
                  strokeWidth="1"
                />
                <text
                  x="0"
                  y={radius + 15}
                  textAnchor="middle"
                  fill={isTo || isFrom ? '#FFFFFF' : '#0F2342'}
                  fontSize="9.5"
                  fontWeight="800"
                >
                  {loc.code}
                </text>

                {(isTo || isFrom) && (
                  <g transform="translate(0, -24)">
                    <rect
                      x="-20"
                      y="-10"
                      width="40"
                      height="15"
                      rx="5"
                      fill={isTo ? '#1B7A4B' : '#0F2342'}
                    />
                    <text
                      x="0"
                      y="1"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="9"
                      fontWeight="800"
                    >
                      {isTo ? 'TO' : 'FROM'}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>

        {/* Floating Active Pin Caption */}
        {activePin && (
          <div className="pointer-events-none absolute left-2.5 top-2.5 max-w-[85%] rounded-xl bg-navy-900/90 px-3 py-1.5 text-white shadow-md backdrop-blur-xs">
            <p className="truncate text-xs font-bold">
              {activePin.name} ({activePin.code})
            </p>
            <p className="truncate text-[10px] text-meadow-100">
              {activePin.tempNotice || activePin.landmarkHint}
            </p>
          </div>
        )}

        {liveAlert && (
          <div className="pointer-events-none absolute bottom-2.5 left-2.5 right-2.5 flex items-center gap-1.5 rounded-xl bg-amber-500/95 px-3 py-1.5 text-[11px] font-bold text-navy-950 shadow-md sm:right-auto sm:max-w-md">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{liveAlert}</span>
          </div>
        )}
      </div>

      {/* Category Color Legend */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-1 text-[11px] font-semibold text-slate-600">
        {Object.entries(CATEGORY_PIN_STYLES).map(([key, item]) => (
          <span key={key} className="inline-flex items-center gap-1.5">
            <span
              className="h-3 w-3 rounded-full ring-2 ring-white shadow-2xs"
              style={{ backgroundColor: item.fill }}
            />
            <span>{item.label}</span>
          </span>
        ))}
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-rose-600 ring-2 ring-white shadow-2xs" />
          <span>24/7 Medical</span>
        </span>
      </div>

      {/* Route Result Panel */}
      {route ? (
        <div className="rounded-2xl border border-meadow-600/25 bg-meadow-50/70 p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-meadow-600 text-white">
                <Route className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-navy-900 sm:text-sm">
                  {route.from.code} → {route.to.code} · {route.to.name}
                </p>
                <p className="truncate text-[11px] text-slate-600">
                  From {route.from.name}
                </p>
              </div>
            </div>
            {route.to.id !== MAIN_GATE_ORIGIN.id && (
              <button
                type="button"
                onClick={() => onOpenLocationModal(route.to)}
                className="shrink-0 rounded-xl bg-navy-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-meadow-600 cursor-pointer"
              >
                Building Info
              </button>
            )}
          </div>

          {/* Walking Time, Distance, Battery Cart Strip */}
          {route.to.tempNotice && (
            <div className="flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
              <span>Notice: {route.to.tempNotice}</span>
            </div>
          )}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <div className="flex items-center gap-2 rounded-xl bg-white p-2.5 ring-1 ring-meadow-600/15">
              <Footprints className="h-4 w-4 shrink-0 text-meadow-600" />
              <div>
                <p className="text-[10px] font-bold uppercase text-slate-400">Walking Time</p>
                <p className="text-xs font-extrabold text-navy-900">
                  {route.walkMinutes === 0 ? 'Arrived' : `~${route.walkMinutes} min walk`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-xl bg-white p-2.5 ring-1 ring-meadow-600/15">
              <MapPin className="h-4 w-4 shrink-0 text-navy-700" />
              <div>
                <p className="text-[10px] font-bold uppercase text-slate-400">Distance</p>
                <p className="text-xs font-extrabold text-navy-900">
                  {route.distanceMeters === 0 ? '0 m' : `${route.distanceMeters} m`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-xl bg-white p-2.5 ring-1 ring-meadow-600/15">
              <Bus
                className={`h-4 w-4 shrink-0 ${
                  route.cartAvailable ? 'text-meadow-600' : 'text-amber-600'
                }`}
              />
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase text-slate-400">Battery Cart</p>
                <p className="truncate text-xs font-bold text-navy-900">{route.cartInfo}</p>
              </div>
            </div>
          </div>

          {/* 3-4 Landmark Turn-by-Turn Directions */}
          <div className="space-y-1.5">
            <h3 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-navy-800">
              <Navigation className="h-3.5 w-3.5 text-meadow-600" />
              Turn-by-Turn Directions
            </h3>
            <ol className="grid gap-1.5 sm:grid-cols-2">
              {route.directions.map((step, index) => (
                <li
                  key={step}
                  className="flex items-start gap-2 rounded-xl bg-white p-2.5 text-xs font-medium text-navy-900 ring-1 ring-slate-200/80"
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-meadow-600 text-[10px] font-bold text-white">
                    {index + 1}
                  </span>
                  <span className="leading-snug">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-slate-600">
          <span>Tap any colored pin on the map or choose a destination above to view the route.</span>
          <button
            type="button"
            onClick={() => onToChange('vitb')}
            className="shrink-0 rounded-lg bg-meadow-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-meadow-700 cursor-pointer"
          >
            Try Gate 1 → VITB
          </button>
        </div>
      )}
    </section>
  );
}
