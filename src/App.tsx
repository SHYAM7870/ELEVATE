import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  BellOff,
  Calendar,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Clock,
  Code2,
  Download,
  Droplets,
  Dumbbell,
  Edit3,
  Flame,
  GraduationCap,
  Layers,
  List,
  Lock,
  Moon,
  Music,
  Pause,
  Play,
  RotateCcw,
  Share2,
  Shield,
  ShieldAlert,
  Smartphone,
  Sparkles,
  Sun,
  Upload,
  Volume2,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import {
  NUTRITION_GUIDE,
  PLAYER_PROFILE,
  SIXTY_DAY_BRIEFINGS,
  VALORANT_PHASES,
  WEEKLY_DAILY_WORKOUTS,
  WORKOUT_WEEKS,
  getRankForProgress,
} from './data/program';
import {
  formatTime12h,
  getQuestsForMode,
  isTimeInBlock,
  timeToMinutes,
} from './data/schedule';
import { DailyReflection, QuestCategory, QuestItem, SystemState } from './types';
import {
  clearCustomAlarmFile,
  getCustomAlarmInfo,
  playSystemAlert,
  requestNotificationPermission,
  saveCustomAlarmFile,
  sendSystemNotification,
  stopAlarmSound,
  unlockAudio,
} from './utils/audioAlarm';
import {
  computeProgress,
  dateKeyForProgramDay,
  getDateKey,
  getDayNumber,
  getDefaultState,
  getWeeklySummaries,
  loadSystemState,
  saveSystemState,
} from './utils/storage';
import { buildAdaptiveSummary } from './utils/adaptive';
import {
  BeforeInstallPromptEvent,
  shareSystemCard,
  triggerHaptic,
} from './utils/deviceFeatures';
import {
  CURRENT_APP_VERSION,
  applyLiveUpdateNow,
  checkForLiveUpdate,
} from './utils/updater';
import {
  isNativeAndroid,
  requestNativeAlarmPermissions,
  syncNativeTaskAlarms,
  triggerNativeTestAlarm,
} from './utils/nativeAlarms';
import { TimerBar } from './components/TimerBar';
import { FocusOverlay } from './components/FocusOverlay';
import { StatusRadar } from './components/StatusRadar';
import { SlideAction } from './components/SlideAction';
import { MusicPlayerBar } from './components/MusicPlayerBar';
import { ProgressPhotoVault } from './components/ProgressPhotoVault';
import { useMusicPlayer } from './utils/useMusicPlayer';
import { isPhotoDue } from './utils/mediaVault';

type TabKey = 'quests' | 'workout' | 'mentor' | 'sync';
type QuestFilter = 'all' | 'fitness' | 'coding' | 'mindset' | 'college';

interface ActiveTimerState {
  label: string;
  seconds: number;
  questId?: string;
  key: number;
}

interface FocusSessionState {
  label: string;
  seconds: number;
  questId?: string;
  steps?: string[];
  mentorTip?: string;
}

const FILTER_MAP: Record<QuestFilter, QuestCategory[] | null> = {
  all: null,
  fitness: ['fitness'],
  coding: ['coding'],
  mindset: ['wake', 'mindset', 'reward', 'sleep'],
  college: ['college_prep', 'commute', 'college', 'nutrition'],
};

const CATEGORY_LABELS: Record<QuestCategory, string> = {
  wake: 'Wake',
  fitness: 'Fitness',
  coding: 'Coding',
  mindset: 'Mindset',
  college_prep: 'Prep',
  commute: 'Commute',
  college: 'College',
  nutrition: 'Nutrition',
  reward: 'Reward',
  sleep: 'Sleep',
};

