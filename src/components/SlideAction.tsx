import React, { useRef, useState } from 'react';
import { ChevronRight, CheckCircle2 } from 'lucide-react';
import { triggerHaptic } from '../utils/deviceFeatures';

interface SlideActionProps {
  label: string;
  completedLabel?: string;
  isCompleted?: boolean;
  tone?: 'cyan' | 'emerald';
  icon?: React.ReactNode;
  onConfirm: () => void;
}

export const SlideAction: React.FC<SlideActionProps> = ({
  label,
  completedLabel = 'Completed',
  isCompleted = false,
  tone = 'cyan',
  icon,
  onConfirm,
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [dragPct, setDragPct] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startXRef = useRef(0);
  const maxTravelRef = useRef(200);

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (isCompleted) return;
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    maxTravelRef.current = Math.max(80, rect.width - 52);
    startXRef.current = e.clientX;
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    triggerHaptic(10);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragging || isCompleted) return;
    const delta = Math.max(0, e.clientX - startXRef.current);
    const pct = Math.min(100, Math.round((delta / maxTravelRef.current) * 100));
    setDragPct(pct);
  }

  function handlePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragging) return;
    setDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
    if (dragPct >= 85) {
      triggerHaptic([25, 20, 45]);
      setDragPct(0);
      onConfirm();
    } else {
      setDragPct(0);
    }
  }

  if (isCompleted) {
    return (
      <button
        type="button"
        className={`slide-track is-complete tone-${tone}`}
        onClick={() => {
          triggerHaptic(12);
          onConfirm();
        }}
        title="Tap to toggle"
      >
        <CheckCircle2 size={16} />
        <span>{completedLabel} (Tap to undo)</span>
      </button>
    );
  }

  const thumbLeft = `calc(${(dragPct / 100) * 100}% - ${(dragPct / 100) * 48}px)`;

  return (
    <div
      ref={trackRef}
      className={`slide-track tone-${tone} ${dragging ? 'is-dragging' : ''}`}
      role="slider"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={dragPct}
    >
      <div className="slide-fill" style={{ width: `${dragPct}%` }} />
      <div className="slide-label">
        <span>{dragPct > 60 ? 'Release to Activate' : label}</span>
        <ChevronRight size={15} className="slide-chevrons" />
      </div>
      <div
        className="slide-thumb"
        style={{
          left: thumbLeft,
          transition: dragging ? 'none' : 'left 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        {icon || <ChevronRight size={18} />}
      </div>
    </div>
  );
};
