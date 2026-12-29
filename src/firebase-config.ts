// The address of the Firebase project. These values are not secrets: every visitor's browser gets them.
// What people may read and write is decided by database.rules.json. Empty until stage 2B.
export const firebaseConfig = {
  apiKey: '',
  authDomain: '',
  databaseURL: '',
  projectId: '',
  appId: '',
};

/** Test builds talk to the emulators on this machine, never to the real project. */
export const EMULATOR = import.meta.env.VITE_EMULATOR === '1';
export const CONFIGURED = EMULATOR || firebaseConfig.apiKey !== '';