export function App() {
  const [state, setState] = useState<SystemState>(() => loadSystemState());
  const [tab, setTab] = useState<TabKey>('quests');
  const [questFilter, setQuestFilter] = useState<QuestFilter>('all');
  const [now, setNow] = useState<Date>(() => new Date());
  const [activeTimer, setActiveTimer] = useState<ActiveTimerState | null>(null);
  const [focusSession, setFocusSession] = useState<FocusSessionState | null>(null);
  const [ringingQuest, setRingingQuest] = useState<QuestItem | null>(null);
  const [editingQuestId, setEditingQuestId] = useState<string | null>(null);
  const [editStart, setEditStart] = useState('');
  const [editEnd, setEditEnd] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [selectedWeek, setSelectedWeek] = useState<number>(() => {
    const day = getDayNumber(loadSystemState().startDate);
    return Math.min(8, Math.ceil(day / 7));
  });
  const [selectedWeekday, setSelectedWeekday] = useState<number>(() => new Date().getDay());
  const [selectedBriefDay, setSelectedBriefDay] = useState<number>(() =>
    getDayNumber(loadSystemState().startDate)
  );
  const [notifStatus, setNotifStatus] = useState<string>(() =>
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );
  const [syncMessage, setSyncMessage] = useState<string>('');
  const [customAlarmName, setCustomAlarmName] = useState<string | null>(null);
  const [alarmVolume, setAlarmVolume] = useState<number>(0.85);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [customSprintMins, setCustomSprintMins] = useState<number>(25);
  const [workoutViewMode, setWorkoutViewMode] = useState<'deck' | 'list'>(() =>
    typeof window !== 'undefined' && window.innerWidth <= 768 ? 'deck' : 'list'
  );
  const [deckIndex, setDeckIndex] = useState<number>(0);
  const [showStickyTicker, setShowStickyTicker] = useState<boolean>(false);
  const [tickerDismissed, setTickerDismissed] = useState<boolean>(false);
  const [updateAvailable, setUpdateAvailable] = useState<string | null>(null);
  const [updateModalDismissed, setUpdateModalDismissed] = useState<boolean>(false);
  const [checkingUpdate, setCheckingUpdate] = useState<boolean>(false);
  const [expandedTips, setExpandedTips] = useState<Record<string, boolean>>({});
  const [nativeAlarmCount, setNativeAlarmCount] = useState<number>(0);
  const [nativeAlarmPermitted, setNativeAlarmPermitted] = useState<boolean>(false);
  const [showQuickPlayer, setShowQuickPlayer] = useState<boolean>(false);
  const musicPlayer = useMusicPlayer();
  const [mentorSubTab, setMentorSubTab] = useState<'main' | 'valorant'>('main');
  const [selectedValoPhase, setSelectedValoPhase] = useState<1 | 2 | 3>(() => {
    const day = getDayNumber(loadSystemState().startDate);
    if (day <= 20) return 1;
    if (day <= 40) return 2;
    return 3;
  });
  const headerRef = useRef<HTMLElement | null>(null);
  const workoutDeckRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    getCustomAlarmInfo().then((info) => {
      if (info) {
        setCustomAlarmName(info.name);
        setAlarmVolume(info.volume);
      }
    });
  }, []);

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    const runUpdateCheck = () => {
      checkForLiveUpdate().then((res) => {
        if (res.hasUpdate && res.latestVersion) {
          setUpdateAvailable((prev) => {
            if (prev !== res.latestVersion) {
              setUpdateModalDismissed(false);
              sendSystemNotification(
                'SYSTEM UPDATE AVAILABLE',
                `Version ${res.latestVersion} is ready. Tap to update!`
              );
            }
            return res.latestVersion;
          });
        }
      });
    };

    const onOnline = () => {
      setIsOnline(true);
      runUpdateCheck();
    };
    const onOffline = () => setIsOnline(false);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        runUpdateCheck();
      }
    };

    runUpdateCheck();

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  useEffect(() => {
    saveSystemState(state);
  }, [state]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', state.theme === 'dark' ? '#050811' : '#f3f6fb');
    }
  }, [state.theme]);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const el = headerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        setShowStickyTicker(!entry.isIntersecting);
        if (entry.isIntersecting) setTickerDismissed(false);
      },
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  function showToast(msg: string) {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2400);
  }

  const todayKey = getDateKey(now);
  const dayNum = getDayNumber(state.startDate, now);
  const adaptive = useMemo(() => buildAdaptiveSummary(state, now), [state, now]);
  const quests = useMemo(
    () => getQuestsForMode(state.mode, state.customTimes, adaptive, now),
    [state.mode, state.customTimes, adaptive, now]
  );

  const filteredQuests = useMemo(() => {
    const cats = FILTER_MAP[questFilter];
    if (!cats) return quests;
    return quests.filter((q) => cats.includes(q.category));
  }, [quests, questFilter]);

  const progress = useMemo(() => computeProgress(state), [state]);
  const weeklySummaries = useMemo(() => getWeeklySummaries(state), [state]);
  const rankInfo = useMemo(
    () => getRankForProgress(progress.completedDays, progress.totalXp),
    [progress.completedDays, progress.totalXp]
  );

  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const wakingDayPct = useMemo(() => {
    const start = 6 * 60;
    const end = 23 * 60;
    if (nowMinutes <= start) return 0;
    if (nowMinutes >= end) return 100;
    return Math.round(((nowMinutes - start) / (end - start)) * 100);
  }, [nowMinutes]);

  // Desktop keyboard shortcuts: 1-4 tabs, F Focus Lockdown, T Theme toggle
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || e.ctrlKey || e.metaKey || e.altKey) {
        return;
      }
      if (e.key === '1') setTab('quests');
      else if (e.key === '2') setTab('workout');
      else if (e.key === '3') setTab('mentor');
      else if (e.key === '4') setTab('sync');
      else if (e.key.toLowerCase() === 't') {
        setState((prev) => ({
          ...prev,
          theme: prev.theme === 'dark' ? 'light' : 'dark',
        }));
      } else if (e.key.toLowerCase() === 'f') {
        const active =
          quests.find((q) => isTimeInBlock(nowMinutes, q.startTime, q.endTime)) ||
          quests[0];
        if (active) startFocusLock(active);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [quests, nowMinutes]);

  const currentQuest = useMemo(() => {
    return (
      quests.find((q) => isTimeInBlock(nowMinutes, q.startTime, q.endTime)) ||
      quests[0]
    );
  }, [quests, nowMinutes]);

  const nextQuest = useMemo(() => {
    const upcoming = quests
      .map((q) => ({ q, startMin: timeToMinutes(q.startTime) }))
      .filter((item) => item.startMin > nowMinutes)
      .sort((a, b) => a.startMin - b.startMin);
    return upcoming[0]?.q || quests[0];
  }, [quests, nowMinutes]);

  const currentMinsLeft = useMemo(() => {
    const endMin = timeToMinutes(currentQuest.endTime);
    const startMin = timeToMinutes(currentQuest.startTime);
    if (endMin > startMin) return Math.max(0, endMin - nowMinutes);
    return nowMinutes >= startMin ? 24 * 60 - nowMinutes + endMin : endMin - nowMinutes;
  }, [currentQuest, nowMinutes]);

  useEffect(() => {
    if (!state.alarmsEnabled) return;
    const currentHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    const alreadyFired = state.firedAlarmsByDate[todayKey] || [];

    const dueQuest = quests.find(
      (q) =>
        q.alarmEnabled &&
        !state.disabledAlarms.includes(q.id) &&
        q.startTime === currentHHMM &&
        !alreadyFired.includes(q.id)
    );

    if (dueQuest) {
      setRingingQuest(dueQuest);
      playSystemAlert('quest');
      sendSystemNotification(
        `SYSTEM QUEST: ${dueQuest.title}`,
        `${formatTime12h(dueQuest.startTime)} — ${dueQuest.subtitle}`
      );
      setState((prev) => ({
        ...prev,
        firedAlarmsByDate: {
          ...prev.firedAlarmsByDate,
          [todayKey]: [...(prev.firedAlarmsByDate[todayKey] || []), dueQuest.id],
        },
      }));
    }
  }, [now, quests, state.alarmsEnabled, state.disabledAlarms, state.firedAlarmsByDate, todayKey]);

  // Keep native Android scheduled alarms synced with mission times & toggles
  useEffect(() => {
    syncNativeTaskAlarms(quests, state.disabledAlarms, state.alarmsEnabled).then(
      (res) => {
        setNativeAlarmCount(res.scheduledCount);
        setNativeAlarmPermitted(res.permitted);
      }
    );
  }, [quests, state.disabledAlarms, state.alarmsEnabled]);

  const todayCompleted = state.completedByDate[todayKey] || [];
  const todayWorkoutChecks = state.workoutChecksByDate[todayKey] || [];
  const todayWater = state.waterLitersByDate[todayKey] || 0;
  const todayDetox = Boolean(state.socialDetoxByDate[todayKey]);
  const todayPenalties = state.penaltiesByDate[todayKey] || [];
  const todayNote: DailyReflection = state.notesByDate[todayKey] || {
    win: '',
    controlCheck: '',
    energy: 'Steady',
  };

  const penaltyCleared = !adaptive.hasPenaltyToday || todayCompleted.includes('q-adaptive-penalty');
  const rewardThreshold = adaptive.hasPenaltyToday ? 80 : 70;
  const rewardUnlocked =
    progress.todayPct >= rewardThreshold &&
    todayPenalties.length === 0 &&
    penaltyCleared;

  const currentBriefing =
    SIXTY_DAY_BRIEFINGS.find((b) => b.day === selectedBriefDay) ||
    SIXTY_DAY_BRIEFINGS[0];
  const workoutPlan =
    WORKOUT_WEEKS.find((w) => w.week === selectedWeek) || WORKOUT_WEEKS[0];
  const dailyWorkout =
    WEEKLY_DAILY_WORKOUTS.find((d) => d.weekday === selectedWeekday) ||
    WEEKLY_DAILY_WORKOUTS[0];
  const dailyExercises =
    selectedWeek <= 4 ? dailyWorkout.month1Exercises : dailyWorkout.month2Exercises;

  function toggleQuestComplete(questId: string) {
    unlockAudio();
    triggerHaptic([20, 20, 35]);
    const target = quests.find((q) => q.id === questId);
    const already = (state.completedByDate[todayKey] || []).includes(questId);

    setState((prev) => {
      const list = prev.completedByDate[todayKey] || [];
      const exists = list.includes(questId);
      const updated = exists
        ? list.filter((id) => id !== questId)
        : [...list, questId];
      return {
        ...prev,
        completedByDate: {
          ...prev.completedByDate,
          [todayKey]: updated,
        },
      };
    });

    if (!already && target) {
      showToast(`QUEST CLEARED // +${target.xp} XP (${target.statBoost})`);
    }
  }

  function adjustBcaMetric(
    field: 'dsaSolved' | 'projectCommits' | 'mockInterviews',
    delta: number,
    label: string
  ) {
    unlockAudio();
    setState((prev) => ({
      ...prev,
      bcaMetrics: {
        ...prev.bcaMetrics,
        [field]: Math.max(0, prev.bcaMetrics[field] + delta),
      },
    }));
    if (delta > 0) showToast(`+${label} LOGGED // INT BOOSTED`);
  }

  function startTimer(label: string, minutes: number, questId?: string) {
    unlockAudio();
    setActiveTimer({
      label,
      seconds: Math.max(10, Math.round(minutes * 60)),
      questId,
      key: Date.now(),
    });
  }

  function startFocusLock(q: QuestItem) {
    unlockAudio();
    setActiveTimer(null);
    setFocusSession({
      label: q.title,
      seconds: Math.max(60, q.timerMinutes * 60),
      questId: q.id,
      steps: q.steps,
      mentorTip: q.mentorTip,
    });
  }

  function startSecondsTimer(label: string, seconds: number) {
    unlockAudio();
    setActiveTimer({
      label,
      seconds,
      key: Date.now(),
    });
  }

  function logPenalty(reason: string) {
    setState((prev) => ({
      ...prev,
      penaltiesByDate: {
        ...prev.penaltiesByDate,
        [todayKey]: [...(prev.penaltiesByDate[todayKey] || []), reason],
      },
    }));
    showToast('PENALTY QUEST LOGGED (+20 BURPEES)');
  }

  function toggleWorkoutExercise(exId: string) {
    const already = todayWorkoutChecks.includes(exId);
    setState((prev) => {
      const list = prev.workoutChecksByDate[todayKey] || [];
      const updated = list.includes(exId)
        ? list.filter((id) => id !== exId)
        : [...list, exId];
      return {
        ...prev,
        workoutChecksByDate: {
          ...prev.workoutChecksByDate,
          [todayKey]: updated,
        },
      };
    });
    if (!already) showToast('EXERCISE CHECKED // KEEP TENSION SLOW');
  }

  function adjustWater(delta: number) {
    triggerHaptic(15);
    setState((prev) => ({
      ...prev,
      waterLitersByDate: {
        ...prev.waterLitersByDate,
        [todayKey]: Math.max(
          0,
          Math.min(5, Number(((prev.waterLitersByDate[todayKey] || 0) + delta).toFixed(1)))
        ),
      },
    }));
    if (delta > 0) showToast(`+0.5L HYDRATION // ${(todayWater + 0.5).toFixed(1)}L`);
  }

  function setExactWater(liters: number) {
    triggerHaptic(10);
    setState((prev) => ({
      ...prev,
      waterLitersByDate: {
        ...prev.waterLitersByDate,
        [todayKey]: Math.max(0, Math.min(5, Number(liters.toFixed(1)))),
      },
    }));
  }

  function jumpWorkoutDeck(idx: number) {
    const clamped = Math.max(0, Math.min(dailyExercises.length - 1, idx));
    setDeckIndex(clamped);
    triggerHaptic(10);
    const el = workoutDeckRef.current;
    if (el) {
      el.scrollTo({
        left: clamped * el.clientWidth,
        behavior: 'smooth',
      });
    }
  }

  function toggleValorantCheck(itemId: string) {
    triggerHaptic(14);
    const list = state.valorant.checkedByDate[todayKey] || [];
    const exists = list.includes(itemId);
    const updated = exists ? list.filter((id) => id !== itemId) : [...list, itemId];
    setState((prev) => ({
      ...prev,
      valorant: {
        ...prev.valorant,
        checkedByDate: {
          ...prev.valorant.checkedByDate,
          [todayKey]: updated,
        },
      },
    }));
  }

  function saveReflection(patch: Partial<DailyReflection>) {
    setState((prev) => ({
      ...prev,
      notesByDate: {
        ...prev.notesByDate,
        [todayKey]: {
          ...(prev.notesByDate[todayKey] || {
            win: '',
            controlCheck: '',
            energy: 'Steady',
          }),
          ...patch,
        },
      },
    }));
  }

  function openTimeEdit(q: QuestItem) {
    setEditingQuestId(q.id);
    setEditStart(q.startTime);
    setEditEnd(q.endTime);
  }

  function saveCustomTime(questId: string) {
    if (!editStart || !editEnd) return;
    setState((prev) => ({
      ...prev,
      customTimes: {
        ...prev.customTimes,
        [questId]: { startTime: editStart, endTime: editEnd },
      },
    }));
    setEditingQuestId(null);
    showToast('MISSION TIME UPDATED');
  }

  function handleExportJson() {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `monarch-system-day-${dayNum}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setSyncMessage('Backup downloaded! Send this file to your Vivo T3 or laptop to import.');
  }

  function handleImportJson(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as SystemState;
        if (parsed && parsed.startDate) {
          setState(parsed);
          setSyncMessage('System progress synced successfully!');
        } else {
          setSyncMessage('Invalid backup file.');
        }
      } catch {
        setSyncMessage('Could not read backup JSON.');
      }
    };
    reader.readAsText(file);
  }

  function toggleQuestAlarm(questId: string) {
    triggerHaptic(12);
    setState((prev) => {
      const disabled = prev.disabledAlarms.includes(questId);
      const next = disabled
        ? prev.disabledAlarms.filter((id) => id !== questId)
        : [...prev.disabledAlarms, questId];
      return { ...prev, disabledAlarms: next };
    });
  }

  async function enableNotificationsAndTest() {
    unlockAudio();
    playSystemAlert('quest');
    if (isNativeAndroid()) {
      const ok = await requestNativeAlarmPermissions();
      const res = await syncNativeTaskAlarms(
        quests,
        state.disabledAlarms,
        state.alarmsEnabled
      );
      setNativeAlarmCount(res.scheduledCount);
      setNativeAlarmPermitted(ok);
      await triggerNativeTestAlarm();
      showToast(
        ok
          ? `${res.scheduledCount} NATIVE PHONE ALARMS ARMED!`
          : 'ALLOW NOTIFICATIONS IN VIVO SETTINGS'
      );
      return;
    }
    const perm = await requestNotificationPermission();
    setNotifStatus(perm);
    showToast(customAlarmName ? `PLAYING: ${customAlarmName}` : 'SYSTEM AUDIO UNLOCKED');
    if (perm === 'granted') {
      sendSystemNotification(
        'SYSTEM LINK ESTABLISHED',
        'Alarms and mission reminders are now active.'
      );
    }
  }

  async function handleCustomAudioUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await saveCustomAlarmFile(file, alarmVolume);
      setCustomAlarmName(file.name);
      showToast(`CUSTOM ALARM SET: ${file.name}`);
      playSystemAlert('quest');
    } catch {
      showToast('COULD NOT SAVE AUDIO FILE');
    }
    e.target.value = '';
  }

  async function handleInstallApp() {
    if (!installPrompt) return;
    triggerHaptic(20);
    await installPrompt.prompt();
    const res = await installPrompt.userChoice;
    if (res.outcome === 'accepted') {
      setInstallPrompt(null);
      showToast('SYSTEM APP INSTALLED!');
    }
  }

  async function handleShareStatus() {
    triggerHaptic(15);
    const text = `SYSTEM // Day ${dayNum}/60 (${rankInfo.rank} - ${rankInfo.title})\nToday: ${progress.todayPct}% | Streak: ${progress.streak}d | XP: ${progress.totalXp}\nBCA: ${state.bcaMetrics.dsaSolved} Drills, ${state.bcaMetrics.projectCommits} Commits`;
    const res = await shareSystemCard('60-Day Monarch Protocol Progress', text);
    if (res === 'copied') showToast('PROGRESS COPIED TO CLIPBOARD');
    else if (res === 'shared') showToast('PROGRESS SHARED');
  }

  async function handleResetDefaultAlarm() {
    await clearCustomAlarmFile();
    setCustomAlarmName(null);
    showToast('RESET TO DEFAULT SYSTEM CHIME');
  }

  return (
    <div className={`app-shell ${activeTimer && !focusSession ? 'has-timer-dock' : ''}`}>
      {toast && <div className="xp-toast">{toast}</div>}

      {/* STICKY LIVE MISSION TICKER WHEN SCROLLING */}
      {showStickyTicker && !tickerDismissed && !focusSession && (
        <div className="sticky-ticker">
          <div className="sticky-ticker-text">
            <span className="live-dot" />
            <span className="sticky-ticker-label">
              {currentQuest.title} • {currentMinsLeft}m left
            </span>
          </div>
          <div className="sticky-ticker-actions">
            <button
              className="btn-primary btn-sm"
              style={{ minHeight: 34, padding: '5px 10px' }}
              onClick={() => startFocusLock(currentQuest)}
            >
              <Shield size={13} /> Focus
            </button>
            <button
              className="btn-icon"
              style={{ width: 32, minWidth: 32, height: 32, minHeight: 32 }}
              onClick={() => setTickerDismissed(true)}
              aria-label="Hide floating mission bar"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      )}

      {/* SYSTEM HEADER */}
      <header ref={headerRef} className="system-header">
        <div className="header-top">
          <div className="brand-row">
            <img
              src="./icon.svg"
              alt="Monarch System Logo"
              className="brand-logo"
            />
            <div className="rank-crest">{rankInfo.rank}</div>
            <div className="brand-text">
              <div className="system-kicker">
                {state.theme === 'dark'
                  ? 'SHADOW MONARCH SYSTEM'
                  : 'WHITE ROOM PROTOCOL'}{' '}
                • M{adaptive.monthNumber} / W{adaptive.weekNumber}
              </div>
              <h1 className="system-title">
                Day {dayNum} / 60 ({adaptive.weekdayName}) — {rankInfo.title}
              </h1>
            </div>
          </div>

          <div className="header-controls">
            <div className="clock-pill" title={isOnline ? 'Connected' : 'Offline PWA Cache Active'}>
              <span className="live-dot" />
              {now.toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
              })}{' '}
              {isOnline ? (
                <Wifi size={12} style={{ verticalAlign: 'middle', color: 'var(--emerald)', marginLeft: 4 }} />
              ) : (
                <WifiOff size={12} style={{ verticalAlign: 'middle', color: 'var(--amber)', marginLeft: 4 }} />
              )}
            </div>

            {installPrompt && (
              <button
                className="btn-primary btn-sm"
                onClick={handleInstallApp}
                title="Install as standalone app on your device"
              >
                <Download size={14} />
                <span>Install App</span>
              </button>
            )}

            <button
              className="btn-secondary btn-sm"
              onClick={handleShareStatus}
              title="Share daily progress via Vivo T3 Share or Clipboard"
            >
              <Share2 size={14} />
              <span>Share</span>
            </button>

            <button
              className="btn-secondary btn-sm"
              onClick={() =>
                setState((prev) => ({
                  ...prev,
                  theme: prev.theme === 'dark' ? 'light' : 'dark',
                }))
              }
              title="Switch between Shadow Monarch Dark and White Room Light theme"
            >
              {state.theme === 'dark' ? (
                <>
                  <Sun size={15} color="#fbbf24" />
                  <span>White Room</span>
                </>
              ) : (
                <>
                  <Moon size={15} color="#6366f1" />
                  <span>Monarch Dark</span>
                </>
              )}
            </button>

            <button
              className="btn-secondary btn-sm"
              onClick={() =>
                setState((prev) => ({
                  ...prev,
                  mode: prev.mode === 'college' ? 'holiday' : 'college',
                }))
              }
            >
              {state.mode === 'college' ? (
                <>
                  <GraduationCap size={15} />
                  <span>College Day</span>
                </>
              ) : (
                <>
                  <Sun size={15} />
                  <span>Holiday</span>
                </>
              )}
            </button>

            <button
              className="btn-secondary btn-sm"
              onClick={() => {
                unlockAudio();
                setState((prev) => ({
                  ...prev,
                  alarmsEnabled: !prev.alarmsEnabled,
                }));
              }}
            >
              {state.alarmsEnabled ? (
                <>
                  <Bell size={15} color="var(--emerald)" />
                  <span>Alarms ON</span>
                </>
              ) : (
                <>
                  <BellOff size={15} color="var(--rose)" />
                  <span>Muted</span>
                </>
              )}
            </button>

            <button
              className="btn-primary btn-sm"
              onClick={enableNotificationsAndTest}
              title="Unlock audio & test System alarm"
            >
              <Volume2 size={15} />
              <span>Test Alarm</span>
            </button>
          </div>
        </div>

        <div className="header-metrics">
          <div className="metric-box">
            <div className="metric-label">Today Completion</div>
            <div className="metric-value" style={{ color: 'var(--cyan)' }}>
              {progress.todayPct}%
            </div>
          </div>
          <div className="metric-box">
            <div className="metric-label">60-Day Streak</div>
            <div className="metric-value" style={{ color: 'var(--amber)' }}>
              {progress.streak} Days
            </div>
          </div>
          <div className="metric-box">
            <div className="metric-label">Total XP</div>
            <div className="metric-value" style={{ color: 'var(--violet)' }}>
              {progress.totalXp} XP
            </div>
          </div>
          <div className="metric-box">
            <div className="metric-label">Next Rank</div>
            <div className="metric-value" style={{ fontSize: 15, color: 'var(--emerald)' }}>
              {rankInfo.nextRank}
            </div>
          </div>
        </div>

        <div className="xp-bar-wrap">
          <div className="xp-bar-head">
            <span>RANK EVOLUTION: {rankInfo.rank} ({rankInfo.title})</span>
            <span>{rankInfo.progressPct}% TO 60-DAY MONARCH • DAY ELAPSED {wakingDayPct}%</span>
          </div>
          <div className="xp-bar-track">
            <div
              className="xp-bar-fill"
              style={{ width: `${rankInfo.progressPct}%` }}
            />
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: 8,
              flexWrap: 'wrap',
              gap: 8,
            }}
          >
            <div className="shortcut-hint">
              <span>Desktop Keys:</span>
              <span className="kbd-chip">1-4</span> Tabs
              <span className="kbd-chip">F</span> Focus Lockdown
              <span className="kbd-chip">T</span> White Room / Dark
            </div>
            <span style={{ fontSize: 11.5, color: 'var(--muted)' }}>
              Waking Day Elapsed (6 AM – 11 PM): <strong style={{ color: 'var(--cyan)' }}>{wakingDayPct}%</strong>
            </span>
          </div>
        </div>
      </header>

      {/* POPUP MODAL WHEN AN UPDATE IS AVAILABLE */}
      {updateAvailable && !updateModalDismissed && (
        <div
          className="update-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="System Update Available"
        >
          <div className="update-modal-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <span className="pill emerald">
                <Sparkles size={12} /> SYSTEM UPDATE AVAILABLE
              </span>
              <button
                className="btn-icon"
                style={{ width: 34, minWidth: 34, height: 34, minHeight: 34 }}
                onClick={() => setUpdateModalDismissed(true)}
                aria-label="Close update popup"
              >
                <X size={16} />
              </button>
            </div>

            <h2 style={{ margin: '0 0 8px', fontSize: 21, fontWeight: 800 }}>
              New Update Ready ({updateAvailable})
            </h2>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.55, color: 'var(--text-soft)' }}>
              A newer version of <strong>THE SYSTEM</strong> is live. Update now to apply
              the latest fixes &amp; upgrades—your 60-day streak, XP, and daily tasks stay
              100% safe.
            </p>

            <div className="update-modal-actions">
              <button
                className="btn-primary"
                style={{ minHeight: 48 }}
                onClick={() => {
                  triggerHaptic([20, 20, 40]);
                  applyLiveUpdateNow();
                }}
              >
                <RotateCcw size={16} /> Update Now
              </button>
              <button
                className="btn-secondary"
                style={{ minHeight: 48 }}
                onClick={() => {
                  triggerHaptic(12);
                  setUpdateModalDismissed(true);
                }}
              >
                Close / Later
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AUTO-UPDATE BANNER WHEN NEW VERSION IS LIVE */}
      {updateAvailable && updateModalDismissed && (
        <div className="alarm-popup" style={{ borderColor: 'var(--emerald)' }}>
          <div>
            <div className="pill emerald" style={{ marginBottom: 6 }}>
              SYSTEM UPDATE READY — {updateAvailable}
            </div>
            <div style={{ fontWeight: 800, fontSize: 15 }}>
              A new version of THE SYSTEM is ready!
            </div>
            <div style={{ fontSize: 13 }}>
              Tap Update Now to load the newest fixes—your streak &amp; XP stay safe.
            </div>
          </div>
          <button
            className="btn-primary btn-sm"
            onClick={() => applyLiveUpdateNow()}
          >
            <RotateCcw size={14} /> Update &amp; Reload Now
          </button>
        </div>
      )}

      {/* RINGING ALARM POPUP */}
      {ringingQuest && (
        <div className="alarm-popup">
          <div>
            <div className="pill amber" style={{ marginBottom: 6 }}>
              <Bell size={12} /> SYSTEM MISSION ALERT — {formatTime12h(ringingQuest.startTime)}
            </div>
            <div style={{ fontWeight: 800, fontSize: 16 }}>{ringingQuest.title}</div>
            <div style={{ fontSize: 13 }}>{ringingQuest.subtitle}</div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              className="btn-primary btn-sm"
              onClick={() => {
                stopAlarmSound();
                startFocusLock(ringingQuest);
                setRingingQuest(null);
              }}
            >
              <Shield size={14} /> Enter Focus Mode
            </button>
            <button
              className="btn-secondary btn-sm"
              onClick={() => {
                stopAlarmSound();
                setRingingQuest(null);
              }}
            >
              Stop &amp; Dismiss
            </button>
          </div>
        </div>
      )}

      {/* NAVIGATION */}
      <nav className="nav-tabs">
        <button
          className={`nav-tab ${tab === 'quests' ? 'active' : ''}`}
          onClick={() => setTab('quests')}
        >
          <Clock size={17} />
          <span className="nav-label-full">24h Missions</span>
          <span className="nav-label-short">Missions</span>
        </button>
        <button
          className={`nav-tab ${tab === 'workout' ? 'active' : ''}`}
          onClick={() => setTab('workout')}
        >
          <Dumbbell size={17} />
          <span className="nav-label-full">Workout &amp; Diet</span>
          <span className="nav-label-short">Workout</span>
        </button>
        <button
          className={`nav-tab ${tab === 'mentor' ? 'active' : ''}`}
          onClick={() => setTab('mentor')}
        >
          <Sparkles size={17} />
          <span className="nav-label-full">Mentor &amp; 60d Map</span>
          <span className="nav-label-short">Mentor</span>
        </button>
        <button
          className={`nav-tab ${tab === 'sync' ? 'active' : ''}`}
          onClick={() => setTab('sync')}
        >
          <Smartphone size={17} />
          <span className="nav-label-full">Vivo T3 &amp; Shield</span>
          <span className="nav-label-short">Vivo T3</span>
        </button>
      </nav>

      {/* PERSISTENT QUICK MEDIA & 2-DAY PHOTO RIBBON */}
      <div className="quick-media-ribbon">
        <div className="quick-media-ribbon-left">
          <Music size={16} color={musicPlayer.isPlaying ? 'var(--cyan)' : 'var(--muted)'} />
          <span
            style={{
              fontSize: 13,
              fontWeight: 700,
              color: musicPlayer.isPlaying ? 'var(--cyan)' : 'var(--text-soft)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {musicPlayer.currentTrack
              ? `${musicPlayer.isPlaying ? 'Playing:' : 'Paused:'} ${musicPlayer.currentTrack.name}`
              : 'Focus Audio: No songs added'}
          </span>
        </div>

        <div className="quick-media-ribbon-actions">
          {musicPlayer.currentTrack && (
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={musicPlayer.togglePlay}
            >
              {musicPlayer.isPlaying ? <Pause size={14} /> : <Play size={14} />}
              <span>{musicPlayer.isPlaying ? 'Pause' : 'Play'}</span>
            </button>
          )}
          <button
            type="button"
            className={showQuickPlayer ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'}
            onClick={() => setShowQuickPlayer((s) => !s)}
          >
            <Music size={14} />
            <span>{showQuickPlayer ? 'Hide Audio' : 'Music Deck'}</span>
          </button>
          {isPhotoDue(state.lastPhotoDate, todayKey) && (
            <button
              type="button"
              className="btn-secondary btn-sm"
              style={{ borderColor: 'var(--amber)', color: 'var(--amber)' }}
              onClick={() => setTab('workout')}
            >
              <Camera size={14} />
              <span>2-Day Photo Due</span>
            </button>
          )}
        </div>
      </div>

      {showQuickPlayer && (
        <div style={{ marginBottom: 14 }}>
          <MusicPlayerBar
            player={musicPlayer}
            variant="compact"
            onStatusMessage={showToast}
          />
        </div>
      )}

      {/* TAB 1: TODAY'S 24H MISSIONS */}
      {tab === 'quests' && (
        <div key="tab-quests" className="panel-reveal">
          <div className="snap-hint-mobile">← Swipe cards sideways on phone →</div>
          {/* DUAL INSPIRATION CHARACTER STRIP */}
          <div className="duo-showcase">
            <div
              className="duo-card"
              onClick={() => {
                triggerHaptic(12);
                setTab('mentor');
              }}
              style={{ cursor: 'pointer' }}
            >
              <img src="./images/white-room.jpg" alt="Ayanokoji Mindset" />
              <div className="duo-card-scrim" />
              <div className="duo-card-inner">
                <span className="pill violet" style={{ marginBottom: 6 }}>
                  MINDSET &amp; OBSERVATION
                </span>
                <div style={{ fontWeight: 800, fontSize: 16 }}>
                  Ayanokoji White Room Control
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--text-soft)', marginTop: 2 }}>
                  Calm reactions, rational decisions &amp; 25% psychology study →
                </div>
              </div>
            </div>

            <div
              className="duo-card"
              onClick={() => {
                triggerHaptic(12);
                setTab('workout');
              }}
              style={{ cursor: 'pointer' }}
            >
              <img src="./images/calisthenics-hero.jpg" alt="Sung Jin-woo Physique" />
              <div className="duo-card-scrim" />
              <div className="duo-card-inner">
                <span className="pill" style={{ marginBottom: 6 }}>
                  PHYSIQUE &amp; DISCIPLINE
                </span>
                <div style={{ fontWeight: 800, fontSize: 16 }}>
                  Sung Jin-woo Athletic Recomp
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--text-soft)', marginTop: 2 }}>
                  {adaptive.weekdayName} home calisthenics &amp; 120g Indian protein →
                </div>
              </div>
            </div>
          </div>

          {/* ADAPTIVE ENGINE STATUS STRIP */}
          <section className="card" style={{ padding: '14px 18px' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 8,
                marginBottom: 6,
              }}
            >
              <span
                className={`pill ${
                  adaptive.statusTone === 'cyan' ? '' : adaptive.statusTone
                }`}
              >
                ADAPTIVE ENGINE // {adaptive.statusLabel}
              </span>
              <span style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 700 }}>
                {adaptive.yesterdayPct !== null
                  ? `Yesterday: ${adaptive.yesterdayPct}%`
                  : 'Day 1 Baseline Active'}
              </span>
            </div>
            <div style={{ fontSize: 13.5, color: 'var(--text-soft)', marginBottom: 8 }}>
              {adaptive.reason}
            </div>
            <div className="two-col" style={{ gap: 10 }}>
              <div className="metric-box" style={{ padding: '8px 11px' }}>
                <div className="metric-label">Today&apos;s Physical Focus</div>
                <div style={{ fontSize: 13, fontWeight: 700, marginTop: 2 }}>
                  {adaptive.workoutFocus}
                </div>
              </div>
              <div className="metric-box" style={{ padding: '8px 11px' }}>
                <div className="metric-label">Today&apos;s Programming Focus</div>
                <div style={{ fontSize: 13, fontWeight: 700, marginTop: 2 }}>
                  {adaptive.codingFocus}
                </div>
              </div>
            </div>
          </section>

          {/* ACTIVE RIGHT NOW HERO WITH SHADOW MONARCH VISUAL */}
          <section className="card character-banner">
            <img
              src="./images/shadow-monarch.jpg"
              alt="Shadow Monarch System"
              className="character-banner-bg"
            />
            <div className="character-banner-scrim" />
            <div className="character-banner-content">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 8,
                  marginBottom: 10,
                }}
              >
                <span className={`pill ${currentQuest.isCollegeLock ? 'violet' : ''}`}>
                  <span className="live-dot" />
                  {currentQuest.isCollegeLock
                    ? 'COLLEGE LOCK ACTIVE (10 AM – 5 PM)'
                    : 'ACTIVE MISSION RIGHT NOW'}
                </span>
                <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-soft)' }}>
                  {formatTime12h(currentQuest.startTime)} –{' '}
                  {formatTime12h(currentQuest.endTime)} • Next:{' '}
                  <strong>{nextQuest.title}</strong>
                </span>
              </div>

              <h2 style={{ margin: '0 0 6px', fontSize: 23 }}>{currentQuest.title}</h2>
              <p style={{ margin: '0 0 12px', color: 'var(--text-soft)', fontSize: 14.5 }}>
                {currentQuest.subtitle}
              </p>

              <ul className="step-list" style={{ marginBottom: 12 }}>
                {currentQuest.steps.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ul>

              <div className="mentor-note" style={{ marginBottom: 14 }}>
                <strong>Mentor Protocol:</strong> {currentQuest.mentorTip}
              </div>

              <div className="hero-actions">
                <button
                  className="btn-primary hero-actions-primary"
                  onClick={() => startFocusLock(currentQuest)}
                >
                  <Shield size={16} />
                  <span>Enter Focus Lockdown ({currentQuest.timerMinutes}m)</span>
                </button>

                <button
                  className="btn-secondary"
                  onClick={() =>
                    startTimer(
                      currentQuest.title,
                      currentQuest.timerMinutes,
                      currentQuest.id
                    )
                  }
                >
                  <Play size={15} />
                  <span>Mini Timer</span>
                </button>

                <button
                  className="btn-secondary"
                  onClick={() => toggleQuestComplete(currentQuest.id)}
                >
                  {todayCompleted.includes(currentQuest.id) ? (
                    <>
                      <CheckCircle2 size={16} color="var(--emerald)" />
                      <span>Completed (+{currentQuest.xp} XP)</span>
                    </>
                  ) : (
                    <>
                      <Circle size={16} />
                      <span>Mark Done (+{currentQuest.xp} XP)</span>
                    </>
                  )}
                </button>
              </div>

              {/* TACTILE PHONE/MOUSE SLIDE-TO-ACTIVATE CONTROLS */}
              <div className="slide-grid">
                <SlideAction
                  label={`Slide → Focus Lockdown (${currentQuest.timerMinutes}m)`}
                  tone="cyan"
                  icon={<Shield size={17} />}
                  onConfirm={() => startFocusLock(currentQuest)}
                />
                <SlideAction
                  label={`Slide → Clear Quest (+${currentQuest.xp} XP)`}
                  completedLabel={`Cleared Today (+${currentQuest.xp} XP)`}
                  isCompleted={todayCompleted.includes(currentQuest.id)}
                  tone="emerald"
                  onConfirm={() => toggleQuestComplete(currentQuest.id)}
                />
              </div>

              {/* QUICK CUSTOM SPRINT SLIDER (5M - 90M) */}
              <div className="metric-box sprint-box">
                <div style={{ flex: '1 1 200px', width: '100%' }}>
                  <div className="metric-label" style={{ marginBottom: 6 }}>
                    Custom Sprint Timer: <strong style={{ color: 'var(--cyan)' }}>{customSprintMins} min</strong>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={90}
                    step={5}
                    value={customSprintMins}
                    onChange={(e) => setCustomSprintMins(Number(e.target.value))}
                    className="system-range"
                  />
                </div>
                <button
                  className="btn-primary btn-sm"
                  onClick={() =>
                    setFocusSession({
                      label: `${customSprintMins}m Custom Focus Sprint`,
                      seconds: customSprintMins * 60,
                      steps: currentQuest.steps,
                      mentorTip: currentQuest.mentorTip,
                    })
                  }
                >
                  <Play size={14} /> Start {customSprintMins}m Focus
                </button>
              </div>
            </div>
          </section>

          {todayPenalties.length > 0 && (
            <section className="card" style={{ borderColor: 'var(--rose)' }}>
              <div className="pill rose" style={{ marginBottom: 6 }}>
                <ShieldAlert size={12} /> PENALTY QUEST ACTIVE TODAY
              </div>
              <div style={{ fontSize: 13.5, color: 'var(--text-soft)' }}>
                {todayPenalties[todayPenalties.length - 1]} — Complete +20 extra burpees
                before sleep to clear tomorrow clean.
              </div>
            </section>
          )}

          {/* FINAL-YEAR BCA PLACEMENT TRACKER WITH CODING ANIME ART */}
          <section className="card character-banner">
            <img
              src="./images/bca-coding.jpg"
              alt="BCA Coding Mastery"
              className="character-banner-bg"
              loading="lazy"
            />
            <div className="character-banner-scrim" />
            <div className="character-banner-content" style={{ maxWidth: '100%' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 8,
                }}
              >
                <div>
                  <span className="pill" style={{ marginBottom: 6 }}>
                    <Code2 size={12} /> CODING &amp; COLLEGE STUDY TRACKER (50% / 25% / 25%)
                  </span>
                  <h3 style={{ margin: 0, fontSize: 18 }}>
                    {state.studyProfile.codingStack}
                  </h3>
                </div>
                <button
                  className="btn-primary btn-sm"
                  onClick={() =>
                    startFocusLock({
                      id: 'q-bca-deep',
                      startTime: '18:15',
                      endTime: '19:45',
                      title: '45m BCA Deep Coding Sprint',
                      subtitle: `Today (${adaptive.weekdayName}): ${adaptive.codingFocus}`,
                      category: 'coding',
                      statBoost: 'INT',
                      xp: 110,
                      timerMinutes: 45,
                      alarmEnabled: true,
                      steps: [
                        'Write clean code / solve DSA without AI spoilers first',
                        'Commit your work to GitHub',
                      ],
                      mentorTip: 'Every logged rep compounds into 6-month mastery.',
                    })
                  }
                >
                  <Shield size={13} /> 45m Coding Lockdown
                </button>
              </div>

              <div className="tracker-counter-grid">
                <div className="tracker-counter-box">
                  <div>
                    <div className="metric-label">PHP / Java / SQL Drills</div>
                    <div className="metric-value" style={{ color: 'var(--cyan)' }}>
                      {state.bcaMetrics.dsaSolved} Solved
                    </div>
                  </div>
                  <div className="tracker-btn-row">
                    <button
                      className="btn-primary btn-sm"
                      onClick={() => adjustBcaMetric('dsaSolved', 1, '1 CODING DRILL')}
                    >
                      +1 Exercise
                    </button>
                    <button
                      className="btn-secondary btn-sm"
                      onClick={() => adjustBcaMetric('dsaSolved', -1, '')}
                    >
                      -1
                    </button>
                  </div>
                </div>

                <div className="tracker-counter-box">
                  <div>
                    <div className="metric-label">GitHub Commits / Builds</div>
                    <div className="metric-value" style={{ color: 'var(--violet)' }}>
                      {state.bcaMetrics.projectCommits} Commits
                    </div>
                  </div>
                  <div className="tracker-btn-row">
                    <button
                      className="btn-primary btn-sm"
                      onClick={() =>
                        adjustBcaMetric('projectCommits', 1, '1 GITHUB COMMIT')
                      }
                    >
                      +1 Commit
                    </button>
                    <button
                      className="btn-secondary btn-sm"
                      onClick={() => adjustBcaMetric('projectCommits', -1, '')}
                    >
                      -1
                    </button>
                  </div>
                </div>

                <div className="tracker-counter-box">
                  <div>
                    <div className="metric-label">Mock Interview Drills</div>
                    <div className="metric-value" style={{ color: 'var(--emerald)' }}>
                      {state.bcaMetrics.mockInterviews} Drills
                    </div>
                  </div>
                  <div className="tracker-btn-row">
                    <button
                      className="btn-primary btn-sm"
                      onClick={() =>
                        adjustBcaMetric('mockInterviews', 1, '1 INTERVIEW DRILL')
                      }
                    >
                      +1 Drill
                    </button>
                    <button
                      className="btn-secondary btn-sm"
                      onClick={() => adjustBcaMetric('mockInterviews', -1, '')}
                    >
                      -1
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* DAILY VITALS STRIP */}
          <div className="vitals-grid">
            <div className="card" style={{ marginBottom: 0 }}>
              <div className="pill" style={{ marginBottom: 8 }}>
                <Droplets size={12} /> Hydration Target
              </div>
              <div style={{ fontSize: 22, fontWeight: 800 }}>
                {todayWater.toFixed(1)}L / 3.5L
              </div>
              <input
                type="range"
                min={0}
                max={5}
                step={0.5}
                value={todayWater}
                onChange={(e) => setExactWater(Number(e.target.value))}
                className="system-range"
                style={{ margin: '8px 0' }}
                aria-label="Daily water intake slider"
              />
              <div style={{ fontSize: 12.5, color: 'var(--muted)', marginBottom: 10 }}>
                Drag slider or tap +0.5L. Supports muscle recovery &amp; clarity.
              </div>
              <div className="tracker-btn-row">
                <button
                  className="btn-primary btn-sm"
                  onClick={() => adjustWater(0.5)}
                >
                  +0.5L Water
                </button>
                <button
                  className="btn-secondary btn-sm"
                  onClick={() => adjustWater(-0.5)}
                >
                  -0.5L
                </button>
              </div>
            </div>

            <div className="card" style={{ marginBottom: 0 }}>
              <div className="pill emerald" style={{ marginBottom: 8 }}>
                <ShieldAlert size={12} /> Instagram / FB Detox
              </div>
              <div style={{ fontSize: 18, fontWeight: 800, marginBottom: 4 }}>
                {todayDetox ? 'CLEAN DAY LOCKED (+40 XP)' : 'No Reels / Shorts Pledge'}
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--muted)', marginBottom: 10 }}>
                Confirm at night if you avoided mindless IG/FB scrolling all day.
              </div>
              <button
                className={todayDetox ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'}
                onClick={() => {
                  setState((prev) => ({
                    ...prev,
                    socialDetoxByDate: {
                      ...prev.socialDetoxByDate,
                      [todayKey]: !todayDetox,
                    },
                  }));
                  if (!todayDetox) showToast('CLEAN DAY CONFIRMED // +40 XP');
                }}
              >
                {todayDetox ? 'Detox Confirmed' : 'Confirm Clean Day'}
              </button>
            </div>

            <div className="card" style={{ marginBottom: 0 }}>
              <div
                className={`pill ${rewardUnlocked ? 'emerald' : 'amber'}`}
                style={{ marginBottom: 8 }}
              >
                <Lock size={12} /> 9:00 PM Entertainment (1h – 1h 30m)
              </div>
              <div style={{ fontSize: 18, fontWeight: 800, marginBottom: 4 }}>
                {rewardUnlocked
                  ? 'UNLOCKED (90m Max)'
                  : `LOCKED (Need ≥${rewardThreshold}%${adaptive.hasPenaltyToday ? ' + Clear Penalty' : ''})`}
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--muted)', marginBottom: 10 }}>
                Today: {progress.todayPct}% done. Watch anime OR train Valorant in this
                slot (hard stop at 10:30 PM).
              </div>
              <button
                className="btn-secondary btn-sm"
                onClick={() => {
                  triggerHaptic(12);
                  setTab('mentor');
                  setMentorSubTab('valorant');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                <Sparkles size={13} /> Optional: Valorant 60d Guide ({state.valorant.currentRank})
              </button>
            </div>
          </div>

          {/* FULL 24H STEP-BY-STEP MISSION TIMELINE */}
          <section className="card">
            <div className="timeline-header-block">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 8,
                }}
              >
                <h2 className="timeline-heading">
                  {adaptive.weekdayName} Mission Timeline
                </h2>
                {Object.keys(state.customTimes).length > 0 && (
                  <button
                    className="btn-secondary btn-sm"
                    onClick={() =>
                      setState((prev) => ({ ...prev, customTimes: {} }))
                    }
                  >
                    <RotateCcw size={14} /> Reset Times
                  </button>
                )}
              </div>

              <div className="timeline-submeta">
                <span>
                  <strong>Day {dayNum}/60</strong> • Month {adaptive.monthNumber} Week{' '}
                  {adaptive.weekNumber} •{' '}
                  {state.mode === 'college' ? 'College Day' : 'Holiday Mode'}
                </span>
                <strong style={{ color: 'var(--emerald)' }}>
                  {todayCompleted.length} Cleared ({progress.todayPct}% • +{progress.todayXp} XP)
                </strong>
              </div>
            </div>

            <div className="filter-pills">
              {(
                [
                  ['all', 'All Quests'],
                  ['fitness', 'Fitness'],
                  ['coding', 'BCA & Coding'],
                  ['mindset', 'Mindset & Sleep'],
                  ['college', 'College & Meals'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  className={
                    questFilter === key ? 'btn-primary' : 'btn-secondary'
                  }
                  onClick={() => setQuestFilter(key)}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="quest-list">
              {filteredQuests.map((q, idx) => {
                const isDone = todayCompleted.includes(q.id);
                const isNow = q.id === currentQuest.id;
                const isEditing = editingQuestId === q.id;
                const startMin = timeToMinutes(q.startTime);
                const endMin = timeToMinutes(q.endTime);
                const isEarlierUnchecked =
                  !q.isSleepLock &&
                  endMin > startMin &&
                  endMin <= nowMinutes &&
                  !isDone &&
                  !isNow;
                const tipOpen = Boolean(expandedTips[q.id]);

                return (
                  <article
                    key={q.id}
                    className={`quest-card ${isNow ? 'is-now' : ''} ${
                      isDone ? 'is-done' : ''
                    } ${isEarlierUnchecked ? 'is-missed' : ''} ${
                      q.isCollegeLock ? 'is-college' : ''
                    }`}
                    style={{
                      animationDelay: `${Math.min(idx * 25, 200)}ms`,
                      borderColor: q.isAdaptiveInjected ? 'var(--amber)' : undefined,
                    }}
                  >
                    <div className="quest-card-stack">
                      {/* 1. TOP METADATA BADGES */}
                      <div className="quest-meta-row">
                        <span className="quest-time-badge">
                          {isNow && <span className="live-dot" />}
                          {formatTime12h(q.startTime)} – {formatTime12h(q.endTime)}
                        </span>
                        <span className="quest-xp-badge">
                          +{q.xp} XP • {q.statBoost}
                        </span>
                        <span className="quest-cat-badge">
                          {CATEGORY_LABELS[q.category]}
                        </span>
                        {isNow && (
                          <span className="quest-status-badge live">LIVE NOW</span>
                        )}
                        {isDone && (
                          <span className="quest-status-badge done">COMPLETED ✓</span>
                        )}
                        {isEarlierUnchecked && (
                          <span className="quest-status-badge missed">EARLIER</span>
                        )}
                      </div>

                      {/* 2. PROMINENT MISSION TITLE */}
                      <h3 className="quest-title">{q.title}</h3>

                      {/* 3. READABLE FULL-WIDTH DESCRIPTION */}
                      <p className="quest-sub">{q.subtitle}</p>

                      {/* 4. READABLE STEP-BY-STEP INSTRUCTIONS */}
                      <div className="mission-steps-wrap">
                        <div className="mission-steps-title">
                          Step-by-Step Instructions
                        </div>
                        <ol className="mission-steps-list">
                          {q.steps.map((step, i) => (
                            <li key={i} className="mission-step-item">
                              <span className="mission-step-num">{i + 1}</span>
                              <span>{step}</span>
                            </li>
                          ))}
                        </ol>
                      </div>

                      {/* 5. EXPANDABLE WHY IT MATTERS */}
                      {q.mentorTip && (
                        <div>
                          <button
                            type="button"
                            className="mission-why-toggle"
                            onClick={() =>
                              setExpandedTips((prev) => ({
                                ...prev,
                                [q.id]: !prev[q.id],
                              }))
                            }
                          >
                            {tipOpen ? 'Hide Mentor Note ▴' : 'Why this matters ▾'}
                          </button>
                          {tipOpen && (
                            <div className="mentor-note">{q.mentorTip}</div>
                          )}
                        </div>
                      )}

                      {/* 6. ACCESSIBLE 2-COL MOBILE ACTION GRID (FOCUS EMPHASIZED) */}
                      <div className="quest-actions">
                        <button
                          className="btn-primary"
                          title="Open Full-Screen Focus Lockdown"
                          onClick={() => startFocusLock(q)}
                        >
                          <Shield size={16} /> Focus
                        </button>
                        <button
                          className={`btn-secondary ${isDone ? 'btn-check-done' : ''}`}
                          onClick={() => toggleQuestComplete(q.id)}
                        >
                          {isDone ? (
                            <>
                              <CheckCircle2 size={16} /> Done ✓
                            </>
                          ) : (
                            <>
                              <Circle size={16} /> Mark Done
                            </>
                          )}
                        </button>
                        <button
                          className="btn-secondary"
                          onClick={() => startTimer(q.title, q.timerMinutes, q.id)}
                        >
                          <Play size={15} /> Timer {q.timerMinutes}m
                        </button>
                        <button
                          className="btn-secondary"
                          title="Edit start/end time"
                          onClick={() =>
                            isEditing ? setEditingQuestId(null) : openTimeEdit(q)
                          }
                        >
                          <Edit3 size={15} /> {isEditing ? 'Close' : 'Edit Time'}
                        </button>
                      </div>
                    </div>

                    {isEditing && (
                      <div
                        style={{
                          marginTop: 12,
                          padding: 12,
                          borderRadius: 12,
                          background: 'var(--bg-card)',
                          border: '1px solid var(--border-subtle)',
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: 10,
                          alignItems: 'center',
                        }}
                      >
                        <label style={{ fontSize: 13.5, fontWeight: 700 }}>
                          Start:{' '}
                          <input
                            type="time"
                            className="input-field"
                            style={{ width: 'auto', display: 'inline-block', marginLeft: 4 }}
                            value={editStart}
                            onChange={(e) => setEditStart(e.target.value)}
                          />
                        </label>
                        <label style={{ fontSize: 13.5, fontWeight: 700 }}>
                          End:{' '}
                          <input
                            type="time"
                            className="input-field"
                            style={{ width: 'auto', display: 'inline-block', marginLeft: 4 }}
                            value={editEnd}
                            onChange={(e) => setEditEnd(e.target.value)}
                          />
                        </label>
                        <button
                          className="btn-primary btn-sm"
                          onClick={() => saveCustomTime(q.id)}
                        >
                          Save Time
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: WORKOUT & NUTRITION */}
      {tab === 'workout' && (
        <div key="tab-workout" className="panel-reveal">
          <section className="card character-banner">
            <img
              src="./images/calisthenics-hero.jpg"
              alt="Monarch Calisthenics Training"
              className="character-banner-bg"
              loading="lazy"
            />
            <div className="character-banner-scrim" />
            <div className="character-banner-content" style={{ maxWidth: '100%' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 10,
                  marginBottom: 12,
                }}
              >
                <div>
                  <span className="pill" style={{ marginBottom: 6 }}>
                    {dailyWorkout.dayName.toUpperCase()} SPLIT •{' '}
                    {selectedWeek <= 4 ? 'MONTH 1' : 'MONTH 2'} (W{selectedWeek})
                  </span>
                  <h2 style={{ margin: 0, fontSize: 21 }}>{dailyWorkout.focus}</h2>
                  <p style={{ margin: '4px 0 0', color: 'var(--text-soft)', fontSize: 13.5 }}>
                    {dailyWorkout.durationLabel} • {workoutPlan.subtitle}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((w) => (
                    <button
                      key={w}
                      className={
                        selectedWeek === w ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'
                      }
                      onClick={() => setSelectedWeek(w)}
                    >
                      W{w}
                    </button>
                  ))}
                </div>
              </div>

              <div className="filter-pills" style={{ marginBottom: 12 }}>
                {WEEKLY_DAILY_WORKOUTS.map((d) => (
                  <button
                    key={d.weekday}
                    className={
                      selectedWeekday === d.weekday
                        ? 'btn-primary btn-sm'
                        : 'btn-secondary btn-sm'
                    }
                    onClick={() => {
                      setSelectedWeekday(d.weekday);
                      setDeckIndex(0);
                    }}
                  >
                    {d.shortName}
                    {d.weekday === now.getDay() ? ' (Today)' : ''}
                  </button>
                ))}
              </div>

              <div className="two-col" style={{ marginBottom: 14 }}>
                <div className="metric-box">
                  <div className="metric-label">
                    {dailyWorkout.dayName} Warm-Up (4 mins)
                  </div>
                  <ul className="step-list" style={{ marginTop: 6 }}>
                    {dailyWorkout.warmup.map((w, idx) => (
                      <li key={idx}>{w}</li>
                    ))}
                  </ul>
                </div>
                <div className="metric-box">
                  <div className="metric-label">Structure &amp; Rest Timer</div>
                  <div style={{ fontSize: 15, fontWeight: 700, margin: '6px 0 10px' }}>
                    {dailyWorkout.durationLabel} • {selectedWeek <= 4 ? 'Month 1 Base' : 'Month 2 Overload'}
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button
                      className="btn-primary btn-sm"
                      onClick={() => startSecondsTimer('Workout Rest Timer', 45)}
                    >
                      <Play size={13} /> 45s Rest
                    </button>
                    <button
                      className="btn-secondary btn-sm"
                      onClick={() => startSecondsTimer('Workout Rest Timer', 60)}
                    >
                      <Play size={13} /> 60s Rest
                    </button>
                    <button
                      className="btn-secondary btn-sm"
                      onClick={() =>
                        startFocusLock({
                          id: 'q-workout',
                          startTime: '06:15',
                          endTime: '07:05',
                          title: `${dailyWorkout.dayName} — ${dailyWorkout.focus}`,
                          subtitle: dailyWorkout.durationLabel,
                          category: 'fitness',
                          statBoost: 'STR',
                          xp: 90,
                          timerMinutes: 50,
                          alarmEnabled: true,
                          steps: dailyExercises.map((e) => `${e.name}: ${e.target}`),
                          mentorTip: dailyWorkout.finisher,
                        })
                      }
                    >
                      <Shield size={13} /> 50m Focus Mode
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="card">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 8,
                marginBottom: 12,
              }}
            >
              <h3 style={{ margin: 0, fontSize: 17 }}>
                {dailyWorkout.dayName} Exact Exercises ({selectedWeek <= 4 ? 'Month 1' : 'Month 2'})
              </h3>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  className={workoutViewMode === 'deck' ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'}
                  onClick={() => setWorkoutViewMode('deck')}
                >
                  <Layers size={14} /> Swipe Deck
                </button>
                <button
                  className={workoutViewMode === 'list' ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'}
                  onClick={() => setWorkoutViewMode('list')}
                >
                  <List size={14} /> List View
                </button>
              </div>
            </div>

            {workoutViewMode === 'deck' ? (
              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 10,
                  }}
                >
                  <button
                    className="btn-secondary btn-sm"
                    disabled={deckIndex <= 0}
                    onClick={() => jumpWorkoutDeck(deckIndex - 1)}
                  >
                    <ChevronLeft size={15} /> Prev
                  </button>
                  <span className="pill">
                    EXERCISE {Math.min(deckIndex + 1, dailyExercises.length)} OF{' '}
                    {dailyExercises.length}
                  </span>
                  <button
                    className="btn-secondary btn-sm"
                    disabled={deckIndex >= dailyExercises.length - 1}
                    onClick={() => jumpWorkoutDeck(deckIndex + 1)}
                  >
                    Next <ChevronRight size={15} />
                  </button>
                </div>

                <div
                  ref={workoutDeckRef}
                  className="workout-deck"
                  onScroll={(e) => {
                    const el = e.currentTarget;
                    if (el.clientWidth > 0) {
                      const idx = Math.round(el.scrollLeft / el.clientWidth);
                      if (idx !== deckIndex && idx >= 0 && idx < dailyExercises.length) {
                        setDeckIndex(idx);
                      }
                    }
                  }}
                >
                  {dailyExercises.map((ex) => {
                    const checked = todayWorkoutChecks.includes(ex.id);
                    return (
                      <div
                        key={ex.id}
                        className="workout-deck-card"
                        style={{
                          borderColor: checked ? 'var(--emerald)' : undefined,
                        }}
                      >
                        <div>
                          <div className="quest-time" style={{ marginBottom: 6 }}>
                            TARGET: {ex.target}{' '}
                            {ex.restSeconds > 0 ? `• REST: ${ex.restSeconds}s` : ''}
                          </div>
                          <h4 style={{ margin: '0 0 8px', fontSize: 20 }}>{ex.name}</h4>
                          <p style={{ margin: 0, color: 'var(--text-soft)', fontSize: 14 }}>
                            {ex.focusCue}
                          </p>
                        </div>

                        <div
                          style={{
                            display: 'flex',
                            gap: 10,
                            flexWrap: 'wrap',
                            marginTop: 18,
                          }}
                        >
                          {ex.restSeconds > 0 && (
                            <button
                              className="btn-secondary"
                              style={{ flex: '1 1 130px', padding: '11px 14px' }}
                              onClick={() =>
                                startSecondsTimer(`Rest after ${ex.name}`, ex.restSeconds)
                              }
                            >
                              <Clock size={15} /> Start {ex.restSeconds}s Rest
                            </button>
                          )}
                          <button
                            className={checked ? 'btn-primary' : 'btn-primary'}
                            style={{
                              flex: '1 1 140px',
                              padding: '11px 14px',
                              background: checked
                                ? 'linear-gradient(135deg, #059669, #10b981)'
                                : undefined,
                            }}
                            onClick={() => toggleWorkoutExercise(ex.id)}
                          >
                            <CheckCircle2 size={16} />{' '}
                            {checked ? 'Completed ✓' : 'Mark Exercise Done'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="deck-dots">
                  {dailyExercises.map((ex, idx) => (
                    <button
                      key={ex.id}
                      className={`deck-dot ${deckIndex === idx ? 'active' : ''}`}
                      onClick={() => jumpWorkoutDeck(idx)}
                      aria-label={`Jump to exercise ${idx + 1}`}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <div className="quest-list">
                {dailyExercises.map((ex, idx) => {
                  const checked = todayWorkoutChecks.includes(ex.id);
                  return (
                    <div
                      key={ex.id}
                      className={`quest-card ${checked ? 'is-done' : ''}`}
                      style={{ animationDelay: `${idx * 35}ms` }}
                    >
                      <div className="quest-card-stack">
                        <div className="quest-meta-row">
                          <span className="quest-time-badge">{ex.target}</span>
                          {ex.restSeconds > 0 && (
                            <span className="quest-cat-badge">
                              REST {ex.restSeconds}s
                            </span>
                          )}
                          {checked && (
                            <span className="quest-status-badge done">DONE ✓</span>
                          )}
                        </div>
                        <h4 className="quest-title">{ex.name}</h4>
                        <p className="quest-sub">{ex.focusCue}</p>
                        <div className="quest-actions">
                          {ex.restSeconds > 0 && (
                            <button
                              className="btn-secondary"
                              onClick={() =>
                                startSecondsTimer(`Rest after ${ex.name}`, ex.restSeconds)
                              }
                            >
                              <Clock size={15} /> {ex.restSeconds}s Rest
                            </button>
                          )}
                          <button
                            className={`btn-secondary ${checked ? 'btn-check-done' : ''}`}
                            onClick={() => toggleWorkoutExercise(ex.id)}
                          >
                            {checked ? (
                              <>
                                <CheckCircle2 size={16} /> Done ✓
                              </>
                            ) : (
                              <>
                                <Circle size={16} /> Mark Done
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="mentor-note" style={{ marginTop: 14 }}>
              <strong>{dailyWorkout.dayName} Finisher:</strong> {dailyWorkout.finisher}
            </div>
          </section>

          <section className="card" style={{ padding: 0, border: 'none', background: 'transparent', boxShadow: 'none' }}>
            <MusicPlayerBar
              player={musicPlayer}
              variant="full"
              onStatusMessage={showToast}
            />
          </section>

          <ProgressPhotoVault
            dayNumber={dayNum}
            todayKey={todayKey}
            lastPhotoDate={state.lastPhotoDate}
            onPhotoSaved={(dateKey) => {
              setState((prev) => ({ ...prev, lastPhotoDate: dateKey }));
              showToast(`Day ${dayNum} Physique Photo Saved!`);
            }}
          />

          <section className="card character-banner">
            <img
              src="./images/nutrition-fuel.jpg"
              alt="Indian Home Recomposition Nutrition"
              className="character-banner-bg"
              loading="lazy"
            />
            <div className="character-banner-scrim" />
            <div className="character-banner-content" style={{ maxWidth: '100%' }}>
              <h3 style={{ margin: '0 0 6px', fontSize: 18 }}>
                Indian Home Recomposition Diet ({PLAYER_PROFILE.heightCm} • {PLAYER_PROFILE.weightKg} kg)
              </h3>
              <p style={{ margin: '0 0 14px', fontSize: 13.5, color: 'var(--text-soft)' }}>
                <strong>Target:</strong> {PLAYER_PROFILE.caloriesTarget} •{' '}
                <strong>Protein:</strong> {PLAYER_PROFILE.proteinTarget} — natural,
                sustainable nutrition with zero extreme dieting.
              </p>
              <div className="two-col">
                {NUTRITION_GUIDE.map((meal) => (
                  <div key={meal.slot} className="metric-box" style={{ padding: 14 }}>
                    <div className="quest-time">{meal.goal}</div>
                    <div style={{ fontWeight: 800, fontSize: 15, margin: '4px 0 8px' }}>
                      {meal.slot}
                    </div>
                    <ul className="step-list" style={{ marginTop: 0 }}>
                      {meal.options.map((o, i) => (
                        <li key={i}>{o}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: MENTOR & 60-DAY MAP */}
      {tab === 'mentor' && (
        <div key="tab-mentor" className="panel-reveal">
          <div className="filter-pills" style={{ marginBottom: 14 }}>
            <button
              className={mentorSubTab === 'main' ? 'btn-primary' : 'btn-secondary'}
              onClick={() => setMentorSubTab('main')}
            >
              <Sparkles size={15} /> Mentor &amp; 60d Map
            </button>
            <button
              className={mentorSubTab === 'valorant' ? 'btn-primary' : 'btn-secondary'}
              onClick={() => setMentorSubTab('valorant')}
            >
              <Shield size={15} /> Optional: Valorant 60d ({state.valorant.currentRank})
            </button>
          </div>

          {mentorSubTab === 'valorant' ? (
            (() => {
              const valoPlan =
                VALORANT_PHASES.find((p) => p.phase === selectedValoPhase) ||
                VALORANT_PHASES[0];
              const valoChecked = state.valorant.checkedByDate[todayKey] || [];
              return (
                <>
                  <section className="card character-banner">
                    <img
                      src="./images/shadow-monarch.jpg"
                      alt="Valorant 60-Day Mechanics Protocol"
                      className="character-banner-bg"
                      loading="lazy"
                    />
                    <div className="character-banner-scrim" />
                    <div className="character-banner-content" style={{ maxWidth: '100%' }}>
                      <span className="pill amber" style={{ marginBottom: 8 }}>
                        OPTIONAL 9:00–10:30 PM CHOICE • ANIME OR VALORANT
                      </span>
                      <h2 style={{ margin: '0 0 6px', fontSize: 22 }}>
                        Valorant 60-Day Climb ({valoPlan.targetRank})
                      </h2>
                      <p style={{ margin: '0 0 12px', fontSize: 15, color: 'var(--text-soft)' }}>
                        Only run this if you choose Valorant during your earned 9:00–10:30 PM
                        entertainment slot. Never sacrifice BCA coding, workout, or 11:00 PM sleep.
                      </p>

                      <div className="filter-pills" style={{ marginBottom: 10 }}>
                        {VALORANT_PHASES.map((p) => (
                          <button
                            key={p.phase}
                            className={
                              selectedValoPhase === p.phase ? 'btn-primary' : 'btn-secondary'
                            }
                            onClick={() => setSelectedValoPhase(p.phase)}
                          >
                            P{p.phase}: {p.daysLabel}
                          </button>
                        ))}
                      </div>

                      <div className="mentor-note" style={{ marginTop: 0 }}>
                        <strong>{valoPlan.title}:</strong> {valoPlan.keyMistakeToFix}
                      </div>
                    </div>
                  </section>

                  <section className="card">
                    <h3 style={{ margin: '0 0 10px', fontSize: 18 }}>
                      Your Valorant Profile &amp; Progress
                    </h3>
                    <div className="vitals-grid" style={{ marginBottom: 12 }}>
                      <div>
                        <label style={{ display: 'block', fontSize: 12.5, marginBottom: 5 }}>
                          Current Rank
                        </label>
                        <input
                          className="input-field"
                          value={state.valorant.currentRank}
                          onChange={(e) =>
                            setState((prev) => ({
                              ...prev,
                              valorant: { ...prev.valorant, currentRank: e.target.value },
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: 12.5, marginBottom: 5 }}>
                          Main 2 Agents (Stop Flexing 4!)
                        </label>
                        <input
                          className="input-field"
                          value={state.valorant.mainAgents}
                          onChange={(e) =>
                            setState((prev) => ({
                              ...prev,
                              valorant: { ...prev.valorant, mainAgents: e.target.value },
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: 12.5, marginBottom: 5 }}>
                          Mouse DPI &amp; In-Game Sens
                        </label>
                        <input
                          className="input-field"
                          value={state.valorant.dpiSens}
                          onChange={(e) =>
                            setState((prev) => ({
                              ...prev,
                              valorant: { ...prev.valorant, dpiSens: e.target.value },
                            }))
                          }
                        />
                      </div>
                    </div>

                    <div className="two-col">
                      <div className="tracker-counter-box">
                        <div>
                          <div className="metric-label">20m Mechanics Sessions</div>
                          <div className="metric-value" style={{ color: 'var(--cyan)' }}>
                            {state.valorant.sessionsCompleted} Done
                          </div>
                        </div>
                        <div className="tracker-btn-row">
                          <button
                            className="btn-primary btn-sm"
                            onClick={() => {
                              triggerHaptic(15);
                              setState((prev) => ({
                                ...prev,
                                valorant: {
                                  ...prev.valorant,
                                  sessionsCompleted: prev.valorant.sessionsCompleted + 1,
                                },
                              }));
                              showToast('VALORANT MECHANICS LOGGED');
                            }}
                          >
                            +1 Session
                          </button>
                          <button
                            className="btn-secondary btn-sm"
                            onClick={() =>
                              setState((prev) => ({
                                ...prev,
                                valorant: {
                                  ...prev.valorant,
                                  sessionsCompleted: Math.max(
                                    0,
                                    prev.valorant.sessionsCompleted - 1
                                  ),
                                },
                              }))
                            }
                          >
                            -1
                          </button>
                        </div>
                      </div>

                      <div className="tracker-counter-box">
                        <div>
                          <div className="metric-label">Tilt-Free Ranked Games (Ayanokoji Rule)</div>
                          <div className="metric-value" style={{ color: 'var(--emerald)' }}>
                            {state.valorant.tiltFreeGames} Games
                          </div>
                        </div>
                        <div className="tracker-btn-row">
                          <button
                            className="btn-primary btn-sm"
                            onClick={() => {
                              triggerHaptic(15);
                              setState((prev) => ({
                                ...prev,
                                valorant: {
                                  ...prev.valorant,
                                  tiltFreeGames: prev.valorant.tiltFreeGames + 1,
                                },
                              }));
                              showToast('TILT-FREE GAME LOGGED');
                            }}
                          >
                            +1 Calm Game
                          </button>
                          <button
                            className="btn-secondary btn-sm"
                            onClick={() =>
                              setState((prev) => ({
                                ...prev,
                                valorant: {
                                  ...prev.valorant,
                                  tiltFreeGames: Math.max(
                                    0,
                                    prev.valorant.tiltFreeGames - 1
                                  ),
                                },
                              }))
                            }
                          >
                            -1
                          </button>
                        </div>
                      </div>
                    </div>
                  </section>

                  <section className="card">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 8,
                        marginBottom: 12,
                      }}
                    >
                      <h3 style={{ margin: 0, fontSize: 19 }}>
                        20-Min Pre-Game Mechanics (9:00 – 9:20 PM)
                      </h3>
                      <button
                        className="btn-primary btn-sm"
                        onClick={() => startTimer('Valorant 20m Warm-Up', 20)}
                      >
                        <Play size={14} /> Full 20m Warm-Up
                      </button>
                    </div>

                    <div className="quest-list">
                      {valoPlan.warmupDrills.map((drill) => {
                        const checked = valoChecked.includes(drill.id);
                        return (
                          <div
                            key={drill.id}
                            className={`quest-card ${checked ? 'is-done' : ''}`}
                          >
                            <div className="quest-card-stack">
                              <div className="quest-meta-row">
                                <span className="quest-time-badge">
                                  {drill.durationMins} MIN DRILL
                                </span>
                                {checked && (
                                  <span className="quest-status-badge done">DONE ✓</span>
                                )}
                              </div>
                              <h4 className="quest-title">{drill.name}</h4>
                              <p className="quest-sub">{drill.cue}</p>
                              <div className="quest-actions">
                                <button
                                  className="btn-secondary"
                                  onClick={() => startTimer(drill.name, drill.durationMins)}
                                >
                                  <Clock size={15} /> {drill.durationMins}m Timer
                                </button>
                                <button
                                  className={`btn-secondary ${checked ? 'btn-check-done' : ''}`}
                                  onClick={() => toggleValorantCheck(drill.id)}
                                >
                                  {checked ? (
                                    <>
                                      <CheckCircle2 size={16} /> Done ✓
                                    </>
                                  ) : (
                                    <>
                                      <Circle size={16} /> Mark Done
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>

                  <section className="card">
                    <h3 style={{ margin: '0 0 10px', fontSize: 19 }}>
                      Ranked Execution &amp; Tilt-Free Checklist (9:20 – 10:30 PM)
                    </h3>
                    <div className="quest-list">
                      {valoPlan.matchChecklist.map((item) => {
                        const checked = valoChecked.includes(item.id);
                        return (
                          <button
                            key={item.id}
                            type="button"
                            className={`quest-card ${checked ? 'is-done' : ''}`}
                            style={{ textAlign: 'left', cursor: 'pointer' }}
                            onClick={() => toggleValorantCheck(item.id)}
                          >
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 12,
                                fontSize: 16,
                                fontWeight: 600,
                                color: 'var(--text)',
                              }}
                            >
                              {checked ? (
                                <CheckCircle2 size={20} color="var(--emerald)" style={{ flexShrink: 0 }} />
                              ) : (
                                <Circle size={20} color="var(--cyan)" style={{ flexShrink: 0 }} />
                              )}
                              <span>{item.text}</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </section>
                </>
              );
            })()
          ) : (
            <>
          {/* WHITE ROOM STRATEGIST HERO BANNER */}
          <section className="card character-banner">
            <img
              src="./images/white-room.jpg"
              alt="White Room Strategist Briefing"
              className="character-banner-bg"
              loading="lazy"
            />
            <div className="character-banner-scrim" />
            <div className="character-banner-content">
              <span className="pill violet" style={{ marginBottom: 8 }}>
                {currentBriefing.phase}
              </span>
              <h2 style={{ margin: '0 0 10px', fontSize: 22 }}>
                Day {currentBriefing.day} (M{currentBriefing.month}W{currentBriefing.week}):{' '}
                {currentBriefing.title}
              </h2>
              <div className="mentor-note" style={{ marginTop: 0, marginBottom: 8 }}>
                <strong>Mindset &amp; Observation (Ayanokoji):</strong>{' '}
                {currentBriefing.ayanokojiDrill}
              </div>
              <div
                className="mentor-note"
                style={{
                  marginTop: 0,
                  marginBottom: 8,
                  borderLeftColor: 'var(--violet)',
                  background: 'rgba(168, 85, 247, 0.1)',
                }}
              >
                <strong>Physique &amp; Discipline (Jin-woo):</strong>{' '}
                {currentBriefing.jinwooRule}
              </div>
              <div
                className="mentor-note"
                style={{
                  marginTop: 0,
                  marginBottom: 8,
                  borderLeftColor: 'var(--emerald)',
                  background: 'rgba(16, 185, 129, 0.1)',
                }}
              >
                <strong>Personality &amp; Confidence:</strong>{' '}
                {currentBriefing.personalityDrill}
              </div>
              <div
                className="mentor-note"
                style={{
                  marginTop: 0,
                  borderLeftColor: 'var(--amber)',
                  background: 'rgba(251, 191, 36, 0.1)',
                }}
              >
                <strong>Anti-Distraction Target:</strong>{' '}
                {currentBriefing.antiDistractionTarget}
              </div>
            </div>
          </section>

          <div className="two-col">
            <section className="card">
              <span className="pill" style={{ marginBottom: 8 }}>
                PLAYER CALIBRATION • {PLAYER_PROFILE.age}Y • {PLAYER_PROFILE.weightKg} KG
              </span>
              <h3 style={{ margin: '0 0 6px', fontSize: 18 }}>
                Status Radar &amp; Attribute Growth
              </h3>
              <p style={{ margin: '0 0 8px', fontSize: 12.5, color: 'var(--muted)' }}>
                {PLAYER_PROFILE.bcaTrack}
              </p>

              <StatusRadar stats={progress.stats} />

              {(
                [
                  ['STR', progress.stats.STR, 'Home Calisthenics & Strength'],
                  ['AGI', progress.stats.AGI, 'Daily Steps & Stamina'],
                  ['INT', progress.stats.INT, 'BCA Projects, DSA & Memory'],
                  ['SEN', progress.stats.SEN, 'Calm Control & Social IQ'],
                  ['VIT', progress.stats.VIT, '7-7.5h Sleep, Water & Nutrition'],
                ] as const
              ).map(([key, val, desc]) => (
                <div key={key} style={{ marginBottom: 10 }}>
                  <div className="stat-bar-row" style={{ marginBottom: 2 }}>
                    <span className="stat-name">{key}</span>
                    <div className="stat-track">
                      <div
                        className="stat-fill"
                        style={{ width: `${Math.min(100, val)}%` }}
                      />
                    </div>
                    <strong style={{ fontSize: 13, width: 32, textAlign: 'right' }}>
                      {val}
                    </strong>
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--muted)', paddingLeft: 52 }}>
                    {desc}
                  </div>
                </div>
              ))}
            </section>

            {/* NIGHT AUDIT JOURNAL */}
            <section className="card">
              <h3 style={{ margin: '0 0 6px', fontSize: 18 }}>
                10:15 PM Night Audit (Adapts Tomorrow&apos;s Plan)
              </h3>
              <p style={{ margin: '0 0 12px', fontSize: 13, color: 'var(--muted)' }}>
                Saved for today ({todayKey}). Choosing <strong>Low</strong> energy
                automatically switches tomorrow&apos;s workout to Recovery + Early Sleep.
              </p>
              <div style={{ marginBottom: 10 }}>
                <label style={{ display: 'block', fontSize: 12, marginBottom: 5 }}>
                  1. Today&apos;s Top Win (Coding / Workout / Confidence)
                </label>
                <textarea
                  rows={3}
                  className="textarea-field"
                  placeholder="e.g., Finished Week 1 push-ups + pushed React API commit..."
                  value={todayNote.win}
                  onChange={(e) => saveReflection({ win: e.target.value })}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, marginBottom: 5 }}>
                  2. Emotional Control &amp; Rational Decision Check
                </label>
                <textarea
                  rows={3}
                  className="textarea-field"
                  placeholder="e.g., Stayed calm when provoked; made an independent decision without overthinking."
                  value={todayNote.controlCheck}
                  onChange={(e) => saveReflection({ controlCheck: e.target.value })}
                />
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{ fontSize: 12, color: 'var(--muted)' }}>Mental State:</span>
                {(['Low', 'Steady', 'Locked In'] as const).map((level) => (
                  <button
                    key={level}
                    className={
                      todayNote.energy === level ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'
                    }
                    onClick={() => saveReflection({ energy: level })}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </section>
          </div>

          {/* EDITABLE STUDY & SYLLABUS PROFILE */}
          <section className="card">
            <h3 style={{ margin: '0 0 6px', fontSize: 18 }}>
              My Study Stack, College Subjects &amp; Psychology Focus (Editable)
            </h3>
            <p style={{ margin: '0 0 12px', fontSize: 13, color: 'var(--muted)' }}>
              Balanced Split: <strong>50% Coding/Projects</strong> •{' '}
              <strong>25% College Subjects</strong> •{' '}
              <strong>25% Psychology, Memory &amp; Communication</strong>. Edit anytime if
              your syllabus changes.
            </p>
            <div className="vitals-grid" style={{ marginBottom: 0 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12, marginBottom: 5 }}>
                  Coding &amp; Project Stack (50%)
                </label>
                <input
                  className="input-field"
                  value={state.studyProfile.codingStack}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      studyProfile: { ...prev.studyProfile, codingStack: e.target.value },
                    }))
                  }
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, marginBottom: 5 }}>
                  College Exam Subjects (25%)
                </label>
                <input
                  className="input-field"
                  value={state.studyProfile.collegeSubjects}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      studyProfile: {
                        ...prev.studyProfile,
                        collegeSubjects: e.target.value,
                      },
                    }))
                  }
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, marginBottom: 5 }}>
                  Psychology &amp; Mindset Focus (25%)
                </label>
                <input
                  className="input-field"
                  value={state.studyProfile.psychologyFocus}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      studyProfile: {
                        ...prev.studyProfile,
                        psychologyFocus: e.target.value,
                      },
                    }))
                  }
                />
              </div>
            </div>
          </section>

          {/* WEEKLY PROGRESS TRACKER (WEEKS 1-8) */}
          <section className="card">
            <h3 style={{ margin: '0 0 6px', fontSize: 18 }}>
              Weekly Progress Tracker (Weeks 1–8 / Month 1 &amp; Month 2)
            </h3>
            <p style={{ margin: '0 0 12px', fontSize: 13, color: 'var(--muted)' }}>
              Measurable weekly consistency across all 60 days toward your 6-month transformation.
            </p>
            <div className="snap-hint-mobile">← Swipe weeks sideways →</div>
            <div className="header-metrics weekly-snap-grid" style={{ marginTop: 0 }}>
              {weeklySummaries.map((w) => (
                <div key={w.week} className="metric-box">
                  <div className="metric-label">
                    Month {w.month} • Week {w.week}
                  </div>
                  <div className="metric-value" style={{ fontSize: 16, color: 'var(--cyan)' }}>
                    {w.clearedDays} / 7 Cleared
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 3 }}>
                    Avg {w.avgQuests} quests/day • {w.detoxDays} detox
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 60-DAY PROGRESSION GRID WITH SYSTEM GATE BANNER */}
          <section className="card character-banner">
            <img
              src="./images/system-gate.jpg"
              alt="60-Day Transformation Gate"
              className="character-banner-bg"
              loading="lazy"
            />
            <div className="character-banner-scrim" />
            <div className="character-banner-content" style={{ maxWidth: '100%' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 12,
                  flexWrap: 'wrap',
                  gap: 8,
                }}
              >
                <h3 style={{ margin: 0, fontSize: 18 }}>
                  60-Day Transformation Gate (Click any day to preview briefing)
                </h3>
                <span className="pill emerald">
                  <Flame size={12} /> {progress.completedDays} / 60 Days Cleared
                </span>
              </div>
              <div className="day-grid">
                {SIXTY_DAY_BRIEFINGS.map((b) => {
                  const k = dateKeyForProgramDay(state.startDate, b.day);
                  const doneCount = (state.completedByDate[k] || []).length;
                  const passed = doneCount >= 8;
                  const isCurrent = b.day === dayNum;
                  return (
                    <button
                      key={b.day}
                      className={`day-cell ${passed ? 'passed' : ''} ${
                        isCurrent ? 'current' : ''
                      }`}
                      onClick={() => setSelectedBriefDay(b.day)}
                      style={{
                        outline:
                          selectedBriefDay === b.day
                            ? '2px solid var(--violet)'
                            : 'none',
                      }}
                    >
                      <div style={{ fontSize: 10.5, color: 'var(--muted)' }}>
                        M{b.month} D{b.day}
                      </div>
                      <div style={{ fontSize: 16, fontWeight: 800 }}>{b.day}</div>
                      <div
                        style={{
                          fontSize: 10.5,
                          color: passed ? 'var(--emerald)' : 'var(--muted)',
                        }}
                      >
                        {passed ? 'CLEARED' : isCurrent ? 'ACTIVE' : `${doneCount} q`}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
            </>
          )}
        </div>
      )}

      {/* TAB 4: VIVO T3, APP BLOCKING & SYNC */}
      {tab === 'sync' && (
        <div key="tab-sync" className="panel-reveal">
          <div className="two-col">
            <section className="card">
              <span className="pill" style={{ marginBottom: 8 }}>
                VIVO T3 + WINDOWS APP RESTRICTION
              </span>
              <h3 style={{ margin: '0 0 10px', fontSize: 18 }}>
                Block Instagram, Facebook &amp; Games For Real
              </h3>
              <div style={{ fontSize: 13.5, lineHeight: 1.65, color: 'var(--text-soft)' }}>
                <p style={{ marginTop: 0 }}>
                  Pair <strong>Focus Lockdown Mode</strong> inside this app with your
                  device&apos;s built-in blocker in 60 seconds:
                </p>
                <p>
                  <strong>On Vivo T3 (Android):</strong>
                  <br />
                  1. Open <strong>Settings → Digital Wellbeing &amp; parental controls → Focus Mode</strong>.
                  <br />
                  2. Select <strong>Instagram, Facebook, YouTube &amp; Games</strong>.
                  <br />
                  3. Set Schedule: <strong>06:00 AM – 09:30 PM</strong> (Mon–Sat). Your
                  Vivo T3 greys out those apps and silences their notifications.
                </p>
                <p style={{ marginBottom: 0 }}>
                  <strong>On Windows Laptop:</strong>
                  <br />
                  Press <strong>Win + N</strong> → enable <strong>Do Not Disturb</strong>{' '}
                  during your 6:15 PM BCA coding sprint.
                </p>
              </div>
            </section>

            <section className="card">
              <span className="pill violet" style={{ marginBottom: 8 }}>
                INSTALL AS APP (DESKTOP + VIVO T3)
              </span>
              <h3 style={{ margin: '0 0 10px', fontSize: 18 }}>
                Standalone App &amp; APK Path
              </h3>
              <div style={{ fontSize: 13.5, lineHeight: 1.65, color: 'var(--text-soft)' }}>
                <p style={{ marginTop: 0 }}>
                  <strong>Windows Desktop App:</strong> Open in Chrome/Edge → click the{' '}
                  <strong>Install App</strong> icon in the address bar.
                </p>
                <p>
                  <strong>Vivo T3 Home-Screen App:</strong> Connect Vivo T3 to the same
                  Wi-Fi → open <code>http://192.168.1.36:5173</code> in Chrome →{' '}
                  <strong>Install App / Add to Home Screen</strong>.
                </p>
                <p style={{ marginBottom: 0 }}>
                  <strong>Native Android APK:</strong> Once Android Studio is installed
                  on your PC, this Vite project wraps cleanly with{' '}
                  <code>@capacitor/android</code> into an installable <code>.apk</code>.
                  <br />
                  <strong>Notification Permission:</strong>{' '}
                  <span style={{ color: 'var(--cyan)' }}>{notifStatus}</span>
                </p>
              </div>
            </section>
          </div>

          <section className="card">
            <span className="pill emerald" style={{ marginBottom: 8 }}>
              LIVE AUTO-UPDATES (NO APK REINSTALL NEEDED)
            </span>
            <h3 style={{ margin: '0 0 6px', fontSize: 18 }}>
              App Version &amp; Over-The-Air Update Check
            </h3>
            <p style={{ margin: '0 0 12px', fontSize: 13.5, color: 'var(--muted)' }}>
              Running Version: <strong style={{ color: 'var(--cyan)' }}>{CURRENT_APP_VERSION}</strong> •
              Once GitHub Pages is active on <code>SHYAM7870/ELEVATE</code>, every push updates your Vivo T3 automatically!
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                className="btn-primary btn-sm"
                disabled={checkingUpdate}
                onClick={async () => {
                  setCheckingUpdate(true);
                  const res = await checkForLiveUpdate();
                  setCheckingUpdate(false);
                  if (res.hasUpdate && res.latestVersion) {
                    setUpdateAvailable(res.latestVersion);
                    setUpdateModalDismissed(false);
                    showToast(`NEW UPDATE READY: ${res.latestVersion}`);
                  } else {
                    showToast('YOU ARE ON THE LATEST VERSION');
                  }
                }}
              >
                <RotateCcw size={14} />{' '}
                {checkingUpdate ? 'Checking...' : 'Check for Update'}
              </button>
              {updateAvailable && (
                <button
                  className="btn-secondary btn-sm"
                  style={{ borderColor: 'var(--emerald)', color: 'var(--emerald)' }}
                  onClick={() => applyLiveUpdateNow()}
                >
                  Install Update ({updateAvailable})
                </button>
              )}
            </div>
          </section>

          <section className="card">
            <span className="pill" style={{ marginBottom: 8 }}>
              NATIVE PHONE ALARMS (WAKE, SLEEP &amp; ALL MISSIONS)
            </span>
            <h3 style={{ margin: '0 0 6px', fontSize: 18 }}>
              Scheduled Background Phone Alarms
            </h3>
            <p style={{ margin: '0 0 12px', fontSize: 13.5, color: 'var(--muted)' }}>
              {isNativeAndroid()
                ? nativeAlarmPermitted
                  ? `${nativeAlarmCount} daily mission alarms armed on your Vivo T3 (plays custom alarm music even when minimized).`
                  : 'Tap Arm Phone Alarms below to grant Vivo T3 notification & exact-alarm permission.'
                : 'On your Vivo T3 APK, this schedules native background alarms for every enabled task (6:00 AM Wake, 11:00 PM Sleep, and every mission).'}
            </p>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
              <button
                className="btn-primary btn-sm"
                onClick={enableNotificationsAndTest}
              >
                <Bell size={14} /> Arm Phone Alarms &amp; Test (2s)
              </button>
              <button
                className="btn-secondary btn-sm"
                onClick={() =>
                  setState((prev) => ({
                    ...prev,
                    alarmsEnabled: !prev.alarmsEnabled,
                  }))
                }
              >
                {state.alarmsEnabled ? 'Master Alarms: ON' : 'Master Alarms: OFF'}
              </button>
            </div>

            <div className="quest-list" style={{ gap: 8 }}>
              {quests
                .filter((q) => q.alarmEnabled)
                .map((q) => {
                  const isOn =
                    state.alarmsEnabled && !state.disabledAlarms.includes(q.id);
                  return (
                    <div
                      key={q.id}
                      className="metric-box"
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 10,
                        padding: '10px 12px',
                      }}
                    >
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div className="quest-time" style={{ fontSize: 12.5 }}>
                          {formatTime12h(q.startTime)}
                        </div>
                        <div
                          style={{
                            fontWeight: 700,
                            fontSize: 14,
                            overflowWrap: 'break-word',
                          }}
                        >
                          {q.title}
                        </div>
                      </div>
                      <button
                        className={isOn ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'}
                        style={{ minWidth: 84 }}
                        onClick={() => toggleQuestAlarm(q.id)}
                      >
                        {isOn ? (
                          <>
                            <Bell size={13} /> ON
                          </>
                        ) : (
                          <>
                            <BellOff size={13} /> OFF
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
            </div>
          </section>

          <section className="card">
            <span className="pill" style={{ marginBottom: 8 }}>
              CUSTOM ALARM SOUND / MUSIC
            </span>
            <h3 style={{ margin: '0 0 6px', fontSize: 18 }}>
              Use Your Own Music or Anime OST as the System Alarm
            </h3>
            <p style={{ margin: '0 0 12px', fontSize: 13.5, color: 'var(--muted)' }}>
              Active Sound:{' '}
              <strong style={{ color: 'var(--cyan)' }}>
                {customAlarmName || 'Your Uploaded Alarm Music (default-alarm.mpeg)'}
              </strong>{' '}
              (built directly into the app—works on both laptop and Vivo T3).
            </p>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginBottom: 12 }}>
              <button
                className="btn-primary"
                onClick={() => audioInputRef.current?.click()}
              >
                <Upload size={15} /> Choose Audio File (.mp3 / .m4a / .wav)
              </button>
              <button
                className="btn-secondary"
                onClick={() => {
                  unlockAudio();
                  playSystemAlert('quest');
                }}
              >
                <Volume2 size={15} /> Play / Test
              </button>
              <button
                className="btn-secondary"
                onClick={() => stopAlarmSound()}
              >
                Stop Sound
              </button>
              {customAlarmName && (
                <button
                  className="btn-secondary"
                  onClick={handleResetDefaultAlarm}
                >
                  <RotateCcw size={14} /> Use Default Chime
                </button>
              )}
              <input
                ref={audioInputRef}
                type="file"
                accept="audio/*"
                style={{ display: 'none' }}
                onChange={handleCustomAudioUpload}
              />
            </div>
          </section>

          <section className="card">
            <span className="pill amber" style={{ marginBottom: 8 }}>
              PROGRESS SYNC &amp; PROGRAM RESET
            </span>
            <h3 style={{ margin: '0 0 10px', fontSize: 18 }}>
              Backup, Restore &amp; Day 1 Start Date
            </h3>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
              <button className="btn-primary" onClick={handleExportJson}>
                <Download size={15} /> Export Progress (.json)
              </button>
              <button
                className="btn-secondary"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={15} /> Import Backup
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                style={{ display: 'none' }}
                onChange={handleImportJson}
              />
            </div>

            {syncMessage && (
              <div className="mentor-note" style={{ marginBottom: 14 }}>
                {syncMessage}
              </div>
            )}

            <div className="two-col" style={{ alignItems: 'end' }}>
              <div className="metric-box">
                <label style={{ display: 'block', fontSize: 12, marginBottom: 6 }}>
                  <Calendar size={13} style={{ verticalAlign: 'middle' }} /> Day 1 Start
                  Date
                </label>
                <input
                  type="date"
                  className="input-field"
                  value={state.startDate}
                  onChange={(e) => {
                    if (!e.target.value) return;
                    setState((prev) => ({ ...prev, startDate: e.target.value }));
                  }}
                />
              </div>

              <button
                className="btn-secondary"
                style={{
                  borderColor: 'rgba(244, 63, 94, 0.45)',
                  color: 'var(--rose)',
                  height: 44,
                }}
                onClick={() => {
                  if (
                    window.confirm(
                      'Reset all 60-day progress and start fresh from Day 1 today?'
                    )
                  ) {
                    setState(getDefaultState());
                    setSyncMessage('System reset to Day 1.');
                  }
                }}
              >
                <RotateCcw size={15} /> Reset 60-Day Protocol
              </button>
            </div>
          </section>
        </div>
      )}

      {/* FLOATING MINI TIMER */}
      {activeTimer && !focusSession && (
        <TimerBar
          activeLabel={activeTimer.label}
          initialSeconds={activeTimer.seconds}
          timerKey={activeTimer.key}
          onCompleteQuest={
            activeTimer.questId
              ? () => {
                  if (!todayCompleted.includes(activeTimer.questId!)) {
                    toggleQuestComplete(activeTimer.questId!);
                  }
                }
              : undefined
          }
          onClose={() => setActiveTimer(null)}
        />
      )}

      {/* FULL-SCREEN FOCUS LOCKDOWN OVERLAY */}
      {focusSession && (
        <FocusOverlay
          label={focusSession.label}
          initialSeconds={focusSession.seconds}
          steps={focusSession.steps}
          mentorTip={focusSession.mentorTip}
          musicPlayer={musicPlayer}
          onComplete={() => {
            if (focusSession.questId && !todayCompleted.includes(focusSession.questId)) {
              toggleQuestComplete(focusSession.questId);
            }
          }}
          onAbortWithPenalty={logPenalty}
          onClose={() => setFocusSession(null)}
        />
      )}
    </div>
  );
}

export default App;
