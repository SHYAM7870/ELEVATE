import { AdaptiveSummary, SystemState } from '../types';
import { getDateKey, getDayNumber } from './storage';

interface DayFocusTemplate {
  weekdayName: string;
  workoutFocusM1: string;
  workoutFocusM2: string;
  codingFocusM1: string;
  codingFocusM2: string;
  collegeFocus: string;
  psychologyFocus: string;
}

const WEEKDAY_TEMPLATES: Record<number, DayFocusTemplate> = {
  0: {
    weekdayName: 'Sunday',
    workoutFocusM1: 'Outdoor Walk (8K–10K Steps) & Full-Body Mobility',
    workoutFocusM2: 'Outdoor Walk + 6 Light Strides & Deep Mobility',
    codingFocusM1: 'PHP/MySQL & WordPress Mini-Project Weekly Build & Review',
    codingFocusM2: 'Laravel MVC Project Architecture & GitHub Deploy',
    collegeFocus: 'Weekly Revision: Financial Management & Entrepreneurship Notes',
    psychologyFocus: 'Deep Reading (20+ pages: Human Behavior / Strategy / Memory)',
  },
  1: {
    weekdayName: 'Monday',
    workoutFocusM1: 'Upper Push: Chest Shelf, Broad Shoulders & Triceps',
    workoutFocusM2: 'Pseudo-Planche, Elevated Pike & Archer Push-Ups',
    codingFocusM1: 'PHP Fundamentals + Forms, Sessions & MySQL CRUD Logic',
    codingFocusM2: 'Laravel Routing, Controllers & Eloquent ORM Build',
    collegeFocus: 'PHP Theory + Entrepreneurship Concepts (Active Recall)',
    psychologyFocus: 'Memory & Concentration: Active Recall + 40m Zero-Switch Focus',
  },
  2: {
    weekdayName: 'Tuesday',
    workoutFocusM1: 'Lower Body Power, Glutes & Core Tightening',
    workoutFocusM2: 'Assisted Pistols, Jump Squats & Dragon Flag Negatives',
    codingFocusM1: 'Core Java OOP Basics + Problem-Solving Logic (No Rush)',
    codingFocusM2: 'Java Logic + Laravel Blade & Validation Practice',
    collegeFocus: 'Java College Syllabus + Financial Management Ratios/Notes',
    psychologyFocus: 'Human Behavior, Observation & Body Language in College',
  },
  3: {
    weekdayName: 'Wednesday',
    workoutFocusM1: 'Back Width (V-Taper), Arms & Posture Reset',
    workoutFocusM2: 'Single-Arm Sheet Rows, Rear Delts & Arm Superset',
    codingFocusM1: 'MySQL Queries (JOINs, Auth Tables) + PHP Backend Integration',
    codingFocusM2: 'Laravel Auth, Middleware & Database Relationships',
    collegeFocus: 'Laravel Theory + Entrepreneurship Case Study',
    psychologyFocus: 'Emotional Control & Calm Under Pressure (Ayanokoji Pause Rule)',
  },
  4: {
    weekdayName: 'Thursday',
    workoutFocusM1: 'Active Core Armor, Mobility & 30m Brisk Walk',
    workoutFocusM2: 'Hollow Rocks, L-Sit Tuck, Hindu Flow & Walk',
    codingFocusM1: 'WordPress Themes/Plugins & PHP Project UI Polish',
    codingFocusM2: 'Laravel API / Admin Dashboard Feature Build',
    collegeFocus: 'Financial Management Numericals/Theory + PHP Revision',
    psychologyFocus: 'Strategic Thinking & Rational Decisions (Cut Overthinking)',
  },
  5: {
    weekdayName: 'Friday',
    workoutFocusM1: 'Full-Body Calisthenics Circuit & Stamina',
    workoutFocusM2: 'Explosive Push/Squat/Row Density Circuit (5 Rounds)',
    codingFocusM1: 'Debug & Refactor This Week\'s PHP / Java / MySQL Code',
    codingFocusM2: 'Laravel Full-Stack Integration + Spoken Project Explanation',
    collegeFocus: 'Java / Laravel Viva Questions + 20m Spoken Confidence Drill',
    psychologyFocus: 'Communication & Social Intelligence (Listen 70%, Speak Clearly 30%)',
  },
  6: {
    weekdayName: 'Saturday',
    workoutFocusM1: 'Weekly Rep Benchmark Test & Arm/Shoulder Pump',
    workoutFocusM2: 'Monarch Benchmark Test + 100-Rep Challenge',
    codingFocusM1: 'Push Weekly PHP/WordPress/Java Progress to GitHub',
    codingFocusM2: 'Laravel Portfolio Polish + Entrepreneurship/Finance Quiz',
    collegeFocus: 'Weekly Combined Mock Test (PHP, Java, Finance, Entrepreneurship)',
    psychologyFocus: 'Weekly Rational Data Audit (Observe Habits & Cut 1 Distraction)',
  },
};

