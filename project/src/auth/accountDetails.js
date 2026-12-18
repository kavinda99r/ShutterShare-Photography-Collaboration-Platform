import { doc, updateDoc } from 'firebase/firestore';
import { getDatabase } from './firebase';

export async function saveAccountDetails(uid, values) {
  const displayName = values.displayName.trim();
  const phone = values.phone.trim();
  if (displayName.length < 2 || displayName.length > 80) throw new Error('Use a name between 2 and 80 characters.');
  if (phone && !/^[+0-9() .-]{7,25}$/.test(phone)) throw new Error('Enter a valid phone number, including country code if needed.');
  await updateDoc(doc(getDatabase(), 'users', uid), { displayName, phone });
}
