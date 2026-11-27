import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import { playSystemAlert, sendSystemNotification, stopAlarmSound, unlockAudio } from '../utils/audioAlarm';
import { acquireWakeLock, releaseWakeLock, triggerHaptic } from '../utils/deviceFeatures';
import { MusicPlayerController } from '../utils/useMusicPlayer';
import { MusicPlayerBar } from './MusicPlayerBar';

interface FocusOverlayProps {
  label: string;
  initialSeconds: number;
  steps?: string[];
  mentorTip?: string;
  musicPlayer?: MusicPlayerController;
  onComplete: () => void;
  onAbortWithPenalty: (reason: string) => void;
  onClose: () => void;
}

export const FocusOverlay: React.FC<FocusOverlayProps> = ({
  label,
  initialSeconds,
  steps = [],
  mentorTip,
  musicPlayer,
  onComplete,
  onAbortWithPenalty,
  onClose,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [totalSeconds, setTotalSeconds] = useState(initialSeconds);
  const [running, setRunning] = useState(true);
  const [strictLock, setStrictLock] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [wakeLocked, setWakeLocked] = useState(false);
  const [showAbortConfirm, setShowAbortConfirm] = useState(false);

  // Keep Vivo T3 / Laptop screen awake during Focus Lockdown
  useEffect(() => {
    let active = true;
    acquireWakeLock().then((ok) => {
      if (active) setWakeLocked(ok);
    });
    return () => {
      active = false;
      releaseWakeLock();
    };
  }, []);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          triggerHaptic([120, 60, 120, 60, 220]);
          playSystemAlert('timer');
          sendSystemNotification('FOCUS LOCK COMPLETE', `${label} conquered!`);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, label]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  async function toggleFullscreen() {
    triggerHaptic(15);
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore if browser blocks fullscreen
    }
  }

  function handleExitRequest() {
    stopAlarmSound();
    if (secondsLeft === 0 || !strictLock) {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
      onClose();
      return;
    }
    setShowAbortConfirm(true);
  }

  function confirmPenaltyAbort() {
    triggerHaptic([90, 40, 160]);
    playSystemAlert('warning');
    onAbortWithPenalty(`Abandoned "${label}" early (+20 Burpees Penalty)`);
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    onClose();
  }

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const radius = 92;
  const circumference = 2 * Math.PI * radius;
  const progress = totalSeconds > 0 ? (totalSeconds - secondsLeft) / totalSeconds : 1;
  const dashOffset = circumference * (1 - Math.min(1, Math.max(0, progress)));

  return (
    <div className="focus-overlay" role="dialog" aria-modal="true" aria-label="Focus Lockdown Mode">
      <div className="focus-modal">
        <div className="focus-topbar">
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            <span className="pill">
              {strictLock ? <ShieldCheck size={12} /> : <ShieldAlert size={12} />}
              {strictLock ? 'STRICT LOCKDOWN' : 'STANDARD FOCUS'}
            </span>
            {wakeLocked && (
              <span className="pill emerald">
                <Smartphone size={11} /> SCREEN AWAKE
              </span>
            )}
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button
              className="btn-secondary btn-sm"
              onClick={() => {
                triggerHaptic(12);
                setStrictLock((s) => !s);
              }}
              title="Strict mode assigns a penalty if you quit before the timer finishes"
            >
              {strictLock ? 'Lock: ON' : 'Lock: OFF'}
            </button>
            <button
              className="btn-icon"
              onClick={toggleFullscreen}
              title="Toggle browser fullscreen"
            >
              {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            </button>
            <button
              className="btn-icon"
              onClick={handleExitRequest}
              title="Exit focus mode"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <h2 className="focus-heading">{label}</h2>

        <div className="focus-ring-wrap">
          <svg className="focus-ring-svg" viewBox="0 0 220 220">
            <defs>
              <linearGradient id="focusRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="var(--cyan)" />
                <stop offset="100%" stopColor="var(--violet)" />
              </linearGradient>
            </defs>
            <circle cx="110" cy="110" r={radius} className="focus-ring-bg" />
            <circle
              cx="110"
              cy="110"
              r={radius}
              className="focus-ring-fg"
              stroke="url(#focusRingGrad)"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
            />
          </svg>
          <div className="focus-ring-center">
            <div className="focus-time">
              {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
            </div>
            <div className="focus-sublabel">
              {secondsLeft === 0 ? 'MISSION COMPLETE' : running ? 'LOCKED IN' : 'PAUSED'}
            </div>
          </div>
        </div>

        <div className="focus-controls">
          <button
            className="btn-secondary"
            onClick={() => {
              unlockAudio();
              triggerHaptic(15);
              setRunning((r) => !r);
            }}
          >
            {running ? <Pause size={16} /> : <Play size={16} />}
            <span>{running ? 'Pause' : 'Resume'}</span>
          </button>

          <button
            className="btn-secondary"
            onClick={() => {
              triggerHaptic(15);
              setSecondsLeft((s) => s + 300);
              setTotalSeconds((t) => t + 300);
            }}
          >
            <Plus size={16} />
            <span>+5 Min</span>
          </button>

          <button
            className="btn-primary"
            onClick={() => {
              stopAlarmSound();
              triggerHaptic([35, 30, 55]);
              if (document.fullscreenElement) {
                document.exitFullscreen().catch(() => {});
              }
              onComplete();
              onClose();
            }}
          >
            <CheckCircle2 size={16} />
            <span>Complete Mission</span>
          </button>
        </div>

        {steps.length > 0 && (
          <div className="focus-card-box">
            <div className="metric-label" style={{ marginBottom: 6 }}>
              Execution Steps
            </div>
            <ul className="step-list" style={{ marginTop: 0 }}>
              {steps.map((s, idx) => (
                <li key={idx}>{s}</li>
              ))}
            </ul>
          </div>
        )}

        {mentorTip && (
          <div className="mentor-note" style={{ marginTop: 10 }}>
            <strong>White Room Note:</strong> {mentorTip}
          </div>
        )}

        {musicPlayer && (
          <div style={{ marginTop: 12 }}>
            <MusicPlayerBar player={musicPlayer} variant="compact" />
          </div>
        )}

        <div className="focus-shield-strip">
          <strong>Device Shield Active:</strong> Screen auto-sleep is prevented while you
          focus. Pair with Vivo T3 <em>Focus Mode</em> or Windows <em>Win+N Do Not Disturb</em>.
        </div>

        {showAbortConfirm && (
          <div className="penalty-confirm">
            <div style={{ fontWeight: 800, color: 'var(--rose)', marginBottom: 4 }}>
              WARNING: Breaking Strict Focus Triggers a Penalty Quest
            </div>
            <p style={{ margin: '0 0 10px', fontSize: 13 }}>
              Ayanokoji never quits mid-task. Quitting early logs a{' '}
              <strong>+20 Burpees Penalty</strong> today. Keep pushing or confirm abort?
            </p>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                className="btn-primary btn-sm"
                onClick={() => setShowAbortConfirm(false)}
              >
                Keep Going
              </button>
              <button
                className="btn-secondary btn-sm"
                style={{ color: 'var(--rose)', borderColor: 'var(--rose)' }}
                onClick={confirmPenaltyAbort}
              >
                Accept Penalty &amp; Exit
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
