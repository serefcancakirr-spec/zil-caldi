// Choosing the part of a photo that is used. Everything happens on this device: only the small finished picture is saved,
// drawn anew, so the place and time inside the camera's file are gone.
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { PHOTO_MAX } from './own-model.ts';
import { Brand } from './shared.tsx';

type Crop = { left: number; top: number; right: number; bottom: number };
const START: Crop = { left: 0.06, top: 0.06, right: 0.94, bottom: 0.94 };
const LEAST = 0.12;
const CORNERS = [['left', 'top', 'Sol üst'], ['right', 'top', 'Sağ üst'], ['left', 'bottom', 'Sol alt'], ['right', 'bottom', 'Sağ alt']] as const;

const canvasOf = (width: number, height: number) => {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const pen = canvas.getContext('2d')!;
  pen.fillStyle = '#fff'; // behind see-through pictures
  pen.fillRect(0, 0, canvas.width, canvas.height);
  return { canvas, pen };
};
const read = async (file: File): Promise<HTMLCanvasElement> => {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, 2200 / Math.max(image.naturalWidth, image.naturalHeight));
    const { canvas, pen } = canvasOf(image.naturalWidth * scale, image.naturalHeight * scale);
    pen.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
};
const turned = (from: HTMLCanvasElement): HTMLCanvasElement => {
  const { canvas, pen } = canvasOf(from.height, from.width);
  pen.translate(canvas.width, 0);
  pen.rotate(Math.PI / 2);
  pen.drawImage(from, 0, 0);
  return canvas;
};
/** The chosen part as a small JPEG text, a little darker so that white paper does not dazzle on the board. */
const finished = (from: HTMLCanvasElement, crop: Crop): string => {
  const x = crop.left * from.width, y = crop.top * from.height, w = (crop.right - crop.left) * from.width, h = (crop.bottom - crop.top) * from.height;
  let out = '';
  for (const side of [1000, 800, 600, 400]) {
    const scale = Math.min(1, side / Math.max(w, h));
    const { canvas, pen } = canvasOf(w * scale, h * scale);
    pen.drawImage(from, x, y, w, h, 0, 0, canvas.width, canvas.height);
    pen.globalCompositeOperation = 'multiply';
    pen.fillStyle = '#e9e4d6';
    pen.fillRect(0, 0, canvas.width, canvas.height);
    for (const quality of [0.8, 0.65, 0.5]) {
      out = canvas.toDataURL('image/jpeg', quality);
      if (out.length <= PHOTO_MAX) return out;
    }
  }
  return out;
};

/** A button that opens the camera or the gallery. */
export const Choose = ({ text, camera, pick, small }: { text: string; camera?: boolean; pick: (file: File) => void; small?: boolean }) => (
  <label className={`btn light choose ${small ? 'small-btn' : ''}`}>
    {text}
    <input
      type="file"
      accept="image/*"
      {...(camera ? { capture: 'environment' as const } : {})}
      onChange={(e) => {
        const file = e.target.files?.[0];
        e.target.value = ''; // the same photo can be chosen again
        if (file) pick(file);
      }}
    />
  </label>
);

