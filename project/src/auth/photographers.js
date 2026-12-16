import { collection, doc, onSnapshot, query, where } from 'firebase/firestore';
import { getDatabase } from './firebase';

export function watchPhotographers(onChange, onError) {
  const directory = query(collection(getDatabase(), 'users'), where('role', '==', 'photographer'));
  return onSnapshot(directory, snapshot => {
    const photographers = snapshot.docs
      .map(document => ({ id: document.id, ...document.data() }))
      .filter(person => !person.deleted)
      .map(({ id, displayName, email, eventTypes, isAvailable }) => ({ id, displayName: displayName || 'Photographer', email: email || '', eventTypes: eventTypes || [], isAvailable: isAvailable === true }))
      .sort((a, b) => a.displayName.localeCompare(b.displayName));
    onChange(photographers);
  }, onError);
}

export function watchPhotographer(id, onChange, onError) {
  return onSnapshot(doc(getDatabase(), 'users', id), snapshot => {
    const data = snapshot.exists() ? snapshot.data() : null;
    if (!data || data.role !== 'photographer' || data.deleted) return onChange(null);
    onChange({
      id: snapshot.id, displayName: data.displayName || 'Photographer', email: data.email || '', phone: data.phone || '',
      eventTypes: data.eventTypes || [], isAvailable: data.isAvailable === true,
      briefDescription: data.briefDescription || '', detailedDescription: data.detailedDescription || '',
    });
  }, onError);
}
