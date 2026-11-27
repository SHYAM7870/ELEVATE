import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, Timer, X, CheckCircle2, Plus } from 'lucide-react';
import { playSystemAlert, sendSystemNotification, unlockAudio } from '../utils/audioAlarm';

interface TimerBarProps {
  activeLabel: string;
  initialSeconds: number;
  timerKey: number;
  onCompleteQuest?: () => void;
  onClose: () => void;
}

export const TimerBar: React.FC<TimerBarProps> = ({
  activeLabel,
  initialSeconds,
  timerKey,
  onCompleteQuest,
  onClose,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [running, setRunning] = useState(true);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    setSecondsLeft(initialSeconds);
    setRunning(true);
    setFinished(false);
  }, [initialSeconds, timerKey]);

  useEffect(() => {
    if (!running || finished) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          setFinished(true);
          playSystemAlert('timer');
          sendSystemNotification('SYSTEM TIMER COMPLETE', `${activeLabel} finished. Log your mission!`);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, finished, activeLabel]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const pct = initialSeconds > 0 ? Math.round(((initialSeconds - secondsLeft) / initialSeconds) * 100) : 100;

  return (
    <div className="timer-dock">
      <div className="timer-dock-inner">
        <div className="timer-info">
          <div className="timer-badge">
            <Timer size={15} />
            <span>{finished ? 'TIME UP' : running ? 'ACTIVE TIMER' : 'PAUSED'}</span>
          </div>
          <div className="timer-title">{activeLabel}</div>
          <div className="timer-progress-track">
            <div className="timer-progress-fill" style={{ width: `${pct}%` }} />
          </div>
        </div>

        <div className="timer-clock">
          {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
        </div>

        <div className="timer-actions">
          <button
            className="btn-icon"
            title={running ? 'Pause' : 'Resume'}
            onClick={() => {
              unlockAudio();
              setRunning((r) => !r);
            }}
          >
            {running ? <Pause size={16} /> : <Play size={16} />}
          </button>
          <button
            className="btn-icon"
            title="Add 5 minutes"
            onClick={() => {
              setSecondsLeft((s) => s + 300);
              setFinished(false);
            }}
          >
            <Plus size={16} />
          </button>
          <button
            className="btn-icon"
            title="Reset"
            onClick={() => {
              setSecondsLeft(initialSeconds);
              setRunning(false);
              setFinished(false);
            }}
          >
            <RotateCcw size={16} />
          </button>
          {onCompleteQuest && (
            <button
              className="btn-primary btn-sm"
              onClick={() => {
                onCompleteQuest();
                onClose();
              }}
            >
              <CheckCircle2 size={15} />
              <span>Done</span>
            </button>
          )}
          <button className="btn-icon" title="Close timer" onClick={onClose}>
            <X size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};
