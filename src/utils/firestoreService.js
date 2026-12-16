import {
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { CAMPUS_LOCATIONS } from '../data/campusData';
import { db } from '../firebase';

export const LOCATIONS_COLLECTION = 'locations';
export const LIVE_ALERTS_COLLECTION = 'live_alerts';
const CURRENT_ALERT_DOC_ID = 'current';

export function subscribeToLocations(onData, onError) {
  const colRef = collection(db, LOCATIONS_COLLECTION);
  return onSnapshot(
    colRef,
    (snapshot) => {
      const items = snapshot.docs.map((snap) => ({
        id: snap.id,
        ...snap.data(),
      }));
      onData(items, snapshot.empty);
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export function subscribeToLiveAlerts(onData, onError) {
  const colRef = collection(db, LIVE_ALERTS_COLLECTION);
  return onSnapshot(
    colRef,
    (snapshot) => {
      const activeDocs = snapshot.docs
        .map((snap) => ({ id: snap.id, ...snap.data() }))
        .filter((item) => item.active !== false && item.message);

      if (activeDocs.length === 0) {
        onData('');
        return;
      }

      const currentDoc = activeDocs.find((d) => d.id === CURRENT_ALERT_DOC_ID);
      if (currentDoc) {
        onData(currentDoc.message);
        return;
      }

      activeDocs.sort((a, b) => {
        const tA = a.updatedAt?.toMillis ? a.updatedAt.toMillis() : 0;
        const tB = b.updatedAt?.toMillis ? b.updatedAt.toMillis() : 0;
        return tB - tA;
      });
      onData(activeDocs[0]?.message || '');
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export async function seedCampusLocationsIfEmpty() {
  const colRef = collection(db, LOCATIONS_COLLECTION);
  const existing = await getDocs(query(colRef, limit(1)));

  if (!existing.empty) {
    return {
      seeded: false,
      message: 'Firestore locations collection already has data. No records overwritten.',
    };
  }

  const batch = writeBatch(db);
  CAMPUS_LOCATIONS.forEach((loc) => {
    const docRef = doc(db, LOCATIONS_COLLECTION, loc.id);
    batch.set(docRef, {
      ...loc,
      updatedAt: serverTimestamp(),
    });
  });

  await batch.commit();
  return {
    seeded: true,
    count: CAMPUS_LOCATIONS.length,
    message: `Uploaded ${CAMPUS_LOCATIONS.length} campus locations to Firestore.`,
  };
}

export async function resetFirestoreCampusData() {
  const batch = writeBatch(db);
  CAMPUS_LOCATIONS.forEach((loc) => {
    const docRef = doc(db, LOCATIONS_COLLECTION, loc.id);
    batch.set(docRef, {
      ...loc,
      tempNotice: '',
      crowdAlert: false,
      accessibilityAlert: false,
      updatedAt: serverTimestamp(),
    });
  });

  const alertRef = doc(db, LIVE_ALERTS_COLLECTION, CURRENT_ALERT_DOC_ID);
  batch.set(alertRef, {
    message: '',
    active: false,
    updatedAt: serverTimestamp(),
  });

  await batch.commit();
}

export async function saveLocationToFirestore(location) {
  const docRef = doc(db, LOCATIONS_COLLECTION, location.id);
  await setDoc(
    docRef,
    {
      ...location,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function updateLocationInFirestore(locationId, patch, fullFallback) {
  const docRef = doc(db, LOCATIONS_COLLECTION, locationId);
  await setDoc(
    docRef,
    {
      ...(fullFallback || {}),
      ...patch,
      id: locationId,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function publishLiveAlertToFirestore(message, managerEmail) {
  const alertRef = doc(db, LIVE_ALERTS_COLLECTION, CURRENT_ALERT_DOC_ID);
  await setDoc(alertRef, {
    message: message || '',
    active: Boolean(message),
    updatedBy: managerEmail || 'campus-manager',
    updatedAt: serverTimestamp(),
  });
}
