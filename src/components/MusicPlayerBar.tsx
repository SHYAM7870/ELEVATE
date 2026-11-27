import React, { useRef, useState } from 'react';
import {
  Music,
  Pause,
  Play,
  Plus,
  Repeat,
  Repeat1,
  SkipBack,
  SkipForward,
  Trash2,
} from 'lucide-react';
import { MusicPlayerController } from '../utils/useMusicPlayer';

interface MusicPlayerBarProps {
  player: MusicPlayerController;
  variant?: 'full' | 'compact';
  onStatusMessage?: (msg: string) => void;
}

function formatClock(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00';
  const total = Math.floor(sec);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const MusicPlayerBar: React.FC<MusicPlayerBarProps> = ({
  player,
  variant = 'full',
  onStatusMessage,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [showPlaylist, setShowPlaylist] = useState<boolean>(variant === 'full');

  async function handleFilePick(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    try {
      const count = await player.addTracks(files);
      if (count > 0) {
        onStatusMessage?.(`Added ${count} focus track${count > 1 ? 's' : ''} to offline vault.`);
      } else {
        onStatusMessage?.('Please select audio files (.mp3, .m4a, .wav, .ogg).');
      }
    } catch {
      onStatusMessage?.('Could not save audio file to device vault.');
    }
    e.target.value = '';
  }

  return (
    <div className={variant === 'compact' ? 'music-player-compact' : 'music-player-card'}>
      <input
        ref={inputRef}
        type="file"
        accept="audio/*,.mp3,.m4a,.wav,.ogg"
        multiple
        style={{ display: 'none' }}
        onChange={handleFilePick}
      />

      <div className="music-header-row">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flex: '1 1 auto' }}>
          <div className={`music-disc ${player.isPlaying ? 'spinning' : ''}`}>
            <Music size={16} color="var(--cyan)" />
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div className="metric-label" style={{ marginBottom: 2 }}>
              {player.isPlaying ? 'NOW PLAYING IN SYSTEM' : 'SYSTEM FOCUS & WORKOUT AUDIO'}
            </div>
            <div className="music-track-title">
              {player.currentTrack
                ? player.currentTrack.name
                : 'No songs added yet — tap Add Music'}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 6, flexShrink: 0, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={() => inputRef.current?.click()}
          >
            <Plus size={14} /> Add Music
          </button>
          {variant === 'compact' && player.tracks.length > 0 && (
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={() => setShowPlaylist((s) => !s)}
            >
              {showPlaylist ? 'Hide List' : `Tracks (${player.tracks.length})`}
            </button>
          )}
        </div>
      </div>

      {player.currentTrack && (
        <>
          <div className="music-seek-row">
            <span className="music-time">{formatClock(player.currentTime)}</span>
            <input
              type="range"
              min={0}
              max={player.duration > 0 ? player.duration : 100}
              step={1}
              value={Math.min(player.currentTime, player.duration || 100)}
              onChange={(e) => player.seekTo(Number(e.target.value))}
              className="system-range"
              aria-label="Seek audio position"
            />
            <span className="music-time">{formatClock(player.duration)}</span>
          </div>

          <div className="music-controls-row">
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={player.prevTrack}
              aria-label="Previous track"
            >
              <SkipBack size={15} />
            </button>

            <button
              type="button"
              className="btn-primary music-play-btn"
              onClick={player.togglePlay}
            >
              {player.isPlaying ? <Pause size={16} /> : <Play size={16} />}
              <span>{player.isPlaying ? 'Pause' : 'Play'}</span>
            </button>

            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={player.nextTrack}
              aria-label="Next track"
            >
              <SkipForward size={15} />
            </button>

            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={player.toggleRepeat}
              title={player.repeatMode === 'one' ? 'Loop One Track' : 'Loop All Tracks'}
            >
              {player.repeatMode === 'one' ? <Repeat1 size={15} /> : <Repeat size={15} />}
              <span>{player.repeatMode === 'one' ? 'Loop 1' : 'Loop All'}</span>
            </button>
          </div>
        </>
      )}

      {showPlaylist && player.tracks.length > 0 && (
        <div className="music-playlist">
          {player.tracks.map((track, idx) => {
            const active = player.currentTrack?.id === track.id;
            return (
              <div key={track.id} className={`music-track-row ${active ? 'active' : ''}`}>
                <button
                  type="button"
                  className="music-track-select"
                  onClick={() => player.playTrackAt(idx)}
                >
                  {active && player.isPlaying ? (
                    <Pause size={14} color="var(--cyan)" />
                  ) : (
                    <Play size={14} color={active ? 'var(--cyan)' : 'var(--muted)'} />
                  )}
                  <span className="music-track-row-name">{track.name}</span>
                </button>
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  style={{ minHeight: 34, padding: '4px 8px', color: 'var(--rose)' }}
                  onClick={() => player.removeTrack(track.id)}
                  aria-label={`Delete ${track.name}`}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {variant === 'full' && (
        <div className="music-bg-tip">
          Plays seamlessly across Focus Lockdown, Workouts &amp; other apps. For screen-off
          background play on Vivo T3, set{' '}
          <strong>Settings → Battery → THE SYSTEM → Unrestricted</strong>.
        </div>
      )}
    </div>
  );
};
