import { AdaptiveSummary, QuestItem, ScheduleMode } from '../types';
import { getWeekdayCollegeCue, getWeekdayMindsetCue } from '../utils/adaptive';
import { WEEKLY_DAILY_WORKOUTS } from './program';

export const COLLEGE_DAY_QUESTS: QuestItem[] = [
  {
    id: 'q-wake',
    startTime: '06:00',
    endTime: '06:15',
    title: 'Wake Protocol: Anchor Your Sleep',
    subtitle: 'Up on 1st alarm, 500ml water, sunlight, zero IG/FB.',
    category: 'wake',
    statBoost: 'SEN',
    xp: 35,
    timerMinutes: 15,
    alarmEnabled: true,
    steps: [
      'Days 1-4 tip: if sleep was 1-2 AM, edit wake to 06:30 AM first, then lock 06:00 AM by Day 5',
      'Drink 500ml water + splash cold water on face + natural sunlight',
      'Make bed immediately — zero Instagram, Facebook, or YouTube',
    ],
    mentorTip: 'Win the first 15 minutes and you remove morning overthinking.',
  },
  {
    id: 'q-workout',
    startTime: '06:15',
    endTime: '07:05',
    title: 'Shadow Monarch Home Workout',
    subtitle: 'Progressive bodyweight training (181cm/65kg natural recomposition).',
    category: 'fitness',
    statBoost: 'STR',
    xp: 90,
    timerMinutes: 50,
    alarmEnabled: true,
    steps: [
      'Complete 4-min posture & shoulder warm-up',
      'Execute today\'s weekday focus in the Workout tab with 3s controlled negatives',
      'Stay consistent—never skip twice in a row',
    ],
    mentorTip: 'Gradual progressive overload + Indian protein builds a strong, athletic frame naturally.',
  },
  {
    id: 'q-code-am',
    startTime: '07:05',
    endTime: '07:35',
    title: 'Morning Programming & Logic Sprint',
    subtitle: '30-min focused PHP, MySQL, Laravel, or Core Java logic (step-by-step).',
    category: 'coding',
    statBoost: 'INT',
    xp: 65,
    timerMinutes: 30,
    alarmEnabled: true,
    steps: [
      'Practice 1-2 small PHP/Java/MySQL exercises from scratch without rushing',
      'If stuck on syntax, write the logic in plain English first, then code it',
      'Note 1 concept you learned using active recall',
    ],
    mentorTip: 'You don\'t need to know everything on Day 1—30 focused minutes every morning builds real coding confidence.',
  },
  {
    id: 'q-mind',
    startTime: '07:35',
    endTime: '08:05',
    title: 'Psychology, Memory & Behavior Study',
    subtitle: 'Reading & drills: Human behavior, emotional control, memory & rational thinking.',
    category: 'mindset',
    statBoost: 'SEN',
    xp: 45,
    timerMinutes: 30,
    alarmEnabled: true,
    steps: [
      'Read 10-15 pages on psychology, human behavior, communication, or memory',
      '3 minutes slow breathing (4s in, 6s out) to quiet overthinking',
      'Review today\'s Ayanokoji observation & rational decision drill',
    ],
    mentorTip: 'Understanding human behavior starts with observing your own impulses calmly.',
  },
  {
    id: 'q-bagprep',
    startTime: '08:05',
    endTime: '08:30',
    title: 'Prep Gear & Posture Stretch',
    subtitle: 'Pack laptop/notes, 1L+ water bottle, tiffin, 2-min doorway stretch.',
    category: 'college_prep',
    statBoost: 'VIT',
    xp: 25,
    timerMinutes: 25,
    alarmEnabled: true,
    steps: [
      'Pack books, charger, pen, and water bottle',
      '2 minutes doorway chest/shoulder stretch so your ~6\'0" posture stays tall',
    ],
    mentorTip: 'Preparation eliminates morning stress.',
  },
  {
    id: 'q-ready',
    startTime: '08:30',
    endTime: '09:15',
    title: 'College Ready + 30g Protein Breakfast',
    subtitle: 'Bath, crisp grooming, and clean Indian protein breakfast.',
    category: 'college_prep',
    statBoost: 'VIT',
    xp: 50,
    timerMinutes: 45,
    alarmEnabled: true,
    steps: [
      'Bath & neat grooming (self-respect starts with how you present yourself)',
      'Eat 30g+ protein breakfast (eggs/paneer/soya/milk + rotis or oats)',
      'Leave home on time at 09:15 AM sharp',
    ],
    mentorTip: 'Never skip breakfast at 65 kg / 181 cm.',
  },
  {
    id: 'q-commute-in',
    startTime: '09:15',
    endTime: '10:00',
    title: 'Commute In: Audio / Observation',
    subtitle: '45-min travel: interview/tech audio or calm observation (NO Reels).',
    category: 'commute',
    statBoost: 'SEN',
    xp: 30,
    timerMinutes: 45,
    alarmEnabled: true,
    steps: [
      'Listen to tech/communication audio OR observe calmly',
      'Keep Instagram & Facebook completely closed',
    ],
    mentorTip: 'Don\'t fry your focus with short-form reels before class.',
  },
  {
    id: 'q-college',
    startTime: '10:00',
    endTime: '17:00',
    title: 'COLLEGE LOCK (10 AM – 5 PM)',
    subtitle: 'Home tasks paused. Practice posture, social intelligence & clean tiffin.',
    category: 'college',
    statBoost: 'INT',
    xp: 80,
    timerMinutes: 60,
    alarmEnabled: true,
    isCollegeLock: true,
    steps: [
      'Sit upright in lectures; make calm eye contact when speaking',
      'Eat home tiffin + drink 2L water (avoid fried samosas & sugary drinks)',
      'Listen actively, speak concisely, and stay independent of campus drama',
    ],
    mentorTip: 'Use college hours to build real-world communication and composure.',
  },
  {
    id: 'q-commute-out',
    startTime: '17:00',
    endTime: '17:30',
    title: 'Commute Home: Mental Reset',
    subtitle: 'Drop college stress outside; decide your exact 6:15 PM coding task.',
    category: 'commute',
    statBoost: 'SEN',
    xp: 25,
    timerMinutes: 30,
    alarmEnabled: true,
    steps: [
      '5 slow breaths before walking through your door',
      'Pick 1 concrete feature or problem for 6:15 PM',
    ],
    mentorTip: 'Protect your 5:30 PM transition so the evening isn\'t lost to your phone.',
  },
  {
    id: 'q-walk',
    startTime: '17:30',
    endTime: '18:10',
    title: 'Reset, Protein Snack & 20m Walk',
    subtitle: 'Wash face, clean Indian snack (chana/soya/milk/eggs), 20m brisk walk.',
    category: 'fitness',
    statBoost: 'AGI',
    xp: 55,
    timerMinutes: 40,
    alarmEnabled: true,
    steps: [
      'Wash face, change clothes, eat clean protein snack',
      'Walk briskly 20 mins (keeps waist tight while protecting muscle)',
    ],
    mentorTip: 'Walking resets mental fatigue before your evening coding build.',
  },
  {
    id: 'q-bca-deep',
    startTime: '18:10',
    endTime: '19:30',
    title: 'Coding & Project Build (50% Focus)',
    subtitle: '80-min Focus Lockdown: PHP / MySQL / Laravel / WordPress / Java hands-on build.',
    category: 'coding',
    statBoost: 'INT',
    xp: 110,
    timerMinutes: 40,
    alarmEnabled: true,
    steps: [
      'Sprint 1 (40m): Build today\'s PHP/Laravel/WordPress/Java module step-by-step',
      '5m stand & water (no social media)',
      'Sprint 2 (35m): Test it locally, fix errors calmly, and log 1 GitHub/progress commit',
    ],
    mentorTip: 'Even if you feel unsure of a language right now, building small working modules daily makes it click fast.',
  },
  {
    id: 'q-skill',
    startTime: '19:30',
    endTime: '20:30',
    title: 'College Syllabus & Spoken Confidence (25%+)',
    subtitle: '60-min split: Entrepreneurship, Financial Management, PHP/Laravel/Java theory + speaking.',
    category: 'coding',
    statBoost: 'INT',
    xp: 70,
    timerMinutes: 60,
    alarmEnabled: true,
    steps: [
      '40m college subjects using active recall (Financial Management / Entrepreneurship / Java / PHP / Laravel)',
      '20m practice explaining one concept or business/code idea out loud calmly & clearly',
    ],
    mentorTip: 'Finish your college study before dinner so your post-dinner evening feels earned and relaxed.',
  },
  {
    id: 'q-dinner',
    startTime: '20:30',
    endTime: '21:00',
    title: 'High-Protein Home Dinner',
    subtitle: '30g+ protein dinner with family (paneer/soya/dal/eggs/chicken) — zero screens.',
    category: 'nutrition',
    statBoost: 'VIT',
    xp: 40,
    timerMinutes: 30,
    alarmEnabled: true,
    steps: [
      'Ensure a clear protein portion alongside rotis/sabzi',
      'Eat mindfully with family away from anime or phone',
    ],
    mentorTip: 'Healthy Indian home nutrition fuels overnight recovery.',
  },
  {
    id: 'q-reward',
    startTime: '21:00',
    endTime: '22:30',
    title: 'Entertainment Window (1h – 1h 30m MAX)',
    subtitle: 'Earned Anime / Gaming (90m max) ONLY if ≥70% done & no active penalty.',
    category: 'reward',
    statBoost: 'SEN',
    xp: 25,
    timerMinutes: 90,
    alarmEnabled: true,
    steps: [
      'Enjoy 1 hour to 1h 30m of Anime or Gaming guilt-free once daytime quests are done',
      'Start the 60m or 90m timer BEFORE opening games/anime',
      'Hard stop at 10:30 PM sharp—prove you control your dopamine',
    ],
    mentorTip: '1 to 1.5 hours of planned entertainment prevents midnight binge relapses and keeps a 60-day streak realistic.',
  },
  {
    id: 'q-audit',
    startTime: '22:30',
    endTime: '23:00',
    title: 'Night Audit & Rational Reflection',
    subtitle: 'Log win, emotional check, prep clothes, phone across room.',
    category: 'mindset',
    statBoost: 'SEN',
    xp: 45,
    timerMinutes: 30,
    alarmEnabled: true,
    steps: [
      'Write today\'s Win + Emotional Control check in Mentor tab',
      'Set workout clothes ready for morning',
      'Charge Vivo T3 away from your bed',
    ],
    mentorTip: 'Track honestly so tomorrow\'s System adapts accurately.',
  },
  {
    id: 'q-sleep',
    startTime: '23:00',
    endTime: '06:00',
    title: 'SLEEP LOCK (7h 00m Recovery)',
    subtitle: 'Lights out at 11:00 PM. 7 hours sleep is non-negotiable for muscle & memory.',
    category: 'sleep',
    statBoost: 'VIT',
    xp: 50,
    timerMinutes: 15,
    alarmEnabled: true,
    isSleepLock: true,
    steps: [
      'Dark room, zero screens after 11:00 PM',
      '7–7.5h sleep restores focus, mood, and hormone balance',
    ],
    mentorTip: 'Growth happens during recovery, not when scrolling at 1 AM.',
  },
];

