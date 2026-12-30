import { initializeApp } from 'firebase/app';
import { browserPopupRedirectResolver, connectAuthEmulator, GoogleAuthProvider, indexedDBLocalPersistence, initializeAuth, signInAnonymously, signInWithCredential, signInWithPopup, type User } from 'firebase/auth';
import { connectDatabaseEmulator, getDatabase, onValue, ref } from 'firebase/database';
import { EMULATOR, firebaseConfig } from './firebase-config.ts';

const app = initializeApp(EMULATOR ? { apiKey: 'demo', projectId: 'demo-zil', databaseURL: 'http://127.0.0.1:9000/?ns=demo-zil-default-rtdb' } : firebaseConfig);
export const auth = initializeAuth(app, { persistence: indexedDBLocalPersistence, popupRedirectResolver: browserPopupRedirectResolver });
export const db = getDatabase(app);
if (EMULATOR) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectDatabaseEmulator(db, '127.0.0.1', 9000);
}

/** Students and the board: no account, only a random id kept in this browser. */
export const ensureUser = async (): Promise<User> => {
  await auth.authStateReady();
  return auth.currentUser ?? (await signInAnonymously(auth)).user;
};

export const signInTeacher = async (): Promise<void> => {
  if (EMULATOR) {
    const sub = localStorage.getItem('test-teacher') ?? 'teacher';
    await signInWithCredential(auth, GoogleAuthProvider.credential(JSON.stringify({ sub, email: `${sub}@example.com`, email_verified: true })));
    return;
  }
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  await signInWithPopup(auth, provider);
};

let offset = 0;
onValue(ref(db, '.info/serverTimeOffset'), (snap) => {
  offset = snap.val() ?? 0;
});
/** The server's clock: tablets and phones with a wrong clock still count down together. */
export const serverNow = (): number => Date.now() + offset;
