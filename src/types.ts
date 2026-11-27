export type QuestCategory =
  | 'wake'
  | 'fitness'
  | 'coding'
  | 'mindset'
  | 'college_prep'
  | 'commute'
  | 'college'
  | 'nutrition'
  | 'reward'
  | 'sleep';

export type StatKey = 'STR' | 'AGI' | 'INT' | 'SEN' | 'VIT';

export type ThemeMode = 'dark' | 'light';

export interface QuestItem {
  id: string;
  startTime: string; // HH:MM 24h
  endTime: string;   // HH:MM 24h
  title: string;
  subtitle: string;
  category: QuestCategory;
  statBoost: StatKey;
  xp: number;
  steps: string[];
  timerMinutes: number;
  alarmEnabled: boolean;
  isCollegeLock?: boolean;
  isSleepLock?: boolean;
  isAdaptiveInjected?: boolean;
  mentorTip: string;
}

export interface WorkoutExercise {
  id: string;
  name: string;
  target: string;
  restSeconds: number;
  focusCue: string;
}

export interface DailyWorkoutPlan {
  weekday: number; // 0 = Sun ... 6 = Sat
  shortName: string;
  dayName: string;
  focus: string;
  durationLabel: string;
  warmup: string[];
  month1Exercises: WorkoutExercise[];
  month2Exercises: WorkoutExercise[];
  finisher: string;
}

export interface WorkoutWeekPlan {
  week: number;
  month: 1 | 2;
  rankLabel: string;
  title: string;
  subtitle: string;
  rounds: number;
  warmup: string[];
  exercises: WorkoutExercise[];
  finisher: string;
}

export interface DayBriefing {
  day: number;
  month: 1 | 2;
  week: number;
  phase: string;
  title: string;
  ayanokojiDrill: string;
  jinwooRule: string;
  personalityDrill: string;
  antiDistractionTarget: string;
}

export interface DailyReflection {
  win: string;
  controlCheck: string;
  energy: 'Low' | 'Steady' | 'Locked In';
}

export interface BcaTrackerMetrics {
  dsaSolved: number;
  projectCommits: number;
  mockInterviews: number;
}

export interface StudyProfile {
  codingStack: string;
  collegeSubjects: string;
  psychologyFocus: string;
}

export interface ValorantProfile {
  currentRank: string;
  mainAgents: string;
  dpiSens: string;
  sessionsCompleted: number;
  tiltFreeGames: number;
  checkedByDate: Record<string, string[]>;
}

export type ScheduleMode = 'college' | 'holiday';

export interface AdaptiveSummary {
  statusLabel: string;
  statusTone: 'cyan' | 'emerald' | 'amber' | 'rose' | 'violet';
  reason: string;
  monthNumber: 1 | 2;
  weekNumber: number;
  weekdayName: string;
  workoutFocus: string;
  codingFocus: string;
  isRecoveryDay: boolean;
  hasPenaltyToday: boolean;
  hasMomentumBonus: boolean;
  yesterdayPct: number | null;
}

export interface SystemState {
  startDate: string; // YYYY-MM-DD
  mode: ScheduleMode;
  theme: ThemeMode;
  completedByDate: Record<string, string[]>;
  workoutChecksByDate: Record<string, string[]>;
  waterLitersByDate: Record<string, number>;
  socialDetoxByDate: Record<string, boolean>;
  notesByDate: Record<string, DailyReflection>;
  customTimes: Record<string, { startTime: string; endTime: string }>;
  alarmsEnabled: boolean;
  disabledAlarms: string[];
  firedAlarmsByDate: Record<string, string[]>;
  penaltiesByDate: Record<string, string[]>;
  bcaMetrics: BcaTrackerMetrics;
  studyProfile: StudyProfile;
  valorant: ValorantProfile;
  lastPhotoDate?: string | null;
}
