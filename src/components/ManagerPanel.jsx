import {
  Accessibility,
  AlertTriangle,
  Bell,
  Check,
  Clock,
  Database,
  Loader2,
  Lock,
  LogOut,
  MapPinPlus,
  RotateCcw,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { CAMPUS_ZONES, CATEGORIES } from '../data/campusData';

const PRESET_ALERTS = [
  'Admissions Desk moved to Auditorium today',
  'Electric battery carts running every 5 mins from Gate 1',
  'Heavy crowd at Fee Counter — use SBI/Indian Bank UPI counter',
];

const STATUS_CYCLE = ['Open', 'Crowded', 'Maintenance', '24/7'];

const STATUS_BADGE = {
  Open: 'bg-meadow-100 text-meadow-800 ring-meadow-600/20',
  '24/7': 'bg-rose-50 text-rose-700 ring-rose-500/20',
  Crowded: 'bg-amber-100 text-amber-800 ring-amber-600/20',
  Maintenance: 'bg-rose-100 text-rose-800 ring-rose-600/20',
};

export default function ManagerPanel({
  managerUser,
  onOpenManagerLogin,
  onManagerLogout,
  liveAlert,
  onUpdateLiveAlert,
  locations,
  onAddLocation,
  onUpdateLocation,
  onResetCampusData,
  onSeedCampusData,
  firestoreStatus,
}) {
  const [activeTab, setActiveTab] = useState('alerts');
  const [alertDraft, setAlertDraft] = useState(liveAlert || '');
  const [filterText, setFilterText] = useState('');
  const [editingTimings, setEditingTimings] = useState({});
  const [savedId, setSavedId] = useState(null);
  const [isSeeding, setIsSeeding] = useState(false);
  const [seedFeedback, setSeedFeedback] = useState(null);

  // Add Location form state
  const [newLoc, setNewLoc] = useState({
    name: '',
    code: '',
    category: 'facilities',
    zone: 'central',
    landmarkHint: '',
    timings: '9:00 AM – 5:00 PM',
    accessibilityNotes: 'Wheelchair ramp & battery-car stop nearby.',
    x: 52,
    y: 56,
  });
  const [addError, setAddError] = useState('');

  if (!managerUser) {
    return (
      <section
        aria-label="Campus Manager Authentication Required"
        className="rounded-2xl border border-navy-900/15 bg-white p-5 shadow-xs"
      >
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-navy-900 text-white">
              <Lock className="h-5 w-5 text-meadow-400" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-navy-900 sm:text-base">
                Campus Manager Admin Access
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                Sign in to add campus locations, edit timings, and push live status or crowd alerts.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenManagerLogin}
            className="inline-flex w-full shrink-0 items-center justify-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-meadow-600 sm:w-auto cursor-pointer"
          >
            <ShieldCheck className="h-4 w-4 text-meadow-400" />
            <span>Manager Login</span>
          </button>
        </div>
      </section>
    );
  }

  const handleSeedClick = async () => {
    setIsSeeding(true);
    setSeedFeedback(null);
    const result = await onSeedCampusData();
    setSeedFeedback(result);
    setIsSeeding(false);
  };

  const handlePublishAlert = (e) => {
    e.preventDefault();
    onUpdateLiveAlert(alertDraft.trim());
  };

  const handleCreateLocation = (e) => {
    e.preventDefault();
    if (!newLoc.name.trim() || !newLoc.code.trim() || !newLoc.landmarkHint.trim()) {
      setAddError('Name, Short Code, and Landmark Hint are required.');
      return;
    }
    const id = `${newLoc.code.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;
    onAddLocation({
      id,
      name: newLoc.name.trim(),
      code: newLoc.code.trim().toUpperCase(),
      category: newLoc.category,
      zone: newLoc.zone,
      landmarkHint: newLoc.landmarkHint.trim(),
      timings: newLoc.timings.trim() || '9:00 AM – 5:00 PM',
      accessibilityNotes: newLoc.accessibilityNotes.trim() || 'Ground-level access.',
      coordinates: {
        x: Math.min(92, Math.max(8, Number(newLoc.x) || 50)),
        y: Math.min(88, Math.max(10, Number(newLoc.y) || 50)),
      },
      walkTime: '3 min',
      status: 'Open',
      tags: ['New Spot', 'Live Map'],
      roles: ['fresher', 'parent', 'manager'],
      waypoints: [
        'Start from Main Entrance Gate 1 along Central Boulevard',
        `Head toward ${newLoc.landmarkHint.trim()}`,
        `Arrive at ${newLoc.name.trim()}`,
      ],
    });
    setAddError('');
    setNewLoc({
      name: '',
      code: '',
      category: 'facilities',
      zone: 'central',
      landmarkHint: '',
      timings: '9:00 AM – 5:00 PM',
      accessibilityNotes: 'Wheelchair ramp & battery-car stop nearby.',
      x: 52,
      y: 56,
    });
    setActiveTab('timings');
  };

  const filteredList = locations.filter((loc) => {
    const q = filterText.trim().toLowerCase();
    return !q || loc.name.toLowerCase().includes(q) || loc.code.toLowerCase().includes(q);
  });

  const handleSaveTiming = (loc) => {
    const updated = (editingTimings[loc.id] ?? loc.timings).trim();
    if (!updated) return;
    onUpdateLocation(loc.id, { timings: updated });
    setSavedId(loc.id);
    setTimeout(() => setSavedId(null), 1500);
  };

  const toggleNotice = (loc, type) => {
    if (type === 'crowd') {
      const next = !loc.crowdAlert;
      onUpdateLocation(loc.id, {
        crowdAlert: next,
        status: next ? 'Crowded' : 'Open',
        tempNotice: next ? 'High crowd · ~10 min wait' : loc.accessibilityAlert ? loc.tempNotice : '',
      });
    } else {
      const next = !loc.accessibilityAlert;
      onUpdateLocation(loc.id, {
        accessibilityAlert: next,
        tempNotice: next
          ? 'Ramp detour active · Use battery cart stop'
          : loc.crowdAlert
          ? 'High crowd · ~10 min wait'
          : '',
      });
    }
  };

  const cycleStatus = (loc) => {
    const idx = STATUS_CYCLE.indexOf(loc.status);
    const nextStatus = STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length];
    onUpdateLocation(loc.id, { status: nextStatus });
  };

  return (
    <section
      aria-label="Campus Manager Admin Panel"
      className="rounded-2xl border border-navy-900/20 bg-white p-4 shadow-sm space-y-3.5"
    >
      {/* Unlocked Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-meadow-600 text-white">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-sm font-bold text-navy-900">
              Admin Panel · Live Campus Control
            </h2>
            <p className="truncate text-[11px] font-medium text-meadow-700">
              Signed in as {managerUser}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleSeedClick}
            disabled={isSeeding}
            className="inline-flex items-center gap-1 rounded-xl bg-meadow-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-meadow-700 disabled:opacity-60 cursor-pointer"
          >
            {isSeeding ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <Database className="h-3 w-3" />
            )}
            <span>{isSeeding ? 'Seeding...' : 'Seed Campus Data'}</span>
          </button>
          <button
            type="button"
            onClick={onResetCampusData}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
          <button
            type="button"
            onClick={onManagerLogout}
            className="inline-flex items-center gap-1 rounded-xl bg-navy-900 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-rose-600 cursor-pointer"
          >
            <LogOut className="h-3 w-3" />
            Logout
          </button>
        </div>
      </div>

      {/* Firestore Sync & Seed Status */}
      {(firestoreStatus || seedFeedback) && (
        <div
          className={`flex flex-wrap items-center justify-between gap-2 rounded-xl px-3 py-2 text-[11px] font-semibold ${
            seedFeedback?.error || firestoreStatus === 'error'
              ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
              : 'bg-meadow-50 text-meadow-800 ring-1 ring-meadow-600/20'
          }`}
        >
          <span>
            {seedFeedback?.message ||
              (firestoreStatus === 'live'
                ? 'Cloud Firestore real-time sync active (locations & live_alerts).'
                : firestoreStatus === 'empty'
                ? 'Firestore connected & empty — click "Seed Campus Data" to upload initial locations.'
                : 'Using local campus data (add Firebase keys in .env to sync Cloud Firestore).')}
          </span>
        </div>
      )}

      {/* Admin Action Tabs */}
      <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-navy-50 p-1">
        <button
          type="button"
          onClick={() => setActiveTab('alerts')}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition cursor-pointer ${
            activeTab === 'alerts'
              ? 'bg-navy-900 text-white shadow-xs'
              : 'text-navy-800 hover:bg-white/70'
          }`}
        >
          <Bell className="h-3.5 w-3.5" />
          <span>Live Alerts</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('timings')}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition cursor-pointer ${
            activeTab === 'timings'
              ? 'bg-navy-900 text-white shadow-xs'
              : 'text-navy-800 hover:bg-white/70'
          }`}
        >
          <Clock className="h-3.5 w-3.5" />
          <span>Timings &amp; Crowd</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('add')}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition cursor-pointer ${
            activeTab === 'add'
              ? 'bg-navy-900 text-white shadow-xs'
              : 'text-navy-800 hover:bg-white/70'
          }`}
        >
          <MapPinPlus className="h-3.5 w-3.5" />
          <span>Add Location</span>
        </button>
      </div>

      {/* Tab 1: Live Campus Status Alerts */}
      {activeTab === 'alerts' && (
        <form onSubmit={handlePublishAlert} className="space-y-3">
          <div>
            <label
              htmlFor="live-alert-input"
              className="mb-1 block text-xs font-bold text-navy-900"
            >
              Public Campus Status Alert Banner
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="live-alert-input"
                type="text"
                value={alertDraft}
                onChange={(e) => setAlertDraft(e.target.value)}
                placeholder="e.g. Admissions Desk moved to Auditorium today"
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-navy-900 focus:border-meadow-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-meadow-500/25"
              />
              <div className="flex gap-1.5">
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-meadow-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-meadow-700 sm:flex-none cursor-pointer"
                >
                  Publish Alert
                </button>
                {liveAlert && (
                  <button
                    type="button"
                    onClick={() => {
                      setAlertDraft('');
                      onUpdateLiveAlert('');
                    }}
                    className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {PRESET_ALERTS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setAlertDraft(preset);
                  onUpdateLiveAlert(preset);
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-900 ring-1 ring-amber-500/25 hover:bg-amber-100 cursor-pointer"
              >
                <AlertTriangle className="h-3 w-3 text-amber-600" />
                <span>{preset}</span>
              </button>
            ))}
          </div>
        </form>
      )}

      {/* Tab 2: Edit Office Timings & Toggle Crowd / Accessibility Notices */}
      {activeTab === 'timings' && (
        <div className="space-y-2.5">
          <input
            type="search"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Filter location to edit timings or toggle notices..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-navy-900 focus:border-meadow-600 focus:bg-white focus:outline-none"
          />
          <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
            {filteredList.map((loc) => (
              <div
                key={loc.id}
                className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-navy-900">
                      {loc.name} <span className="text-slate-400">({loc.code})</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => cycleStatus(loc)}
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ring-1 cursor-pointer ${
                      STATUS_BADGE[loc.status] || STATUS_BADGE.Open
                    }`}
                  >
                    {loc.status}
                  </button>
                </div>

                {/* Inline Timings Edit */}
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={editingTimings[loc.id] ?? loc.timings}
                    onChange={(e) =>
                      setEditingTimings((prev) => ({ ...prev, [loc.id]: e.target.value }))
                    }
                    aria-label={`Timings for ${loc.name}`}
                    className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-navy-900 focus:border-meadow-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleSaveTiming(loc)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-navy-900 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-meadow-600 cursor-pointer"
                  >
                    {savedId === loc.id ? <Check className="h-3 w-3" /> : null}
                    <span>{savedId === loc.id ? 'Saved' : 'Save'}</span>
                  </button>
                </div>

                {/* Temporary Crowd & Accessibility Notice Toggles */}
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleNotice(loc, 'crowd')}
                    className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold transition cursor-pointer ${
                      loc.crowdAlert
                        ? 'bg-amber-600 text-white'
                        : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-amber-50'
                    }`}
                  >
                    <Users className="h-3 w-3" />
                    <span>{loc.crowdAlert ? 'Crowd Alert ON' : 'Flag Crowd'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleNotice(loc, 'accessibility')}
                    className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold transition cursor-pointer ${
                      loc.accessibilityAlert
                        ? 'bg-rose-600 text-white'
                        : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-rose-50'
                    }`}
                  >
                    <Accessibility className="h-3 w-3" />
                    <span>
                      {loc.accessibilityAlert ? 'Access Notice ON' : 'Accessibility Notice'}
                    </span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Add New Campus Location */}
      {activeTab === 'add' && (
        <form onSubmit={handleCreateLocation} className="grid gap-2.5 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] font-bold text-navy-800">Location Name</label>
            <input
              type="text"
              value={newLoc.name}
              onChange={(e) => setNewLoc((p) => ({ ...p, name: e.target.value }))}
              placeholder="e.g. Placement & Innovation Cell"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-navy-900 focus:border-meadow-600 focus:bg-white focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-[11px] font-bold text-navy-800">Short Code</label>
              <input
                type="text"
                value={newLoc.code}
                onChange={(e) => setNewLoc((p) => ({ ...p, code: e.target.value }))}
                placeholder="e.g. PLC-1"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-navy-900 focus:border-meadow-600 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-navy-800">Zone</label>
              <select
                value={newLoc.zone}
                onChange={(e) => setNewLoc((p) => ({ ...p, zone: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 text-xs font-semibold text-navy-900"
              >
                {CAMPUS_ZONES.filter((z) => z.id !== 'all').map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.code} · {z.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-navy-800">Category</label>
            <select
              value={newLoc.category}
              onChange={(e) => setNewLoc((p) => ({ ...p, category: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-navy-900"
            >
              {CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold text-navy-800">Office Timings</label>
            <input
              type="text"
              value={newLoc.timings}
              onChange={(e) => setNewLoc((p) => ({ ...p, timings: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-navy-900 focus:border-meadow-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-[11px] font-bold text-navy-800">Landmark Hint</label>
            <input
              type="text"
              value={newLoc.landmarkHint}
              onChange={(e) => setNewLoc((p) => ({ ...p, landmarkHint: e.target.value }))}
              placeholder="e.g. Opposite Central Library Plaza"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-navy-900 focus:border-meadow-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-[11px] font-bold text-navy-800">Map X% (10–90)</label>
              <input
                type="number"
                min="8"
                max="92"
                value={newLoc.x}
                onChange={(e) => setNewLoc((p) => ({ ...p, x: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-navy-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-navy-800">Map Y% (10–88)</label>
              <input
                type="number"
                min="10"
                max="88"
                value={newLoc.y}
                onChange={(e) => setNewLoc((p) => ({ ...p, y: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-navy-900"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-navy-800">
              Accessibility Notes
            </label>
            <input
              type="text"
              value={newLoc.accessibilityNotes}
              onChange={(e) => setNewLoc((p) => ({ ...p, accessibilityNotes: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-navy-900"
            />
          </div>

          {addError && (
            <p className="sm:col-span-2 text-xs font-semibold text-rose-600">{addError}</p>
          )}

          <button
            type="submit"
            className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-meadow-600 py-2.5 text-xs font-bold text-white hover:bg-meadow-700 cursor-pointer"
          >
            <MapPinPlus className="h-4 w-4" />
            <span>Add Pin to Public Campus Map</span>
          </button>
        </form>
      )}
    </section>
  );
}
