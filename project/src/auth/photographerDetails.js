import { doc, updateDoc } from 'firebase/firestore';
import { getDatabase } from './firebase';

export function normalizePhotographerDetails(values) {
  const phone = values.phone.trim();
  const briefDescription = values.briefDescription.trim();
  const detailedDescription = values.detailedDescription.trim();
  const eventTypes = values.eventTypes.map(tag => tag.trim());
  if (phone && !/^[+0-9() .-]{7,25}$/.test(phone)) throw new Error('Enter a valid phone number, including country code if needed.');
  if (briefDescription.length > 180 || /[\r\n]/.test(briefDescription)) throw new Error('Keep your brief introduction to one sentence, up to 180 characters.');
  if (detailedDescription.length > 6000) throw new Error('Keep your detailed description under 6,000 characters.');
  if (eventTypes.length > 10 || eventTypes.some(tag => !tag || tag.length > 30) || new Set(eventTypes.map(tag => tag.toLowerCase())).size !== eventTypes.length) throw new Error('Add up to 10 unique event types, each up to 30 characters.');
  return { phone, briefDescription, detailedDescription, eventTypes };
}
export async function savePhotographerDetails(uid, values) {
  await updateDoc(doc(getDatabase(), 'users', uid), normalizePhotographerDetails(values));
}
export async function saveAvailability(uid, isAvailable) {
  if (typeof isAvailable !== 'boolean') throw new Error('Choose a valid availability status.');
  await updateDoc(doc(getDatabase(), 'users', uid), { isAvailable });
}