export function CropPhoto({ file, title, pick, use, back }: { file: File; title: string; pick: (file: File) => void; use: (data: string) => void; back: () => void }) {
  const [photo, setPhoto] = useState<HTMLCanvasElement | null | undefined>(undefined);
  const [crop, setCrop] = useState(START);
  const area = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; from: Crop } | null>(null);
  useEffect(() => {
    let gone = false;
    setPhoto(undefined);
    setCrop(START);
    read(file).then((got) => !gone && setPhoto(got), () => !gone && setPhoto(null));
    return () => {
      gone = true;
    };
  }, [file]);

  const show = (canvas: HTMLCanvasElement | null) => {
    if (!canvas || !photo) return;
    canvas.width = photo.width;
    canvas.height = photo.height;
    canvas.getContext('2d')!.drawImage(photo, 0, 0);
  };
  const between = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));
  const moveCorner = (from: Crop, side: 'left' | 'right', edge: 'top' | 'bottom', dx: number, dy: number) =>
    setCrop({
      ...from,
      [side]: side === 'left' ? between(from.left + dx, 0, from.right - LEAST) : between(from.right + dx, from.left + LEAST, 1),
      [edge]: edge === 'top' ? between(from.top + dy, 0, from.bottom - LEAST) : between(from.bottom + dy, from.top + LEAST, 1),
    });
  const moveAll = (from: Crop, dx: number, dy: number) => {
    const x = between(dx, -from.left, 1 - from.right), y = between(dy, -from.top, 1 - from.bottom);
    setCrop({ left: from.left + x, right: from.right + x, top: from.top + y, bottom: from.bottom + y });
  };
  /** The same three steps for a corner and for the whole frame. */
  const dragging = (move: (from: Crop, dx: number, dy: number) => void) => ({
    onPointerDown: (e: PointerEvent) => {
      e.stopPropagation();
      e.currentTarget.setPointerCapture(e.pointerId);
      drag.current = { x: e.clientX, y: e.clientY, from: crop };
    },
    onPointerMove: (e: PointerEvent) => {
      const box = area.current?.getBoundingClientRect();
      if (drag.current && box) move(drag.current.from, (e.clientX - drag.current.x) / box.width, (e.clientY - drag.current.y) / box.height);
    },
    onPointerUp: () => (drag.current = null),
    onPointerCancel: () => (drag.current = null),
  });
  const keys = (side: 'left' | 'right', edge: 'top' | 'bottom') => (e: KeyboardEvent) => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!step) return;
    e.preventDefault();
    moveCorner(crop, side, edge, step[0] * 0.02, step[1] * 0.02);
  };
  const percent = (n: number) => `${n * 100}%`;
  return (
    <main className="page">
      <Brand back={back} right={title} />
      <h1>Resmi kırp</h1>
      {photo === undefined && <p role="status">Resim açılıyor…</p>}
      {photo === null && (
        <p className="error" role="alert">
          Bu resim açılamadı. Başka bir resim seç.
        </p>
      )}
      {photo && (
        <>
          <p>Sarı köşeleri sürükle. Yalnızca çerçevenin içi kullanılır.</p>
          <div className="crop" ref={area} style={{ aspectRatio: `${photo.width} / ${photo.height}`, width: `min(100%, ${(58 * photo.width) / photo.height}vh)` }}>
            <div className="crop-in">
              <canvas ref={show} />
              <div className="crop-frame" style={{ left: percent(crop.left), top: percent(crop.top), width: percent(crop.right - crop.left), height: percent(crop.bottom - crop.top) }} {...dragging(moveAll)} />
            </div>
            {CORNERS.map(([side, edge, name]) => (
              <button key={name} className="crop-corner" aria-label={`${name} köşe`} style={{ left: percent(crop[side]), top: percent(crop[edge]) }} onKeyDown={keys(side, edge)} {...dragging((from, dx, dy) => moveCorner(from, side, edge, dx, dy))} />
            ))}
          </div>
        </>
      )}
      <div className="two own-buttons">
        {photo && (
          <button
            className="btn light"
            onClick={() => {
              setPhoto(turned(photo));
              setCrop(START);
            }}
          >
            Döndür
          </button>
        )}
        <Choose text="Başka resim" pick={pick} />
      </div>
      <div className="look-first">
        <p className="strong">Kullanmadan önce bak</p>
        <p className="small">Resimde öğrenci yüzü, adı ya da okul numarası olmasın. Kitap ve test sayfalarının telifi yayınevinindir; kendi çizimini ya da kendi çektiğin fotoğrafı kullan.</p>
      </div>
      {photo && (
        <button className="btn huge" onClick={() => use(finished(photo, crop))}>
          Bu resmi kullan
        </button>
      )}
    </main>
  );
}
