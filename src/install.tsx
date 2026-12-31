// "Install as an app": the browser's own question on Android and computers, short steps where there is none (iPhone, iPad).
import { useEffect, useState } from 'react';

type Offer = Event & { prompt: () => Promise<{ outcome: string }> };
let offer: Offer | null = null;
const listeners = new Set<() => void>();
const told = () => listeners.forEach((listener) => listener());
export const installed = (): boolean => matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;

/** Once, before the first page: the browser may offer installing at any time. */
export const startApp = () => {
  addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    offer = event as Offer;
    told();
  });
  addEventListener('appinstalled', () => {
    offer = null;
    told();
    void saveAll();
  });
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(() => void (installed() && saveAll()), () => undefined); // without it the page works as before
  });
};
const saveAll = async () => (await navigator.serviceWorker?.ready)?.active?.postMessage('save-all');

export function InstallApp() {
  const [, again] = useState(0);
  const [steps, setSteps] = useState(false);
  const [done, setDone] = useState(false);
  useEffect(() => {
    const change = () => again((n) => n + 1);
    listeners.add(change);
    return () => void listeners.delete(change);
  }, []);
  if (installed()) return null;
  if (done) return <p role="status">Yükleniyor. Simge birazdan ana ekranında olur.</p>;
  const press = async () => {
    if (!offer) return setSteps(!steps);
    const { outcome } = await offer.prompt();
    offer = null; // it can be asked only once
    if (outcome === 'accepted') setDone(true);
    else again((n) => n + 1);
  };
  return (
    <>
      <button className="quiet" aria-expanded={offer ? undefined : steps} onClick={() => void press()}>
        Uygulama olarak yükle
      </button>
      {steps && !offer && (
        <section className="card block install-steps">
          <p>
            <strong>Android:</strong> Chrome’da sağ üstteki üç noktaya, sonra “Ana ekrana ekle” ya da “Uygulamayı yükle”ye dokun.
          </p>
          <p>
            <strong>iPhone ve iPad:</strong> Safari’de Paylaş düğmesine, sonra “Ana Ekrana Ekle”ye dokun.
          </p>
          <p className="small">Zil Çaldı zaten yüklüyse ana ekranındaki simgeden aç.</p>
        </section>
      )}
    </>
  );
}
