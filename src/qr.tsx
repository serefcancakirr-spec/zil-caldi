// QR codes: for joining a game and for practising alone. Made on the device, nothing is sent anywhere.
import QRCode from 'qrcode';
import { useEffect, useState } from 'react';

export const siteAddress = () => location.href.split('#')[0].replace(/index\.html$/, '');

export function useQr(address: string, width = 720): string {
  const [qr, setQr] = useState('');
  useEffect(() => {
    let gone = false;
    QRCode.toDataURL(address, { margin: 2, width, color: { dark: '#1A1A1A', light: '#ffffff' } }).then((made) => !gone && setQr(made), () => undefined);
    return () => {
      gone = true;
    };
  }, [address, width]);
  return qr;
}

export function JoinQr({ code }: { code: string }) {
  const qr = useQr(`${siteAddress()}#/oyna/${code}`);
  return (
    <details>
      <summary>Karekodu burada göster</summary>
      {qr && <img className="qr" src={qr} alt="Oyuna katılma karekodu" />}
    </details>
  );
}

/** The QR code of one page of the app, to download or to copy as an address. */
export function AddressQr({ page, alt, file }: { page: string; alt: string; file: string }) {
  const address = `${siteAddress()}#/${page}`;
  const qr = useQr(address);
  const [note, setNote] = useState('');
  return (
    <>
      {qr && <img className="qr" src={qr} alt={alt} />}
      <p className="address">{address}</p>
      <div className="two">
        {qr && (
          <a className="btn light small-btn" href={qr} download={file}>
            Karekodu indir
          </a>
        )}
        <button className="btn light small-btn" onClick={() => void Promise.resolve(navigator.clipboard?.writeText(address) ?? Promise.reject()).then(() => setNote('Adres kopyalandı.'), () => setNote('Kopyalanamadı. Adrese basılı tutup kopyala.'))}>
          Adresi kopyala
        </button>
      </div>
      <p className="small" role="status">
        {note}
      </p>
    </>
  );
}

export const SoloQr = () => (
  <details className="card">
    <summary>Öğrencilere çalışma karekodu ver</summary>
    <p>Öğrenciler bu karekodla sen oyun açmadan, tek başına çalışır.</p>
    <AddressQr page="calis" alt="Tek başına çalışma karekodu" file="zil-caldi-karekod.png" />
  </details>
);
