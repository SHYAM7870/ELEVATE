import { useCallback, useEffect, useRef, useState } from 'react';
import {
  MusicTrackRecord,
  deleteMusicTrack,
  listMusicTracks,
  saveMusicTrack,
} from './mediaVault';

export type RepeatMode = 'all' | 'one';

export interface MusicPlayerController {
  tracks: MusicTrackRecord[];
  currentTrack: MusicTrackRecord | null;
  currentIndex: number;
  isPlaying: boolean;
  repeatMode: RepeatMode;
  currentTime: number;
  duration: number;
  loadingTracks: boolean;
  togglePlay: () => void;
  playTrackAt: (index: number) => void;
  nextTrack: () => void;
  prevTrack: () => void;
  seekTo: (seconds: number) => void;
  toggleRepeat: () => void;
  addTracks: (files: FileList | File[]) => Promise<number>;
  removeTrack: (id: string) => Promise<void>;
}

export function useMusicPlayer(): MusicPlayerController {
  const [tracks, setTracks] = useState<MusicTrackRecord[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('all');
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [loadingTracks, setLoadingTracks] = useState<boolean>(true);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const activeUrlRef = useRef<string | null>(null);
  const loadedTrackIdRef = useRef<string | null>(null);
  const repeatModeRef = useRef<RepeatMode>(repeatMode);
  const tracksRef = useRef<MusicTrackRecord[]>(tracks);
  const indexRef = useRef<number>(currentIndex);

  repeatModeRef.current = repeatMode;
  tracksRef.current = tracks;
  indexRef.current = currentIndex;

  useEffect(() => {
    let mounted = true;
    listMusicTracks()
      .then((items) => {
        if (mounted) setTracks(items);
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoadingTracks(false);
      });

    const audio = new Audio();
    audio.preload = 'metadata';
    audioRef.current = audio;

    const onTimeUpdate = () => setCurrentTime(audio.currentTime || 0);
    const onLoadedMetadata = () => setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => {
      const list = tracksRef.current;
      if (list.length === 0) return;
      if (repeatModeRef.current === 'one') {
        audio.currentTime = 0;
        audio.play().catch(() => {});
        return;
      }
      const nextIdx = (indexRef.current + 1) % list.length;
      setCurrentIndex(nextIdx);
      window.setTimeout(() => {
        audioRef.current?.play().catch(() => {});
      }, 40);
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('ended', onEnded);

    return () => {
      mounted = false;
      audio.pause();
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('ended', onEnded);
      if (activeUrlRef.current) {
        URL.revokeObjectURL(activeUrlRef.current);
        activeUrlRef.current = null;
      }
    };
  }, []);

  const currentTrack = tracks.length > 0 ? tracks[Math.min(currentIndex, tracks.length - 1)] : null;

  // Bind blob URL when currentTrack changes
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!currentTrack) {
      audio.pause();
      audio.removeAttribute('src');
      loadedTrackIdRef.current = null;
      setCurrentTime(0);
      setDuration(0);
      if (activeUrlRef.current) {
        URL.revokeObjectURL(activeUrlRef.current);
        activeUrlRef.current = null;
      }
      return;
    }

    if (loadedTrackIdRef.current === currentTrack.id) return;

    const wasPlaying = !audio.paused;
    if (activeUrlRef.current) {
      URL.revokeObjectURL(activeUrlRef.current);
      activeUrlRef.current = null;
    }

    const url = URL.createObjectURL(currentTrack.blob);
    activeUrlRef.current = url;
    loadedTrackIdRef.current = currentTrack.id;
    audio.src = url;
    audio.load();
    setCurrentTime(0);
    setDuration(0);
    if (wasPlaying) {
      audio.play().catch(() => {});
    }
  }, [currentTrack]);

  const nextTrack = useCallback(() => {
    if (tracksRef.current.length === 0) return;
    const nextIdx = (indexRef.current + 1) % tracksRef.current.length;
    setCurrentIndex(nextIdx);
    window.setTimeout(() => {
      audioRef.current?.play().catch(() => {});
    }, 50);
  }, []);

  const prevTrack = useCallback(() => {
    if (tracksRef.current.length === 0) return;
    const audio = audioRef.current;
    if (audio && audio.currentTime > 4) {
      audio.currentTime = 0;
      return;
    }
    const prevIdx =
      (indexRef.current - 1 + tracksRef.current.length) % tracksRef.current.length;
    setCurrentIndex(prevIdx);
    window.setTimeout(() => {
      audioRef.current?.play().catch(() => {});
    }, 50);
  }, []);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;
    if (audio.paused) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, [currentTrack]);

  const playTrackAt = useCallback((index: number) => {
    if (index < 0 || index >= tracksRef.current.length) return;
    const sameTrack = index === indexRef.current;
    setCurrentIndex(index);
    window.setTimeout(() => {
      const audio = audioRef.current;
      if (!audio) return;
      if (sameTrack && !audio.paused) {
        audio.pause();
      } else {
        audio.play().catch(() => {});
      }
    }, 50);
  }, []);

  const seekTo = useCallback((seconds: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(seconds)) return;
    audio.currentTime = Math.max(0, seconds);
    setCurrentTime(audio.currentTime);
  }, []);

  const toggleRepeat = useCallback(() => {
    setRepeatMode((m) => (m === 'all' ? 'one' : 'all'));
  }, []);

  // Lock-screen & notification-shade Media Session integration for Android / Chrome
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;

    if (!currentTrack) {
      navigator.mediaSession.metadata = null;
      return;
    }

    try {
      if (typeof MediaMetadata !== 'undefined') {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: currentTrack.name,
          artist: 'Shadow Monarch System',
          album: '60-Day Focus & Workout Audio',
          artwork: [
            { src: './icons/icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: './icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          ],
        });
      }
      navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
      navigator.mediaSession.setActionHandler('play', () => {
        audioRef.current?.play().catch(() => {});
      });
      navigator.mediaSession.setActionHandler('pause', () => {
        audioRef.current?.pause();
      });
      navigator.mediaSession.setActionHandler('previoustrack', () => prevTrack());
      navigator.mediaSession.setActionHandler('nexttrack', () => nextTrack());
      navigator.mediaSession.setActionHandler('seekto', (details) => {
        if (typeof details.seekTime === 'number') {
          seekTo(details.seekTime);
        }
      });
    } catch {
      // Ignore MediaSession unsupported action handler errors on older browsers
    }
  }, [currentTrack, isPlaying, nextTrack, prevTrack, seekTo]);

  const addTracks = useCallback(async (files: FileList | File[]) => {
    const fileArr = Array.from(files).filter((f) => f.type.startsWith('audio/') || /\.(mp3|m4a|wav|ogg|aac|flac)$/i.test(f.name));
    if (fileArr.length === 0) return 0;

    const added: MusicTrackRecord[] = [];
    for (const file of fileArr) {
      const saved = await saveMusicTrack(file);
      added.push(saved);
    }

    setTracks((prev) => {
      const next = [...prev, ...added];
      if (prev.length === 0 && next.length > 0) {
        setCurrentIndex(0);
      }
      return next;
    });
    return added.length;
  }, []);

  const removeTrack = useCallback(async (id: string) => {
    await deleteMusicTrack(id);
    setTracks((prev) => {
      const removedIdx = prev.findIndex((t) => t.id === id);
      const next = prev.filter((t) => t.id !== id);
      setCurrentIndex((idx) => {
        if (next.length === 0) return 0;
        if (removedIdx < idx) return idx - 1;
        if (idx >= next.length) return next.length - 1;
        return idx;
      });
      return next;
    });
  }, []);

  return {
    tracks,
    currentTrack,
    currentIndex,
    isPlaying,
    repeatMode,
    currentTime,
    duration,
    loadingTracks,
    togglePlay,
    playTrackAt,
    nextTrack,
    prevTrack,
    seekTo,
    toggleRepeat,
    addTracks,
    removeTrack,
  };
}
