import { QuestItem, StatKey, SystemState } from '../types';
import { getQuestsForMode } from '../data/schedule';

const STORAGE_KEY = 'monarch_system_state_v1';

export function getDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDayNumber(startDateStr: string, today = new Date()): number {
  const [y, m, d] = startDateStr.split('-').map(Number);
  const start = new Date(y, (m || 1) - 1, d || 1);
  const current = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const diffDays = Math.floor((current.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  return Math.max(1, Math.min(60, diffDays));
}

export function getDefaultState(): SystemState {
  const today = new Date();
  const isSunday = today.getDay() === 0;
  return {
    startDate: getDateKey(today),
    mode: isSunday ? 'holiday' : 'college',
    theme: 'dark',
    completedByDate: {},
    workoutChecksByDate: {},
    waterLitersByDate: {},
    socialDetoxByDate: {},
    notesByDate: {},
    customTimes: {},
    alarmsEnabled: true,
    disabledAlarms: [],
    firedAlarmsByDate: {},
    penaltiesByDate: {},
    bcaMetrics: {
      dsaSolved: 0,
      projectCommits: 0,
      mockInterviews: 0,
    },
    studyProfile: {
      codingStack: 'PHP, MySQL, Laravel, WordPress & Core Java',
      collegeSubjects: 'PHP, Laravel, Java, Entrepreneurship & Financial Management',
      psychologyFocus:
        'Memory & Concentration, Emotional Control, Human Behavior, Observation, Strategic Thinking & Communication',
    },
    valorant: {
      currentRank: 'Silver 3',
      mainAgents: 'Jett / Reyna (or Chamber / Sage)',
      dpiSens: '800 DPI • 0.35 Sens',
      sessionsCompleted: 0,
      tiltFreeGames: 0,
      checkedByDate: {},
    },
    lastPhotoDate: null,
  };
}

export function loadSystemState(): SystemState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<SystemState>;
    const defaults = getDefaultState();
    return {
      ...defaults,
      ...parsed,
      theme: parsed.theme === 'light' ? 'light' : 'dark',
      completedByDate: parsed.completedByDate || {},
      workoutChecksByDate: parsed.workoutChecksByDate || {},
      waterLitersByDate: parsed.waterLitersByDate || {},
      socialDetoxByDate: parsed.socialDetoxByDate || {},
      notesByDate: parsed.notesByDate || {},
      customTimes: parsed.customTimes || {},
      disabledAlarms: parsed.disabledAlarms || [],
      firedAlarmsByDate: parsed.firedAlarmsByDate || {},
      penaltiesByDate: parsed.penaltiesByDate || {},
      bcaMetrics: parsed.bcaMetrics || defaults.bcaMetrics,
      studyProfile: parsed.studyProfile || defaults.studyProfile,
      valorant: parsed.valorant
        ? { ...defaults.valorant, ...parsed.valorant, checkedByDate: parsed.valorant.checkedByDate || {} }
        : defaults.valorant,
    };
  } catch {
    return getDefaultState();
  }
}

export function saveSystemState(state: SystemState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
}

export interface ComputedStats {
  totalXp: number;
  completedDays: number;
  streak: number;
  stats: Record<StatKey, number>;
  todayPct: number;
  todayXp: number;
}

export function computeProgress(state: SystemState): ComputedStats {
  const todayKey = getDateKey();
  const todayQuests = getQuestsForMode(state.mode, state.customTimes);
  const collegeQuests = getQuestsForMode('college', state.customTimes);
  const questLookup = new Map<string, QuestItem>();
  [...collegeQuests, ...getQuestsForMode('holiday', state.customTimes)].forEach((q) => {
    questLookup.set(q.id, q);
  });

  const stats: Record<StatKey, number> = {
    STR: 12,
    AGI: 12,
    INT: 12,
    SEN: 12,
    VIT: 12,
  };

  let totalXp = 0;
  let completedDays = 0;

  Object.entries(state.completedByDate).forEach(([dateKey, ids]) => {
    let dayCount = 0;
    ids.forEach((id) => {
      const q = questLookup.get(id);
      if (q) {
        totalXp += q.xp;
        stats[q.statBoost] += Math.round(q.xp / 15);
        dayCount += 1;
      } else if (id === 'q-adaptive-bonus') {
        totalXp += 60;
        stats.SEN += 3;
      } else if (id === 'q-adaptive-penalty') {
        totalXp += 40;
        stats.STR += 2;
      }
    });
    if (state.socialDetoxByDate[dateKey]) {
      totalXp += 40;
      stats.SEN += 2;
    }
    if ((state.waterLitersByDate[dateKey] || 0) >= 3) {
      totalXp += 20;
      stats.VIT += 1;
    }
    if (dayCount >= 8) {
      completedDays += 1;
    }
  });

  totalXp +=
    state.bcaMetrics.dsaSolved * 15 +
    state.bcaMetrics.projectCommits * 25 +
    state.bcaMetrics.mockInterviews * 20;
  stats.INT += Math.min(40, state.bcaMetrics.dsaSolved + state.bcaMetrics.projectCommits * 2);
  stats.SEN += Math.min(25, state.bcaMetrics.mockInterviews * 2);

  let streak = 0;
  const cursor = new Date();
  for (let i = 0; i < 65; i++) {
    const k = getDateKey(cursor);
    const done = (state.completedByDate[k] || []).length;
    if (done >= 8) {
      streak += 1;
    } else if (i === 0) {
      // Today still in progress
    } else {
      break;
    }
    cursor.setDate(cursor.getDate() - 1);
  }

  const todayDoneIds = state.completedByDate[todayKey] || [];
  const trackable = todayQuests.filter((q) => !q.isSleepLock);
  const todayCompletedCount = trackable.filter((q) => todayDoneIds.includes(q.id)).length;
  const todayPct = trackable.length > 0 ? Math.round((todayCompletedCount / trackable.length) * 100) : 0;

  let todayXp = 0;
  todayDoneIds.forEach((id) => {
    const q = questLookup.get(id);
    if (q) todayXp += q.xp;
  });

  return { totalXp, completedDays, streak, stats, todayPct, todayXp };
}

export function dateKeyForProgramDay(startDateStr: string, dayNum: number): string {
  const [y, m, d] = startDateStr.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + (dayNum - 1));
  return getDateKey(dt);
}

export interface WeeklySummaryRow {
  week: number;
  month: 1 | 2;
  clearedDays: number;
  avgQuests: number;
  detoxDays: number;
}

export function getWeeklySummaries(state: SystemState): WeeklySummaryRow[] {
  const rows: WeeklySummaryRow[] = [];
  for (let w = 1; w <= 8; w++) {
    const startDay = (w - 1) * 7 + 1;
    const endDay = Math.min(60, w * 7);
    let clearedDays = 0;
    let totalQuests = 0;
    let detoxDays = 0;
    const span = endDay - startDay + 1;

    for (let d = startDay; d <= endDay; d++) {
      const k = dateKeyForProgramDay(state.startDate, d);
      const count = (state.completedByDate[k] || []).length;
      totalQuests += count;
      if (count >= 8) clearedDays += 1;
      if (state.socialDetoxByDate[k]) detoxDays += 1;
    }

    rows.push({
      week: w,
      month: w <= 4 ? 1 : 2,
      clearedDays,
      avgQuests: Math.round((totalQuests / span) * 10) / 10,
      detoxDays,
    });
  }
  return rows;
}
