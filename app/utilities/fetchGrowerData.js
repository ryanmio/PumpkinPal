import { db } from '../../firebase';
import { doc, getDoc } from 'firebase/firestore';

export default async function fetchGrowerData(growerId) {
  const snapshot = await getDoc(doc(db, 'Stats_Growers', growerId));
  return snapshot.exists() ? snapshot.data() : null;
}