export function buildAdaptiveSummary(
  state: SystemState,
  now = new Date()
): AdaptiveSummary {
  const dayNum = getDayNumber(state.startDate, now);
  const monthNumber: 1 | 2 = dayNum <= 30 ? 1 : 2;
  const weekNumber = Math.min(8, Math.ceil(dayNum / 7));
  const weekday = now.getDay();
  const tpl = WEEKDAY_TEMPLATES[weekday] || WEEKDAY_TEMPLATES[1];

  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const yKey = getDateKey(yesterday);
  const yDoneIds = state.completedByDate[yKey] || [];
  const yPenalties = state.penaltiesByDate[yKey] || [];
  const yNote = state.notesByDate[yKey];

  const hasYesterdayData =
    yDoneIds.length > 0 || yPenalties.length > 0 || Boolean(yNote);
  const yesterdayPct = hasYesterdayData
    ? Math.min(100, Math.round((yDoneIds.length / 15) * 100))
    : null;

  const isRecoveryDay = yNote?.energy === 'Low';
  const missedWorkoutYesterday =
    hasYesterdayData && !yDoneIds.includes('q-workout');
  const hasPenaltyToday =
    yPenalties.length > 0 || (yesterdayPct !== null && yesterdayPct < 50);
  const hasMomentumBonus =
    !hasPenaltyToday &&
    !isRecoveryDay &&
    yesterdayPct !== null &&
    yesterdayPct >= 80;

  let statusLabel = `${tpl.weekdayName} // Month ${monthNumber} Week ${weekNumber}`;
  let statusTone: AdaptiveSummary['statusTone'] = 'cyan';
  let reason = `50% ${tpl.codingFocusM1.split('+')[0].trim()} • 25% College (${tpl.collegeFocus.split('+')[0].trim()}) • 25% Psychology.`;

  if (isRecoveryDay) {
    statusLabel = 'RECOVERY & SLEEP RESET MODE';
    statusTone = 'amber';
    reason =
      'Yesterday logged Low energy—today shifts morning training to mobility/posture recovery and prioritizes an earlier sleep reset.';
  } else if (hasPenaltyToday) {
    statusLabel = 'ADAPTIVE PENALTY & RESET DAY';
    statusTone = 'rose';
    reason =
      yPenalties.length > 0
        ? 'Yesterday had a Focus Lockdown abort—today injects a Penalty Reset quest to restore discipline.'
        : `Yesterday finished at ${yesterdayPct}% (<50%)—today injects a Catch-Up Quest to rebuild momentum.`;
  } else if (missedWorkoutYesterday) {
    statusLabel = 'CATCH-UP TRAINING ADAPTATION';
    statusTone = 'violet';
    reason =
      'Yesterday’s workout was skipped—today upgrades physical focus to full-body compound catch-up.';
  } else if (hasMomentumBonus) {
    statusLabel = 'S-RANK MOMENTUM OVERDRIVE';
    statusTone = 'emerald';
    reason = `Yesterday cleared ${yesterdayPct}%! Bonus S-Rank psychology & skill quest unlocked today (+60 XP).`;
  }

  return {
    statusLabel,
    statusTone,
    reason,
    monthNumber,
    weekNumber,
    weekdayName: tpl.weekdayName,
    workoutFocus: isRecoveryDay
      ? '30m Mobility, Posture Reset & Core Stability (Recovery)'
      : missedWorkoutYesterday
      ? `Catch-Up Full-Body + ${monthNumber === 1 ? tpl.workoutFocusM1 : tpl.workoutFocusM2}`
      : monthNumber === 1
      ? tpl.workoutFocusM1
      : tpl.workoutFocusM2,
    codingFocus: monthNumber === 1 ? tpl.codingFocusM1 : tpl.codingFocusM2,
    isRecoveryDay,
    hasPenaltyToday,
    hasMomentumBonus,
    yesterdayPct,
  };
}

export function getWeekdayMindsetCue(dayOfWeek: number): string {
  return (WEEKDAY_TEMPLATES[dayOfWeek] || WEEKDAY_TEMPLATES[1]).psychologyFocus;
}

export function getWeekdayCollegeCue(dayOfWeek: number): string {
  return (WEEKDAY_TEMPLATES[dayOfWeek] || WEEKDAY_TEMPLATES[1]).collegeFocus;
}
