import { useEffect, useMemo, useRef, useState } from 'react';
import { Bell, MapPin, MapPinOff, RotateCcw, Sparkles, Star, X } from 'lucide-react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './firebase';
import TopNavbar from './components/TopNavbar';
import CampusZoneStrip from './components/CampusZoneStrip';
import CampusMap from './components/CampusMap';
import LocationCard from './components/LocationCard';
import LocationModal from './components/LocationModal';
import SosModal from './components/SosModal';
import ParentQuickPanel from './components/ParentQuickPanel';
import ManagerPanel from './components/ManagerPanel';
import TaskGuide from './components/TaskGuide';
import AuthGate, { AuthLoadingScreen } from './components/AuthGate';
import { ManagerLoginModal, StudentSignInModal } from './components/AuthModals';
import { CAMPUS_LOCATIONS, CATEGORIES, MAIN_GATE_ORIGIN } from './data/campusData';
import {
  publishLiveAlertToFirestore,
  resetFirestoreCampusData,
  saveLocationToFirestore,
  seedCampusLocationsIfEmpty,
  subscribeToLiveAlerts,
  subscribeToLocations,
  updateLocationInFirestore,
} from './utils/firestoreService';

const ROLE_BANNER = {
  fresher: {
    badge: 'Fresher / Student Mode',
    headline: 'Find blocks, labs, hostels & canteens fast',
  },
  parent: {
    badge: 'Visiting Parent Mode',
    headline: 'Gate pass, admissions, guest house & hostels',
  },
  manager: {
    badge: 'Campus Manager Mode',
    headline: 'Live block status, shuttles & facility routing',
  },
};

