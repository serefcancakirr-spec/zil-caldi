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

export function SoloQr() {
  const address = `${siteAddress()}#/calis`;
  const qr = useQr(address);
  const [note, setNote] = useState('');
  return (
    <details className="card">
      <summary>Öğrencilere çalışma karekodu ver</summary>
      <p>Öğrenciler bu karekodla sen oyun açmadan, tek başına çalışır.</p>
      {qr && <img className="qr" src={qr} alt="Tek başına çalışma karekodu" />}
      <p className="address center">{address}</p>
      <div className="two">
        {qr && (
          <a className="btn light small-btn" href={qr} download="zil-caldi-karekod.png">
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
    </details>
  );
}
