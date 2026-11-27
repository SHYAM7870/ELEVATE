import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Camera, CheckCircle2, ImagePlus, Sparkles, Trash2 } from 'lucide-react';
import {
  ProgressPhotoRecord,
  daysBetweenDateKeys,
  deleteProgressPhoto,
  isPhotoDue,
  listProgressPhotos,
  saveProgressPhoto,
} from '../utils/mediaVault';

interface ProgressPhotoVaultProps {
  dayNumber: number;
  todayKey: string;
  lastPhotoDate?: string | null;
  onPhotoSaved: (dateKey: string) => void;
}

interface PhotoWithUrl extends ProgressPhotoRecord {
  url: string;
}

export const ProgressPhotoVault: React.FC<ProgressPhotoVaultProps> = ({
  dayNumber,
  todayKey,
  lastPhotoDate,
  onPhotoSaved,
}) => {
  const [photos, setPhotos] = useState<ProgressPhotoRecord[]>([]);
  const [note, setNote] = useState<string>('');
  const [saving, setSaving] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    listProgressPhotos()
      .then(setPhotos)
      .catch(() => {});
  }, []);

  const photosWithUrls: PhotoWithUrl[] = useMemo(() => {
    return photos.map((p) => ({
      ...p,
      url: URL.createObjectURL(p.blob),
    }));
  }, [photos]);

  useEffect(() => {
    return () => {
      photosWithUrls.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, [photosWithUrls]);

  const effectiveLastDate = photos[0]?.dateKey ?? lastPhotoDate ?? null;
  const dueNow = isPhotoDue(effectiveLastDate, todayKey);
  const daysSince = effectiveLastDate ? daysBetweenDateKeys(effectiveLastDate, todayKey) : null;

  const firstPhoto = photosWithUrls.length >= 2 ? photosWithUrls[photosWithUrls.length - 1] : null;
  const latestPhoto = photosWithUrls.length >= 1 ? photosWithUrls[0] : null;

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setSaving(true);
    setErrorMsg('');
    try {
      const saved = await saveProgressPhoto(file, dayNumber, todayKey, note);
      setPhotos((prev) => [saved, ...prev]);
      setNote('');
      onPhotoSaved(todayKey);
    } catch {
      setErrorMsg('Failed to save photo. Try another image.');
    } finally {
      setSaving(false);
      e.target.value = '';
    }
  }

  async function handleDelete(id: string) {
    await deleteProgressPhoto(id);
    setPhotos((prev) => prev.filter((p) => p.id !== id));
  }

  return (
    <section className="card">
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        style={{ display: 'none' }}
        onChange={handleFileSelect}
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handleFileSelect}
      />

      <div className="photo-vault-header">
        <div>
          <span className={`pill ${dueNow ? 'amber' : 'emerald'}`} style={{ marginBottom: 8 }}>
            {dueNow ? (
              <>
                <Sparkles size={12} />{' '}
                {effectiveLastDate
                  ? `2-DAY CHECK-IN DUE (${daysSince}d SINCE LAST)`
                  : 'BASELINE DAY PHOTO NEEDED'}
              </>
            ) : (
              <>
                <CheckCircle2 size={12} /> NEXT PHOTO IN {Math.max(1, 2 - (daysSince ?? 0))} DAY
                {2 - (daysSince ?? 0) === 1 ? '' : 'S'}
              </>
            )}
          </span>
          <h3 style={{ margin: '0 0 4px', fontSize: 19 }}>
            2-Day Physique Progress Vault ({photos.length} Saved)
          </h3>
          <p style={{ margin: 0, fontSize: 14.5, color: 'var(--text-soft)', lineHeight: 1.5 }}>
            Snap one quick mirror check-in every 2 days (same morning lighting). Compressed &amp;
            stored 100% offline on your Vivo T3.
          </p>
        </div>
      </div>

      <div className="photo-upload-row">
        <input
          type="text"
          className="input-field"
          placeholder="Optional tag (e.g. Morning fasted • 63.0 kg)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
        <div className="photo-upload-btns">
          <button
            type="button"
            className="btn-primary"
            disabled={saving}
            onClick={() => cameraInputRef.current?.click()}
          >
            <Camera size={16} />
            <span>{saving ? 'Saving...' : 'Take Photo'}</span>
          </button>
          <button
            type="button"
            className="btn-secondary"
            disabled={saving}
            onClick={() => galleryInputRef.current?.click()}
          >
            <ImagePlus size={16} />
            <span>From Gallery</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div style={{ color: 'var(--rose)', fontSize: 13.5, marginTop: 8 }}>{errorMsg}</div>
      )}

      {firstPhoto && latestPhoto && (
        <div className="photo-compare-box">
          <div className="metric-label" style={{ marginBottom: 8 }}>
            TRANSFORMATION COMPARE — DAY {firstPhoto.dayNum} VS DAY {latestPhoto.dayNum}
          </div>
          <div className="photo-compare-grid">
            <div className="photo-card">
              <img src={firstPhoto.url} alt={`Day ${firstPhoto.dayNum}`} loading="lazy" />
              <div className="photo-meta">
                <strong>Day {firstPhoto.dayNum} (Start)</strong>
                <span>{firstPhoto.dateKey}</span>
                {firstPhoto.note && <span className="photo-note">{firstPhoto.note}</span>}
              </div>
            </div>
            <div className="photo-card latest">
              <img src={latestPhoto.url} alt={`Day ${latestPhoto.dayNum}`} loading="lazy" />
              <div className="photo-meta">
                <strong>Day {latestPhoto.dayNum} (Latest)</strong>
                <span>{latestPhoto.dateKey}</span>
                {latestPhoto.note && <span className="photo-note">{latestPhoto.note}</span>}
              </div>
            </div>
          </div>
        </div>
      )}

      {photosWithUrls.length > 0 && (
        <div className="photo-vault-grid">
          {photosWithUrls.map((p) => (
            <div key={p.id} className="photo-card">
              <img src={p.url} alt={`Day ${p.dayNum}`} loading="lazy" />
              <div className="photo-meta-row">
                <div className="photo-meta">
                  <strong>Day {p.dayNum}</strong>
                  <span>{p.dateKey}</span>
                  {p.note && <span className="photo-note">{p.note}</span>}
                </div>
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  style={{ minHeight: 34, padding: '4px 8px', color: 'var(--rose)' }}
                  onClick={() => handleDelete(p.id)}
                  aria-label={`Delete Day ${p.dayNum} photo`}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
