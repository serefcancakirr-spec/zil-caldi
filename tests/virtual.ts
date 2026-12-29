// Virtual students and a virtual teacher against the Firebase emulators.
import { deleteApp, initializeApp } from 'firebase/app';
import { connectAuthEmulator, getAuth, GoogleAuthProvider, signInAnonymously, signInWithCredential } from 'firebase/auth';
import { connectDatabaseEmulator, getDatabase } from 'firebase/database';

const NS = 'demo-zil-default-rtdb';
let n = 0;
export const connect = async (teacher?: string) => {
  const app = initializeApp({ apiKey: 'demo', projectId: 'demo-zil', databaseURL: `http://127.0.0.1:9000/?ns=${NS}` }, `v${n++}`);
  const auth = getAuth(app);
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  const db = getDatabase(app);
  connectDatabaseEmulator(db, '127.0.0.1', 9000);
  const { user } = teacher ? await signInWithCredential(auth, GoogleAuthProvider.credential(JSON.stringify({ sub: teacher, email: `${teacher}@example.com`, email_verified: true }))) : await signInAnonymously(auth);
  return { db, uid: user.uid, stop: () => deleteApp(app) };
};
/** Writes past the rules, like the Firebase console. */
export const admin = async (path: string, value: unknown) => {
  const res = await fetch(`http://127.0.0.1:9000/${path}.json?ns=${NS}`, { method: 'PUT', headers: { Authorization: 'Bearer owner' }, body: JSON.stringify(value) });
  if (!res.ok) throw new Error(await res.text());
};
export const peek = async (path: string) => (await fetch(`http://127.0.0.1:9000/${path}.json?ns=${NS}`, { headers: { Authorization: 'Bearer owner' } })).json();
