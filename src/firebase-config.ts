// The address of the Firebase project. These values are not secrets: every visitor's browser gets them.
// What people may read and write is decided by database.rules.json.
export const firebaseConfig = {
  apiKey: 'AIzaSyAuyNhr8B2t18GJmJ-lXVYo_Oag20yAzFY',
  authDomain: 'zil-caldi-9bb75.firebaseapp.com',
  databaseURL: 'https://zil-caldi-9bb75-default-rtdb.europe-west1.firebasedatabase.app',
  projectId: 'zil-caldi-9bb75',
  appId: '1:761047490913:web:0dad44053378d1dcd62520',
};

/** Test builds talk to the emulators on this machine, never to the real project. */
export const EMULATOR = import.meta.env.VITE_EMULATOR === '1';
export const CONFIGURED = EMULATOR || firebaseConfig.apiKey !== '';
