import { db } from '../../firebase';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';

export default async function getGrowerSuggestions(value) {
  const prefix = value.trim().replace(/\w\S*/g, word => word[0].toUpperCase() + word.slice(1).toLowerCase());
  if (!prefix) return [];

  const ref = collection(db, 'Stats_Growers');
  const snapshot = await getDocs(query(
    ref,
    where('lastName', '>=', prefix),
    where('lastName', '<=', prefix + '\uf8ff'),
    limit(10),
  ));
  return snapshot.docs.map(entry => entry.id);
}