export const HOLIDAY_DAY_QUESTS: QuestItem[] = [
  COLLEGE_DAY_QUESTS[0],
  COLLEGE_DAY_QUESTS[1],
  {
    id: 'h-code-1',
    startTime: '07:05',
    endTime: '08:30',
    title: 'Morning DSA & Logic Sprint',
    subtitle: '85-min uninterrupted programming & interview prep.',
    category: 'coding',
    statBoost: 'INT',
    xp: 90,
    timerMinutes: 50,
    alarmEnabled: true,
    steps: [
      'Solve 2-3 interview coding problems cleanly',
      'Review edge cases & complexity',
    ],
    mentorTip: 'Sundays & holidays build massive separation calmly.',
  },
  {
    id: 'h-breakfast',
    startTime: '08:30',
    endTime: '09:30',
    title: 'Bath, Fresh & 30g Protein Breakfast',
    subtitle: 'Clean morning reset + full home breakfast.',
    category: 'college_prep',
    statBoost: 'VIT',
    xp: 45,
    timerMinutes: 45,
    alarmEnabled: true,
    steps: ['Shower & grooming', '30g+ protein home breakfast'],
    mentorTip: 'Keep the same standard on holidays that you keep on college days.',
  },
  {
    id: 'h-study-2',
    startTime: '09:30',
    endTime: '11:30',
    title: 'Full-Stack Capstone Deep Build',
    subtitle: '2-hour project architecture, coding & deployment sprint.',
    category: 'coding',
    statBoost: 'INT',
    xp: 120,
    timerMinutes: 55,
    alarmEnabled: true,
    steps: [
      'Block 1 (55m): Build & test core module',
      '10m walk & water',
      'Block 2 (55m): Deploy or polish UI/README',
    ],
    mentorTip: 'Build real proof you can explain confidently in interviews.',
  },
  {
    id: 'h-lunch',
    startTime: '11:30',
    endTime: '13:30',
    title: 'Clean Lunch, Tidy Room & Rest',
    subtitle: 'Protein lunch, organize desk, help family, optional 25m nap.',
    category: 'nutrition',
    statBoost: 'VIT',
    xp: 40,
    timerMinutes: 60,
    alarmEnabled: true,
    steps: ['Tidy desk & cables', 'Balanced protein lunch', 'Zero afternoon gaming spiral'],
    mentorTip: 'An organized room supports a calm mind.',
  },
  {
    id: 'h-read',
    startTime: '13:30',
    endTime: '15:30',
    title: 'Weekly Progress Audit & Deep Reading',
    subtitle: 'Review weekly stats, plan Mon-Sat goals, read 20+ pages.',
    category: 'mindset',
    statBoost: 'SEN',
    xp: 75,
    timerMinutes: 45,
    alarmEnabled: true,
    steps: [
      'Check Weekly Progress table in Mentor tab',
      'Read 20+ pages & write 3 priorities for the week ahead',
    ],
    mentorTip: 'Measure progress weekly instead of guessing.',
  },
  {
    id: 'h-cardio',
    startTime: '15:30',
    endTime: '17:30',
    title: 'Outdoor Walk & Mobility Stretch',
    subtitle: '8,000-10,000 steps + full-body posture mobility.',
    category: 'fitness',
    statBoost: 'AGI',
    xp: 80,
    timerMinutes: 45,
    alarmEnabled: true,
    steps: ['45m brisk outdoor walk in daylight', '15m chest, hip & hamstring mobility'],
    mentorTip: 'Sunlight + walking resets sleep rhythm naturally.',
  },
  COLLEGE_DAY_QUESTS[10],
  COLLEGE_DAY_QUESTS[11],
  COLLEGE_DAY_QUESTS[12],
  COLLEGE_DAY_QUESTS[13],
  COLLEGE_DAY_QUESTS[14],
  COLLEGE_DAY_QUESTS[15],
];

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function formatTime12h(hhmm: string): string {
  const [hRaw, m] = hhmm.split(':').map(Number);
  const h = hRaw % 24;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function getQuestsForMode(
  mode: ScheduleMode,
  customTimes: Record<string, { startTime: string; endTime: string }>,
  adaptive?: AdaptiveSummary,
  now = new Date()
): QuestItem[] {
  const base = mode === 'college' ? COLLEGE_DAY_QUESTS : HOLIDAY_DAY_QUESTS;
  const weekdayCue = getWeekdayMindsetCue(now.getDay());
  const collegeCue = getWeekdayCollegeCue(now.getDay());

  let adapted = base.map((q) => {
    let updated: QuestItem = { ...q };

    if (adaptive) {
      if (q.id === 'q-workout') {
        if (adaptive.isRecoveryDay) {
          updated = {
            ...updated,
            title: `${adaptive.weekdayName} Adaptive: Active Mobility & Posture Recovery`,
            subtitle: 'Yesterday logged Low energy — lighter 30m stretch, core & breathing to rebuild.',
            timerMinutes: 30,
            xp: 70,
            steps: [
              '10m thoracic spine, chest doorway & hip-flexor mobility',
              '3 gentle sets: 20s hollow hold + 15 scapular push-ups + 15 glute bridges',
              '10m brisk walk or slow nasal breathing',
            ],
          };
        } else {
          const dayPlan = WEEKLY_DAILY_WORKOUTS.find((d) => d.weekday === now.getDay());
          const dayExercises = dayPlan
            ? (adaptive.monthNumber === 1 ? dayPlan.month1Exercises : dayPlan.month2Exercises)
            : [];
          updated = {
            ...updated,
            title: `${adaptive.weekdayName} M${adaptive.monthNumber}W${adaptive.weekNumber}: ${adaptive.workoutFocus}`,
            subtitle: `Customized for ${adaptive.weekdayName} (Month ${adaptive.monthNumber} progressive bodyweight).`,
            steps:
              dayExercises.length > 0
                ? dayExercises.map((ex) => `${ex.name} — ${ex.target}`)
                : updated.steps,
          };
        }
      }

      if (q.id === 'q-bca-deep' || q.id === 'h-study-2') {
        updated = {
          ...updated,
          subtitle: `M${adaptive.monthNumber} ${adaptive.weekdayName} Focus: ${adaptive.codingFocus}`,
        };
      }

      if (q.id === 'q-mind' || q.id === 'h-read') {
        updated = {
          ...updated,
          subtitle: `${adaptive.weekdayName} Psychology/Mindset: ${weekdayCue}`,
        };
      }

      if (q.id === 'q-skill') {
        updated = {
          ...updated,
          subtitle: `${adaptive.weekdayName} College Focus: ${collegeCue}`,
        };
      }

      if (q.id === 'q-sleep' && adaptive.isRecoveryDay) {
        updated = {
          ...updated,
          startTime: '22:15',
          title: 'EARLY SLEEP RESET (22:15 Lights Out)',
          subtitle: 'Triggered by yesterday\'s Low energy log — recover 7h 45m tonight.',
        };
      }
    }

    const custom = customTimes[q.id];
    return custom ? { ...updated, startTime: custom.startTime, endTime: custom.endTime } : updated;
  });

  // Inject yesterday-driven dynamic quest at the top of evening or after wake
  if (adaptive?.hasPenaltyToday) {
    const penaltyQuest: QuestItem = {
      id: 'q-adaptive-penalty',
      startTime: '17:30',
      endTime: '17:50',
      title: '[ADAPTIVE PENALTY] Discipline Reset Quest',
      subtitle: 'Triggered by yesterday (<50% completion or Focus abort). Restore honor cleanly.',
      category: 'fitness',
      statBoost: 'STR',
      xp: 40,
      timerMinutes: 20,
      alarmEnabled: true,
      isAdaptiveInjected: true,
      steps: [
        'Complete 20 clean burpees (or 30 slow push-ups + 40 squats)',
        '15 minutes brisk extra walk with zero phone',
        'Clears penalty status so tomorrow starts fresh',
      ],
      mentorTip: 'A real system never lets yesterday\'s slip turn into a 3-day slide.',
    };
    adapted = [penaltyQuest, ...adapted];
  } else if (adaptive?.hasMomentumBonus) {
    const bonusQuest: QuestItem = {
      id: 'q-adaptive-bonus',
      startTime: '21:00',
      endTime: '21:20',
      title: '[S-RANK MOMENTUM] Bonus Growth Quest',
      subtitle: `Unlocked because yesterday hit ${adaptive.yesterdayPct}%! Extra Month ${adaptive.monthNumber} edge.`,
      category: 'mindset',
      statBoost: 'SEN',
      xp: 60,
      timerMinutes: 25,
      alarmEnabled: false,
      isAdaptiveInjected: true,
      steps: [
        adaptive.monthNumber === 1
          ? 'Solve 1 extra coding/SQL problem OR read 10 extra pages'
          : 'Record/speak a 2-min confident project & HR intro out loud',
        'Write 1 rational decision you made independently today',
      ],
      mentorTip: 'Stack extra wins while momentum is on your side.',
    };
    adapted = [bonusQuest, ...adapted];
  }

  return adapted;
}

export function isTimeInBlock(nowMinutes: number, startHHMM: string, endHHMM: string): boolean {
  const start = timeToMinutes(startHHMM);
  const end = timeToMinutes(endHHMM);
  if (end > start) {
    return nowMinutes >= start && nowMinutes < end;
  }
  return nowMinutes >= start || nowMinutes < end;
}
