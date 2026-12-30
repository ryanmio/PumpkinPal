import { db } from '../../firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';

export function pumpkinsForGrower(growerId) {
  if (!growerId) throw new Error('No grower ID provided');
  return query(collection(db, 'Stats_Pumpkins'), where('grower', '==', growerId));
}

export function pumpkinRows(snapshot) {
  return snapshot.docs.map(entry => ({ ...entry.data(), id: entry.id }));
}

export default async function fetchPumpkins(growerId) {
  return pumpkinRows(await getDocs(pumpkinsForGrower(growerId)));
}