const STORAGE_KEYS = {
  locations: 'vishnu_nav_locations_v1',
  liveAlert: 'vishnu_nav_alert_v1',
  favorites: 'vishnu_nav_favorites_v1',
  authRole: 'vishnu_nav_auth_role_v1',
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeRole, setActiveRole] = useState('fresher');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeZone, setActiveZone] = useState('all');
  const [activeCategory, setActiveCategory] = useState('all');
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  const [locations, setLocations] = useState(() =>
    readStorage(STORAGE_KEYS.locations, CAMPUS_LOCATIONS)
  );
  const [liveAlert, setLiveAlert] = useState(() =>
    readStorage(STORAGE_KEYS.liveAlert, '')
  );
  const [authUser, setAuthUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [studentUser, setStudentUser] = useState(null);
  const [favorites, setFavorites] = useState(() =>
    readStorage(STORAGE_KEYS.favorites, [])
  );
  const [managerUser, setManagerUser] = useState(null);
  const [authRole, setAuthRole] = useState(() =>
    readStorage(STORAGE_KEYS.authRole, null)
  );
  const authRoleRef = useRef(authRole);

  const [selectedLocationId, setSelectedLocationId] = useState(null);
  const [highlightedLocationId, setHighlightedLocationId] = useState(null);
  const [activeTaskStepId, setActiveTaskStepId] = useState(null);
  const [routeFromId, setRouteFromId] = useState(MAIN_GATE_ORIGIN.id);
  const [routeToId, setRouteToId] = useState('');

  const [isSosOpen, setIsSosOpen] = useState(false);
  const [isStudentSignInOpen, setIsStudentSignInOpen] = useState(false);
  const [isManagerLoginOpen, setIsManagerLoginOpen] = useState(false);
  const [pendingFavoriteId, setPendingFavoriteId] = useState(null);
  const [firestoreStatus, setFirestoreStatus] = useState('connecting');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.locations, JSON.stringify(locations));
    } catch {
      // Ignore storage quota errors
    }
  }, [locations]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.liveAlert, JSON.stringify(liveAlert));
    } catch {
      // Ignore
    }
  }, [liveAlert]);

  useEffect(() => {
    authRoleRef.current = authRole;
    try {
      localStorage.setItem(STORAGE_KEYS.authRole, JSON.stringify(authRole));
    } catch {
      // Ignore
    }
  }, [authRole]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) {
        setAuthUser(null);
        setStudentUser(null);
        setManagerUser(null);
        setAuthRole(null);
        setIsAuthLoading(false);
        return;
      }
      const identity = user.email || user.uid;
      setAuthUser(identity);
      if (authRoleRef.current === 'manager') {
        setManagerUser(identity);
        setStudentUser(null);
      } else {
        setStudentUser(identity);
        setManagerUser(null);
      }
      setIsAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Real-time Cloud Firestore listeners for locations & live_alerts (only when signed in)
  useEffect(() => {
    if (!authUser) return undefined;

    const unsubLocations = subscribeToLocations(
      (items, isEmpty) => {
        if (isEmpty) {
          setFirestoreStatus('empty');
        } else {
          setLocations(items);
          setFirestoreStatus('live');
        }
      },
      () => {
        setFirestoreStatus('error');
      }
    );

    const unsubAlerts = subscribeToLiveAlerts(
      (message) => {
        setLiveAlert(message);
      },
      () => {
        // Keep local alert state if Firestore is unconfigured
      }
    );

    return () => {
      unsubLocations();
      unsubAlerts();
    };
  }, [authUser]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favorites));
    } catch {
      // Ignore
    }
  }, [favorites]);

  const handleRoleChange = (role) => {
    setActiveRole(role);
    setActiveZone('all');
    setActiveCategory('all');
    setOnlyFavorites(false);
    setHighlightedLocationId(null);
    setActiveTaskStepId(null);
    if (role === 'manager' && !managerUser) {
      setIsManagerLoginOpen(true);
    }
  };

  const handleAuthGateSuccess = (user, role) => {
    const identity = user?.email || user?.uid;
    authRoleRef.current = role;
    setAuthRole(role);
    setAuthUser(identity);
    if (role === 'manager') {
      setManagerUser(identity);
      setStudentUser(null);
      setActiveRole('manager');
    } else {
      setStudentUser(identity);
      setManagerUser(null);
      setActiveRole('fresher');
    }
  };

  const handleStudentAuthSuccess = (user) => {
    const identity = user?.email || user?.uid;
    authRoleRef.current = 'student';
    setAuthRole('student');
    setAuthUser(identity);
    setStudentUser(identity);
    setManagerUser(null);
    if (pendingFavoriteId) {
      setFavorites((prev) =>
        prev.includes(pendingFavoriteId) ? prev : [...prev, pendingFavoriteId]
      );
      setPendingFavoriteId(null);
    }
  };

  const handleManagerAuthSuccess = (user) => {
    const identity = user?.email || user?.uid;
    authRoleRef.current = 'manager';
    setAuthRole('manager');
    setAuthUser(identity);
    setManagerUser(identity);
    setStudentUser(null);
  };

  const handleFirebaseSignOut = async () => {
    try {
      await signOut(auth);
    } catch {
      // Clear local state even if offline
    }
    authRoleRef.current = null;
    setAuthUser(null);
    setAuthRole(null);
    setStudentUser(null);
    setManagerUser(null);
    setOnlyFavorites(false);
    setActiveRole('fresher');
  };

  const handleToggleFavorite = (locationId) => {
    if (!studentUser && !managerUser) {
      setPendingFavoriteId(locationId);
      setIsStudentSignInOpen(true);
      return;
    }
    setFavorites((prev) =>
      prev.includes(locationId)
        ? prev.filter((id) => id !== locationId)
        : [...prev, locationId]
    );
  };

  const handleAddLocation = async (newLocation) => {
    setLocations((prev) => [newLocation, ...prev]);
    try {
      await saveLocationToFirestore(newLocation);
      setFirestoreStatus('live');
    } catch {
      // Local optimistic update remains if Firestore is not configured
    }
  };

  const handleUpdateLocation = async (locationId, patch) => {
    const existing = locations.find((l) => l.id === locationId);
    setLocations((prev) =>
      prev.map((loc) => (loc.id === locationId ? { ...loc, ...patch } : loc))
    );
    try {
      await updateLocationInFirestore(locationId, patch, existing);
    } catch {
      // Local optimistic update remains
    }
  };

  const handleUpdateLiveAlert = async (message) => {
    setLiveAlert(message);
    try {
      await publishLiveAlertToFirestore(message, managerUser);
    } catch {
      // Local optimistic update remains
    }
  };

  const handleSeedCampusData = async () => {
    try {
      const result = await seedCampusLocationsIfEmpty();
      setFirestoreStatus('live');
      return result;
    } catch (err) {
      return {
        seeded: false,
        error: true,
        message:
          err?.message ||
          'Could not connect to Cloud Firestore. Add valid Firebase credentials in .env.',
      };
    }
  };

  const handleResetCampusData = async () => {
    setLocations(CAMPUS_LOCATIONS);
    setLiveAlert('');
    try {
      await resetFirestoreCampusData();
    } catch {
      // Local reset remains
    }
  };

  const handleNavigateTaskStep = (step) => {
    const target = locations.find((loc) => loc.id === step.locationId);
    if (!target) return;

    setActiveTaskStepId(step.id);
    setHighlightedLocationId(target.id);
    setRouteFromId(MAIN_GATE_ORIGIN.id);
    setRouteToId(target.id);
    setSearchQuery('');
    setActiveZone('all');
    setActiveCategory('all');
    setOnlyFavorites(false);
    setSelectedLocationId(target.id);
  };

  const handleMapToChange = (newToId) => {
    setRouteToId(newToId);
    if (newToId && newToId !== MAIN_GATE_ORIGIN.id) {
      setHighlightedLocationId(newToId);
    } else {
      setHighlightedLocationId(null);
    }
  };

  const filteredLocations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return locations.filter((loc) => {
      const matchesQuery =
        !query ||
        loc.name.toLowerCase().includes(query) ||
        loc.code.toLowerCase().includes(query) ||
        loc.category.toLowerCase().includes(query) ||
        loc.landmarkHint.toLowerCase().includes(query) ||
        loc.accessibilityNotes.toLowerCase().includes(query) ||
        (loc.tempNotice && loc.tempNotice.toLowerCase().includes(query)) ||
        loc.tags.some((t) => t.toLowerCase().includes(query));

      if (!matchesQuery) return false;
      if (onlyFavorites && !favorites.includes(loc.id)) return false;
      if (loc.id === highlightedLocationId) return true;

      const matchesRole = query || onlyFavorites ? true : loc.roles.includes(activeRole);
      const matchesZone = activeZone === 'all' || loc.zone === activeZone;
      const matchesCategory = activeCategory === 'all' || loc.category === activeCategory;

      return matchesRole && matchesZone && matchesCategory;
    });
  }, [
    locations,
    activeRole,
    searchQuery,
    activeZone,
    activeCategory,
    onlyFavorites,
    favorites,
    highlightedLocationId,
  ]);

  const highlightedLocation = useMemo(
    () => locations.find((loc) => loc.id === highlightedLocationId) || null,
    [locations, highlightedLocationId]
  );

  const selectedLocation = useMemo(
    () => locations.find((loc) => loc.id === selectedLocationId) || null,
    [locations, selectedLocationId]
  );

  const resetFilters = () => {
    setSearchQuery('');
    setActiveZone('all');
    setActiveCategory('all');
    setOnlyFavorites(false);
  };

  const banner = ROLE_BANNER[activeRole];

  if (isAuthLoading) {
    return <AuthLoadingScreen />;
  }

  if (!authUser) {
    return (
      <>
        <AuthGate
          onAuthSuccess={handleAuthGateSuccess}
          onOpenSos={() => setIsSosOpen(true)}
        />
        <SosModal isOpen={isSosOpen} onClose={() => setIsSosOpen(false)} />
      </>
    );
  }

  return (
    <div className="min-h-dvh bg-[#F4F8F5] text-navy-900 flex flex-col">
      <TopNavbar
        activeRole={activeRole}
        onRoleChange={handleRoleChange}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenSos={() => setIsSosOpen(true)}
        resultCount={filteredLocations.length}
        authUser={authUser}
        managerUser={managerUser}
        onSignOut={handleFirebaseSignOut}
      />

      <main className="mx-auto w-full max-w-4xl flex-1 px-3.5 py-4 space-y-4">
        {/* Crisp Role Context Strip */}
        <section className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-gradient-to-r from-navy-900 to-navy-800 px-4 py-3 text-white shadow-sm">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1 rounded-full bg-meadow-500/25 px-2.5 py-0.5 text-[11px] font-semibold text-meadow-100 ring-1 ring-meadow-400/30">
              <Sparkles className="h-3 w-3" />
              {banner.badge}
            </span>
            <p className="mt-1 text-sm font-semibold text-white">{banner.headline}</p>
          </div>
          <div className="flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold text-meadow-100">
            <span className="h-2 w-2 rounded-full bg-meadow-400" />
            <span>{`Saved: ${favorites.length}`}</span>
          </div>
        </section>

        {/* Live Campus Alert Banner (Controlled by Campus Manager) */}
        {liveAlert && (
          <div
            role="status"
            className="flex items-center justify-between gap-2 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-amber-950 shadow-xs"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-500 text-white">
                <Bell className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
                  Live Campus Alert
                </p>
                <p className="truncate text-xs font-bold text-navy-900 sm:text-sm">
                  {liveAlert}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Role-Specific Manager Auth Gate & Admin Panel */}
        {activeRole === 'manager' && (
          <ManagerPanel
            managerUser={managerUser}
            onOpenManagerLogin={() => setIsManagerLoginOpen(true)}
            onManagerLogout={handleFirebaseSignOut}
            liveAlert={liveAlert}
            onUpdateLiveAlert={handleUpdateLiveAlert}
            locations={locations}
            onAddLocation={handleAddLocation}
            onUpdateLocation={handleUpdateLocation}
            onResetCampusData={handleResetCampusData}
            onSeedCampusData={handleSeedCampusData}
            firestoreStatus={firestoreStatus}
          />
        )}

        {/* Task-Based Home Screen Guide ("What brings you to campus today?") */}
        <TaskGuide
          activeRole={activeRole}
          activeStepId={activeTaskStepId}
          onNavigateStep={handleNavigateTaskStep}
          locations={locations}
        />

        {/* Visiting Parent Panel */}
        {activeRole === 'parent' && <ParentQuickPanel />}

        {/* Interactive SVG Campus Map & Route Finder */}
        <CampusMap
          locations={locations}
          liveAlert={liveAlert}
          fromId={routeFromId}
          toId={routeToId}
          onFromChange={setRouteFromId}
          onToChange={handleMapToChange}
          onOpenLocationModal={(loc) => setSelectedLocationId(loc.id)}
        />

        {/* Green Meadows Zone Filter */}
        <CampusZoneStrip activeZone={activeZone} onSelectZone={setActiveZone} />

        {/* Highlighted Destination Banner */}
        {highlightedLocation && (
          <div className="flex items-center justify-between gap-2 rounded-2xl border border-meadow-600/30 bg-meadow-100/80 px-3.5 py-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <MapPin className="h-4 w-4 shrink-0 text-meadow-700" />
              <p className="truncate text-xs font-bold text-navy-900">
                Destination: {highlightedLocation.name} ({highlightedLocation.code})
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedLocationId(highlightedLocation.id)}
                className="rounded-lg bg-meadow-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-meadow-700 cursor-pointer"
              >
                Directions
              </button>
              <button
                type="button"
                onClick={() => {
                  setHighlightedLocationId(null);
                  setActiveTaskStepId(null);
                  setRouteToId('');
                }}
                aria-label="Clear destination highlight"
                className="rounded-lg p-1 text-navy-800 hover:bg-white/60 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Category Chips + Favorites + Directory Header */}
        <section aria-label="Campus Locations Directory" className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-navy-900">
              {onlyFavorites
                ? 'Saved Favorites'
                : searchQuery
                ? 'Search Results'
                : 'Campus Directory'}
            </h2>
            <span className="text-xs font-semibold text-slate-500">
              {filteredLocations.length} {filteredLocations.length === 1 ? 'place' : 'places'}
            </span>
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {CATEGORIES.map((cat) => {
              const isSelected = !onlyFavorites && activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setOnlyFavorites(false);
                    setActiveCategory(cat.id);
                  }}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    isSelected
                      ? 'bg-meadow-600 text-white shadow-xs'
                      : 'bg-white text-navy-800 ring-1 ring-slate-200 hover:bg-meadow-50'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                if (!studentUser && !managerUser) {
                  setIsStudentSignInOpen(true);
                  return;
                }
                setOnlyFavorites((v) => !v);
              }}
              className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                onlyFavorites
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'bg-white text-navy-800 ring-1 ring-slate-200 hover:bg-amber-50'
              }`}
            >
              <Star className={`h-3.5 w-3.5 ${onlyFavorites ? 'fill-white' : 'text-amber-500'}`} />
              <span>Favorites ({favorites.length})</span>
            </button>
          </div>

          {/* Card Grid */}
          {filteredLocations.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {filteredLocations.map((loc) => (
                <LocationCard
                  key={loc.id}
                  location={loc}
                  isHighlighted={loc.id === highlightedLocationId}
                  isFavorite={favorites.includes(loc.id)}
                  onToggleFavorite={handleToggleFavorite}
                  onSelect={(location) => {
                    setHighlightedLocationId(location.id);
                    setRouteFromId(MAIN_GATE_ORIGIN.id);
                    setRouteToId(location.id);
                    setSelectedLocationId(location.id);
                  }}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-10 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-navy-50 text-navy-700">
                <MapPinOff className="h-5 w-5" />
              </div>
              <p className="mt-2.5 text-sm font-bold text-navy-900">
                {onlyFavorites ? 'No favorite locations saved yet' : 'No matching campus spots'}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {onlyFavorites
                  ? 'Tap the star icon on any building card to save it here.'
                  : 'Try another block name or reset active filters.'}
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-meadow-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-meadow-700 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Filters
              </button>
            </div>
          )}
        </section>
      </main>

      <footer className="border-t border-slate-200/80 bg-white/80 py-3 text-center text-[11px] font-medium text-slate-500">
        Vishnu Campus Navigator · Green Meadows, Vishnupur, Bhimavaram
      </footer>

      <LocationModal
        location={selectedLocation}
        onClose={() => setSelectedLocationId(null)}
        isFavorite={selectedLocation ? favorites.includes(selectedLocation.id) : false}
        onToggleFavorite={handleToggleFavorite}
      />
      <SosModal isOpen={isSosOpen} onClose={() => setIsSosOpen(false)} />
      <StudentSignInModal
        isOpen={isStudentSignInOpen}
        onClose={() => {
          setIsStudentSignInOpen(false);
          setPendingFavoriteId(null);
        }}
        onAuthSuccess={handleStudentAuthSuccess}
      />
      <ManagerLoginModal
        isOpen={isManagerLoginOpen}
        onClose={() => setIsManagerLoginOpen(false)}
        onManagerLogin={handleManagerAuthSuccess}
      />
    </div>
  );
}
