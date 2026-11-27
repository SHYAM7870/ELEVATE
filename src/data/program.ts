import { DailyWorkoutPlan, DayBriefing, WorkoutWeekPlan } from '../types';

export interface ValorantPhasePlan {
  phase: 1 | 2 | 3;
  daysLabel: string;
  targetRank: string;
  title: string;
  keyMistakeToFix: string;
  warmupDrills: Array<{ id: string; name: string; durationMins: number; cue: string }>;
  matchChecklist: Array<{ id: string; text: string }>;
}

export const VALORANT_PHASES: ValorantPhasePlan[] = [
  {
    phase: 1,
    daysLabel: 'Days 1–20',
    targetRank: 'Silver 3 → Gold 1–2',
    title: 'Phase 1: Crosshair Discipline & Stop Panic Spraying',
    keyMistakeToFix:
      'In Silver 3, players crouch-spray instantly and flex 4 agents. Lock 2 agents max (Jett/Reyna OR Chamber/Sage) and aim calmly before shooting.',
    warmupDrills: [
      {
        id: 'val-p1-d1',
        name: 'Range: 50 Bots (Strafe ON) — Tap / 2-Bullet Burst',
        durationMins: 5,
        cue: 'Move A/D between every shot. Never hold crouch; reset recoil cleanly.',
      },
      {
        id: 'val-p1-d2',
        name: 'Range: Medium Bots (Confirm Head Before Clicking)',
        durationMins: 5,
        cue: 'Accuracy over speed: stop the cursor cleanly on the head, then click once.',
      },
      {
        id: 'val-p1-d3',
        name: '1 Deathmatch: Sheriff or Guardian Only',
        durationMins: 10,
        cue: 'Keep crosshair at head-height on every corner. Zero crouch-spraying.',
      },
    ],
    matchChecklist: [
      { id: 'val-c1', text: 'Lock 1 of your 2 chosen agents (Jett/Reyna or Chamber/Sage)' },
      { id: 'val-c2', text: 'Peek angles with A/D only (never hold W while peeking)' },
      { id: 'val-c3', text: 'Ayanokoji Tilt Rule: zero blaming teammates in voice/text chat' },
      { id: 'val-c4', text: 'Hard stop at 10:30 PM (do not queue a new match after 9:55 PM)' },
    ],
  },
  {
    phase: 2,
    daysLabel: 'Days 21–40',
    targetRank: 'Gold 2 → Gold 3',
    title: 'Phase 2: Deadzoning, Angle Slicing & Calm Decision-Making',
    keyMistakeToFix:
      'Gold players die because they swing multiple angles at once and overheat after 1 kill. Clear 1 angle at a time and reposition after picks.',
    warmupDrills: [
      {
        id: 'val-p2-d1',
        name: 'Range: Deadzone Rhythm (A → Shot → D → Shot)',
        durationMins: 5,
        cue: 'Fire at the exact moment velocity hits zero between A and D strafes.',
      },
      {
        id: 'val-p2-d2',
        name: 'Range: Medium Bots (Score 20+ Target)',
        durationMins: 5,
        cue: 'Smooth micro-adjustments; keep wrist relaxed, no tensing.',
      },
      {
        id: 'val-p2-d3',
        name: '1 Deathmatch: Vandal/Phantom Angle Slicing',
        durationMins: 10,
        cue: 'Clear one corner at a time; never swing into 2 lines of sight.',
      },
    ],
    matchChecklist: [
      { id: 'val-c1', text: 'After every death, state 1 calm fact ("Over-peeked without flash")' },
      { id: 'val-c2', text: 'Play with teammates for trades—no solo dry-peeking every round' },
      { id: 'val-c3', text: 'Use Chamber/Sage slow/trap or Jett/Reyna util with clear purpose' },
      { id: 'val-c4', text: 'Hard stop at 10:30 PM (protect 7h sleep)' },
    ],
  },
  {
    phase: 3,
    daysLabel: 'Days 41–60',
    targetRank: 'Gold 3 → Platinum',
    title: 'Phase 3: Match Tempo, Economy Reading & Clutch Composure',
    keyMistakeToFix:
      'Platinum requires reading enemy economy, tracking ults, and staying completely composed in 1v2 / 2v2 post-plant clutches.',
    warmupDrills: [
      {
        id: 'val-p3-d1',
        name: 'Range: Hard Bots / 100 Strafe Flick + Tracking',
        durationMins: 5,
        cue: 'Fast first-bullet accuracy at match speed.',
      },
      {
        id: 'val-p3-d2',
        name: 'Range: Spray Transfer & Burst Reset (20m Pillar)',
        durationMins: 5,
        cue: 'Clean 3-bullet bursts at long range, transfer at close range.',
      },
      {
        id: 'val-p3-d3',
        name: '1 Deathmatch: Off-Angles & Jiggle Info Peeks',
        durationMins: 10,
        cue: 'Practice jiggling for info without committing your life.',
      },
    ],
    matchChecklist: [
      { id: 'val-c1', text: 'Check enemy credits & Ultimates in Tab before every round' },
      { id: 'val-c2', text: 'Play time in post-plant—force enemies to tap spike first' },
      { id: 'val-c3', text: 'Keep comms crisp & calm ("2 A main, dashing backsite")' },
      { id: 'val-c4', text: 'Hard stop at 10:30 PM — respect the 60-day discipline' },
    ],
  },
];

export const PLAYER_PROFILE = {
  age: 21,
  heightCm: '180-182 cm (~6\'0")',
  weightKg: 65,
  bodyGoal: 'Lean Athletic Recomposition (Chest, Shoulders, Back, Arms, Legs & Core)',
  caloriesTarget: '2,400 - 2,550 kcal/day (NO extreme dieting)',
  proteinTarget: '115 - 125g protein/day (Natural Indian Nutrition)',
  waterTargetL: 3.5,
  sleepTarget: '7 - 7.5 hours/night',
  bcaTrack: 'PHP, MySQL, Laravel, WordPress & Java • Entrepreneurship & Financial Management',
};

export const WEEKLY_DAILY_WORKOUTS: DailyWorkoutPlan[] = [
  {
    weekday: 1,
    shortName: 'Mon',
    dayName: 'Monday',
    focus: 'Upper Push: Chest Shelf, Broad Shoulders & Triceps',
    durationLabel: '45–50 mins • 4–5 Rounds',
    warmup: ['60s jumping jacks + arm circles', '15 scapular push-ups', '20s wrist mobility'],
    month1Exercises: [
      { id: 'mon-1', name: 'Feet-Elevated Decline Push-Ups', target: '4 sets x 15-18 reps (3s lower)', restSeconds: 60, focusCue: 'Feet on bed/chair to build upper chest.' },
      { id: 'mon-2', name: 'Pike Push-Ups (Shoulder Width)', target: '4 sets x 12-15 reps', restSeconds: 60, focusCue: 'Hips high; builds broad Jin-woo shoulder caps.' },
      { id: 'mon-3', name: 'Close-Grip / Diamond Push-Ups', target: '4 sets x 12-16 reps', restSeconds: 55, focusCue: 'Inner chest & horseshoe triceps.' },
      { id: 'mon-4', name: 'Chair / Bed Tricep Dips', target: '3 sets x 18-22 reps', restSeconds: 45, focusCue: 'Keep back close to chair, full lockout.' },
      { id: 'mon-5', name: 'Slow Plank Shoulder Taps', target: '3 sets x 24 taps', restSeconds: 45, focusCue: 'Zero hip sway; locks core & shoulders.' },
    ],
    month2Exercises: [
      { id: 'mon-m2-1', name: 'Pseudo-Planche Push-Ups (Hands by Waist)', target: '5 sets x 12-15 reps', restSeconds: 60, focusCue: 'Lean forward over wrists for dense chest/delts.' },
      { id: 'mon-m2-2', name: 'Elevated Pike Push-Ups (2s Pause)', target: '4 sets x 12-15 reps', restSeconds: 60, focusCue: 'Feet on bed; 2s pause near bottom.' },
      { id: 'mon-m2-3', name: 'Archer Push-Ups', target: '4 sets x 12-16 total', restSeconds: 60, focusCue: 'Load 75% onto working arm.' },
      { id: 'mon-m2-4', name: 'Deep Deficit Push-Ups (Books/Blocks)', target: '3 sets x 16-20 reps', restSeconds: 50, focusCue: 'Maximum chest stretch at bottom.' },
      { id: 'mon-m2-5', name: 'Wall Handstand Hold + Shoulder Taps', target: '3 sets x 40s hold', restSeconds: 50, focusCue: 'Push floor away tall.' },
    ],
    finisher: '3-Min Finisher: Max clean standard push-ups in 2 sets with 45s rest',
  },
  {
    weekday: 2,
    shortName: 'Tue',
    dayName: 'Tuesday',
    focus: 'Lower Body Power, Glutes & Core Tightening',
    durationLabel: '45 mins • 4 Rounds',
    warmup: ['60s high knees', '30s deep squat hold', '15 leg swings each leg'],
    month1Exercises: [
      { id: 'tue-1', name: 'Bulgarian Split Squats (Foot on Bed)', target: '4 sets x 12-14 reps/leg', restSeconds: 60, focusCue: 'Builds quad sweep & balance without weights.' },
      { id: 'tue-2', name: '3s Tempo Bodyweight Squats', target: '4 sets x 25 reps', restSeconds: 50, focusCue: '3s down, 1s pause, drive up fast.' },
      { id: 'tue-3', name: 'Single-Leg Glute Bridges', target: '3 sets x 15 reps/leg', restSeconds: 45, focusCue: 'Fixes hip tightness from sitting in college.' },
      { id: 'tue-4', name: 'Hollow-Body Hold + Lying Leg Raises', target: '4 sets x 35s + 15 raises', restSeconds: 50, focusCue: 'Lower back glued to floor; tightens lower abs.' },
      { id: 'tue-5', name: 'Single-Leg Standing Calf Raises', target: '3 sets x 25/leg', restSeconds: 35, focusCue: 'Full stretch at bottom on step/book.' },
    ],
    month2Exercises: [
      { id: 'tue-m2-1', name: 'Assisted Pistol Squats (Doorframe)', target: '4 sets x 10-12/leg', restSeconds: 60, focusCue: 'Full depth single-leg strength.' },
      { id: 'tue-m2-2', name: 'Jump Squats -> Pause Squats Superset', target: '4 sets x 10 + 15', restSeconds: 60, focusCue: 'Explosive power + time under tension.' },
      { id: 'tue-m2-3', name: '1.5-Rep Reverse Lunges', target: '4 sets x 12/leg', restSeconds: 50, focusCue: 'Down, half up, down, stand = 1 rep.' },
      { id: 'tue-m2-4', name: 'Dragon Flag Negatives / Straight-Leg Raises', target: '4 sets x 12 slow lowers', restSeconds: 50, focusCue: '4-second lowering phase.' },
      { id: 'tue-m2-5', name: 'V-Ups + 45s Side Plank (Each Side)', target: '3 sets x 18 + 45s/side', restSeconds: 45, focusCue: 'Sharp oblique definition.' },
    ],
    finisher: '4-Min Core & Stamina: 30s Mountain Climbers / 30s Rest x 4',
  },
  {
    weekday: 3,
    shortName: 'Wed',
    dayName: 'Wednesday',
    focus: 'Back Width (V-Taper), Biceps, Rear Delts & Posture',
    durationLabel: '45 mins • 4–5 Rounds',
    warmup: ['60s arm swings & torso twists', '20 wall angels (posture opener)', '15 inchworms'],
    month1Exercises: [
      { id: 'wed-1', name: 'Bed-Sheet / Doorframe Inverted Rows', target: '4 sets x 14-18 reps', restSeconds: 55, focusCue: 'Wrap sheet over closed door top or rail; pull chest to hands.' },
      { id: 'wed-2', name: 'Prone Towel Lat Pulls (Floor)', target: '4 sets x 20 reps (2s squeeze)', restSeconds: 45, focusCue: 'Pull elbows hard toward hips; widens lats.' },
      { id: 'wed-3', name: 'Superman Y-T-W Raises', target: '4 sets x 15 reps', restSeconds: 45, focusCue: 'Carves rear delts & upper back posture.' },
      { id: 'wed-4', name: 'Towel Isometric Bicep Curls (Leg Resistance)', target: '3 sets x 12-15/arm', restSeconds: 45, focusCue: 'Hook towel under thigh, curl hard against leg resistance.' },
      { id: 'wed-5', name: 'Forearm Plank + Stomach Vacuum', target: '3 sets x 60s plank', restSeconds: 45, focusCue: 'Pull navel gently toward spine.' },
    ],
    month2Exercises: [
      { id: 'wed-m2-1', name: 'Single-Arm Sheet Row / 2s Top Pause', target: '4 sets x 10-12/arm', restSeconds: 55, focusCue: 'Heavy unilateral back & bicep tension.' },
      { id: 'wed-m2-2', name: 'Explosive Inverted Rows', target: '4 sets x 16 reps', restSeconds: 50, focusCue: 'Pull fast, lower for 3 full seconds.' },
      { id: 'wed-m2-3', name: 'Reverse Snow Angels (Weighted w/ Water Bottles)', target: '4 sets x 20 reps', restSeconds: 45, focusCue: 'Mid-back thickness & tall shoulders.' },
      { id: 'wed-m2-4', name: 'Chin-Grip Towel Curl + Close Push-Up Superset', target: '3 sets x 15 + 15', restSeconds: 50, focusCue: 'Bicep & tricep arm pump.' },
      { id: 'wed-m2-5', name: 'Windshield Wipers + 75s Plank', target: '3 sets x 20 + 75s', restSeconds: 45, focusCue: 'Controls obliques & lower back.' },
    ],
    finisher: '3-Min Posture Lock: 30s Superman Hold / 30s Rest x 3',
  },
  {
    weekday: 4,
    shortName: 'Thu',
    dayName: 'Thursday',
    focus: 'Active Core Armor, Joint Mobility & Fat-Burn Walk',
    durationLabel: '35–40 mins + Evening Brisk Walk',
    warmup: ['2 min light jumping jacks', 'Cat-cow + thoracic spine rotations', 'Hip flexor lunge stretch'],
    month1Exercises: [
      { id: 'thu-1', name: 'Plank-to-Pushup Transitions', target: '4 sets x 16 transitions', restSeconds: 45, focusCue: 'Builds core & shoulder endurance.' },
      { id: 'thu-2', name: 'Slow Bicycle Crunches', target: '4 sets x 30 twists', restSeconds: 40, focusCue: 'Touch opposite elbow to knee slowly.' },
      { id: 'thu-3', name: 'Side Plank Hip Dips', target: '3 sets x 15/side', restSeconds: 40, focusCue: 'Tightens waist taper.' },
      { id: 'thu-4', name: 'Scapular Push-Ups + Doorway Chest Stretch', target: '3 sets x 15 + 45s stretch', restSeconds: 35, focusCue: 'Active recovery so Friday push/pull stays strong.' },
    ],
    month2Exercises: [
      { id: 'thu-m2-1', name: 'Hollow-Body Rocks', target: '4 sets x 25 rocks', restSeconds: 45, focusCue: 'Gymnast-level ab density.' },
      { id: 'thu-m2-2', name: 'L-Sit Floor Tuck Hold', target: '4 sets x 25-30s', restSeconds: 45, focusCue: 'Press palms into floor, lift hips & knees.' },
      { id: 'thu-m2-3', name: 'Hindu Push-Up Flow (Mobility + Chest)', target: '3 sets x 14 reps', restSeconds: 45, focusCue: 'Opens shoulders & spine.' },
      { id: 'thu-m2-4', name: 'Side Plank + Thread the Needle', target: '3 sets x 15/side', restSeconds: 40, focusCue: 'Oblique control & thoracic mobility.' },
    ],
    finisher: 'Evening Requirement: 30-min brisk walk (4,000+ steps) without staring at phone',
  },
  {
    weekday: 5,
    shortName: 'Fri',
    dayName: 'Friday',
    focus: 'Full-Body Calisthenics Circuit & Stamina',
    durationLabel: '45 mins • 4–5 Rounds Minimal Rest',
    warmup: ['2 min shadow boxing', '15 bodyweight squats', '10 slow push-ups'],
    month1Exercises: [
      { id: 'fri-1', name: 'Wide-to-Diamond Push-Up Combo', target: '4 sets x 16 reps', restSeconds: 45, focusCue: 'Full chest & arm fatigue.' },
      { id: 'fri-2', name: 'Jump Squats (Soft Landing)', target: '4 sets x 15 reps', restSeconds: 45, focusCue: 'Athletic leg spring.' },
      { id: 'fri-3', name: 'Elevated Pike Push-Ups', target: '4 sets x 12 reps', restSeconds: 45, focusCue: 'Overhead shoulder stamina.' },
      { id: 'fri-4', name: 'Inverted Rows / Towel Pulls', target: '4 sets x 16 reps', restSeconds: 45, focusCue: 'Keep back engaged when tired.' },
      { id: 'fri-5', name: 'Burpees (Chest to Floor)', target: '4 sets x 10-12 reps', restSeconds: 50, focusCue: 'Conditioning & willpower.' },
    ],
    month2Exercises: [
      { id: 'fri-m2-1', name: 'Explosive Clap / Power Push-Ups', target: '5 sets x 10-12 reps', restSeconds: 45, focusCue: 'Maximum fast-twitch recruitment.' },
      { id: 'fri-m2-2', name: 'Plyo Split Lunges', target: '5 sets x 16 total', restSeconds: 45, focusCue: 'Explosive athleticism.' },
      { id: 'fri-m2-3', name: 'Hindu / Dive-Bomber Push-Ups', target: '5 sets x 14 reps', restSeconds: 45, focusCue: 'Full upper-body stamina.' },
      { id: 'fri-m2-4', name: 'Explosive Sheet Rows', target: '5 sets x 15 reps', restSeconds: 45, focusCue: 'Pull fast, lower controlled.' },
      { id: 'fri-m2-5', name: 'Burpee + Tuck Jump', target: '5 sets x 10 reps', restSeconds: 50, focusCue: 'Monarch lung capacity.' },
    ],
    finisher: '5-Min EMOM: 8 Burpees every minute x 5 rounds',
  },
  {
    weekday: 6,
    shortName: 'Sat',
    dayName: 'Saturday',
    focus: 'Weekly Benchmark Test & Arm/Shoulder Pump',
    durationLabel: '45 mins • Track Weekly Progress',
    warmup: ['90s jumping jacks', '15 scapular push-ups', '20 air squats'],
    month1Exercises: [
      { id: 'sat-1', name: 'Benchmark Set 1: Max Clean Push-Ups (No Break)', target: 'Beat last Saturday\'s number!', restSeconds: 90, focusCue: 'Chest touches 1 inch from floor, full lockout.' },
      { id: 'sat-2', name: 'Benchmark Set 2: Max Clean Pike Push-Ups', target: 'Record exact reps in Night Audit', restSeconds: 75, focusCue: 'Track shoulder progression weekly.' },
      { id: 'sat-3', name: 'Benchmark Set 3: Max Squats in 90 Seconds', target: 'Full depth every rep', restSeconds: 75, focusCue: 'Stamina + leg endurance.' },
      { id: 'sat-4', name: 'Benchmark Set 4: Max Forearm Plank Hold', target: 'Aim for 60s -> 90s+', restSeconds: 60, focusCue: 'Control your breathing.' },
      { id: 'sat-5', name: 'Arm Finisher: Bench Dips + Towel Curls', target: '3 sets x 20 dips + 15 curls', restSeconds: 45, focusCue: 'Clean Saturday pump.' },
    ],
    month2Exercises: [
      { id: 'sat-m2-1', name: 'Benchmark 1: Max Diamond Push-Ups (1 Set)', target: 'Target 25-35+ clean reps', restSeconds: 90, focusCue: 'Strict form only.' },
      { id: 'sat-m2-2', name: 'Benchmark 2: Max Elevated Pike Push-Ups', target: 'Target 15-22 reps', restSeconds: 75, focusCue: 'Full overhead press strength.' },
      { id: 'sat-m2-3', name: 'Benchmark 3: Pistol / Split Squat Test', target: 'Max clean reps each leg', restSeconds: 75, focusCue: 'Track balance & power.' },
      { id: 'sat-m2-4', name: 'Benchmark 4: Max Plank + Hollow Hold', target: 'Target 90s+ plank', restSeconds: 60, focusCue: 'Unshakeable core.' },
      { id: 'sat-m2-5', name: '100-Rep Challenge (50 Push + 50 Row/Pull)', target: 'Complete in fewest sets', restSeconds: 45, focusCue: 'Mental toughness test.' },
    ],
    finisher: 'Write today\'s benchmark numbers in your Mentor Night Audit to compare next Saturday!',
  },
  {
    weekday: 0,
    shortName: 'Sun',
    dayName: 'Sunday',
    focus: 'Recovery, Outdoor Sunlight Walk (10K Steps) & Mobility',
    durationLabel: '45–60 mins • Low Stress Recovery',
    warmup: ['5 min relaxed walk', 'Neck, shoulder & hip circles'],
    month1Exercises: [
      { id: 'sun-1', name: 'Outdoor Brisk Walk (No Phone Scrolling)', target: '45 mins (8,000-10,000 total steps)', restSeconds: 0, focusCue: 'Sunlight boosts vitamin D, mood & sleep cycle.' },
      { id: 'sun-2', name: 'Full-Body Stretching & Posture Reset', target: '15 mins (chest, lats, hips, hamstrings)', restSeconds: 0, focusCue: 'Growth & recovery happen on rest days.' },
    ],
    month2Exercises: [
      { id: 'sun-m2-1', name: 'Outdoor Walk + 6 x 20s Fast Strides', target: '45 mins walk + 6 light sprints', restSeconds: 60, focusCue: 'Keeps athletic speed & low body fat.' },
      { id: 'sun-m2-2', name: 'Deep Mobility & Thoracic Flow', target: '15 mins full body', restSeconds: 0, focusCue: 'Prepares joints for Monday overload.' },
    ],
    finisher: 'Prepare workout clothes & review Week ahead before 10:30 PM.',
  },
];

export const WORKOUT_WEEKS: WorkoutWeekPlan[] = [
  {
    week: 1,
    month: 1,
    rankLabel: 'M1 • WEEK 1 (E -> D)',
    title: 'Week 1: Tall-Frame Foundation & Posture',
    subtitle: 'Slow 3-second negatives to turn your 30-rep base into real muscle tension.',
    rounds: 4,
    warmup: ['60s jumping jacks + arm circles', '15 scapular push-ups', '30s deep squat hold'],
    exercises: [
      { id: 'w1-ex1', name: 'Close-Grip / Diamond Push-Ups', target: '15-20 reps (3s slow lower)', restSeconds: 60, focusCue: 'Full range of motion; elbows tucked 45°.' },
      { id: 'w1-ex2', name: 'Pike Push-Ups (Shoulder Caps)', target: '12-15 reps', restSeconds: 60, focusCue: 'Builds broad delts on a 6\'0" frame.' },
      { id: 'w1-ex3', name: '3s Tempo Bodyweight Squats', target: '25 reps', restSeconds: 50, focusCue: '3s down, 1s pause, drive up strong.' },
      { id: 'w1-ex4', name: 'Prone Towel / Floor Lat Pulls', target: '20 reps (2s squeeze)', restSeconds: 45, focusCue: 'Fixes laptop slouch & builds upper back.' },
      { id: 'w1-ex5', name: 'Hollow-Body Hold + Leg Raises', target: '35s hold + 15 raises', restSeconds: 50, focusCue: 'Lower back glued to floor.' },
    ],
    finisher: '4-Min Core: 30s Mountain Climbers / 30s Rest x 4',
  },
  {
    week: 2,
    month: 1,
    rankLabel: 'M1 • WEEK 2 (D -> C)',
    title: 'Week 2: Upper Chest Shelf & Back Width',
    subtitle: 'Decline leverage + unilateral leg work for balanced athletic aesthetics.',
    rounds: 4,
    warmup: ['90s high knees + shoulder circles', '15 inchworms to cobra', '20 glute bridges'],
    exercises: [
      { id: 'w2-ex1', name: 'Feet-Elevated Decline Push-Ups', target: '16-20 reps', restSeconds: 60, focusCue: 'Feet on bed/chair; hits upper chest.' },
      { id: 'w2-ex2', name: 'Bulgarian Split Squats (Chair/Bed)', target: '12-14 reps/leg', restSeconds: 60, focusCue: 'Drive through front heel for leg power.' },
      { id: 'w2-ex3', name: 'Elevated Pike Push-Ups', target: '10-14 reps', restSeconds: 60, focusCue: 'Controlled descent, strong lockout.' },
      { id: 'w2-ex4', name: 'Bed-Sheet / Doorframe Inverted Rows', target: '14-18 reps', restSeconds: 50, focusCue: 'Pull chest toward hands; thickens back.' },
      { id: 'w2-ex5', name: 'Plank-to-Pushup + Bicycle Crunches', target: '16 transitions + 30 twists', restSeconds: 45, focusCue: 'Zero hip sway.' },
    ],
    finisher: '5-Min EMOM: 7 Burpees every minute x 5',
  },
  {
    week: 3,
    month: 1,
    rankLabel: 'M1 • WEEK 3 (C -> B)',
    title: 'Week 3: Hypertrophy Overload & Core Armor',
    subtitle: 'Single-arm bias and pause reps for denser chest, arms, and abs.',
    rounds: 5,
    warmup: ['2 min shadow boxing', '15 thoracic rotations + cat-cow', '20 slow squats'],
    exercises: [
      { id: 'w3-ex1', name: 'Archer Push-Ups (or Pseudo-Planche)', target: '12-16 total reps', restSeconds: 60, focusCue: 'Shift 70%+ load onto one arm per rep.' },
      { id: 'w3-ex2', name: 'Jump Squats -> Pause Squats', target: '10 jumps + 15 squats', restSeconds: 60, focusCue: 'Soft athletic landings.' },
      { id: 'w3-ex3', name: 'Wall Handstand Hold / Deep Pike', target: '35-45s hold + 10 reps', restSeconds: 60, focusCue: 'Carves upper traps & shoulders.' },
      { id: 'w3-ex4', name: '1.5-Rep Reverse Lunges + Calves', target: '12/leg + 30 calves', restSeconds: 50, focusCue: 'Down, half up, down, stand = 1 rep.' },
      { id: 'w3-ex5', name: 'V-Ups + 45s Side Plank (Each Side)', target: '18 V-ups + 45s/side', restSeconds: 45, focusCue: 'Tightens obliques and waist taper.' },
    ],
    finisher: '6-Min Tabata: 20s Mountain Climbers / 10s Rest x 12',
  },
  {
    week: 4,
    month: 1,
    rankLabel: 'M1 • WEEK 4 (B -> B+)',
    title: 'Week 4: Month 1 Peak & Benchmark Test',
    subtitle: 'End-of-Month 1 strength density + Day 30 benchmark check.',
    rounds: 5,
    warmup: ['2 min jumping jacks', '20 shoulder taps + wrist prep', '15 deep lunges with twist'],
    exercises: [
      { id: 'w4-ex1', name: 'Explosive Push-Ups + Diamond Drop', target: '10 explosive + max diamonds', restSeconds: 60, focusCue: 'Clean lockout, zero hip sag.' },
      { id: 'w4-ex2', name: 'Elevated Pike Push-Ups (Max Clean)', target: '14-18 reps', restSeconds: 55, focusCue: 'Full range of motion.' },
      { id: 'w4-ex3', name: 'Assisted Pistol Squat Progression', target: '8-12/leg', restSeconds: 60, focusCue: 'Fingertip balance on doorframe.' },
      { id: 'w4-ex4', name: 'Towel Rows + Superman Swimmers', target: '18 rows + 25 swimmers', restSeconds: 50, focusCue: 'Posterior chain armor.' },
      { id: 'w4-ex5', name: 'Flutter Kicks + Max Plank Hold', target: '40 kicks + 75s plank', restSeconds: 45, focusCue: 'Calm nasal breathing under burn.' },
    ],
    finisher: 'Month 1 Benchmark: 50 Push-Ups + 80 Squats + 50 Sit-Ups + 40 Burpees for time',
  },
  {
    week: 5,
    month: 2,
    rankLabel: 'M2 • WEEK 5 (B+ -> A)',
    title: 'Week 5 (Month 2): Mechanical Tension Upgrade',
    subtitle: 'Month 2 begins: deeper deficits, longer pauses, and harder back/arm levers.',
    rounds: 5,
    warmup: ['2 min brisk skips/jacks', '15 scapular push-ups + 10 inchworms', '20 Cossack side lunges'],
    exercises: [
      { id: 'w5-ex1', name: 'Book/Chair Deficit Push-Ups (Deep Stretch)', target: '15-18 reps (2s pause at bottom)', restSeconds: 60, focusCue: 'Deep chest stretch triggers serious upper-torso growth.' },
      { id: 'w5-ex2', name: 'Elevated Pike Push-Ups (2s Pause)', target: '12-15 reps', restSeconds: 60, focusCue: 'Pause 2s near the bottom, drive vertically.' },
      { id: 'w5-ex3', name: 'Shrimp Squats / Deep Bulgarian Split Squats', target: '14-16 reps/leg', restSeconds: 60, focusCue: 'Full knee bend, upright torso.' },
      { id: 'w5-ex4', name: 'Single-Arm Towel Row / Isometric Hold', target: '10/side + 20s top hold', restSeconds: 50, focusCue: 'Heavy lat & bicep squeeze without gym.' },
      { id: 'w5-ex5', name: 'Dragon Flag Negatives / Straight-Leg Raises', target: '12 slow lowers', restSeconds: 50, focusCue: 'Control the eccentric for 4 full seconds.' },
    ],
    finisher: '5-Min Conditioning: 10 Squat Thrusts + 10 Push-Ups every 75s x 4',
  },
  {
    week: 6,
    month: 2,
    rankLabel: 'M2 • WEEK 6 (A -> A+)',
    title: 'Week 6 (Month 2): V-Taper & Stamina Conditioning',
    subtitle: 'Supersets combining upper push + back pull + core for lean muscularity.',
    rounds: 5,
    warmup: ['2 min shadow boxing', '20 bandless pull-aparts + wall slides', '20 hip hinges'],
    exercises: [
      { id: 'w6-ex1', name: 'Pseudo-Planche Push-Ups (Hands by Waist)', target: '12-15 reps', restSeconds: 60, focusCue: 'Lean shoulders forward over wrists—insane chest/front-delt stimulus.' },
      { id: 'w6-ex2', name: 'Wall Handstand Shoulder Taps / Pike Taps', target: '20 taps + 12 pikes', restSeconds: 60, focusCue: 'Zero torso twist; shoulder stability.' },
      { id: 'w6-ex3', name: 'Plyo Split Lunges -> Tempo Squats', target: '16 split jumps + 20 squats', restSeconds: 60, focusCue: 'Explosive legs & athletic stamina.' },
      { id: 'w6-ex4', name: 'Doorframe Rows + Reverse Snow Angels', target: '16 rows + 20 angels', restSeconds: 50, focusCue: 'Carves rear delts and mid-back definition.' },
      { id: 'w6-ex5', name: 'Hollow-Body Rocks + Side Plank Hip Dips', target: '25 rocks + 15 dips/side', restSeconds: 45, focusCue: 'Deep core density.' },
    ],
    finisher: '6-Min Stamina: 40s Burpees / 20s Plank Hold x 6',
  },
  {
    week: 7,
    month: 2,
    rankLabel: 'M2 • WEEK 7 (A+ -> S)',
    title: 'Week 7 (Month 2): High-Density Monarch Circuits',
    subtitle: 'Minimal rest between exercises to sharpen definition while preserving strength.',
    rounds: 5,
    warmup: ['2 min high knees', '15 Hindu push-ups', '15 deep squats + twist'],
    exercises: [
      { id: 'w7-ex1', name: 'Hindu / Dive-Bomber Push-Ups', target: '15-18 reps', restSeconds: 45, focusCue: 'Flows through shoulders, chest, and spinal mobility.' },
      { id: 'w7-ex2', name: 'Archer Push-Ups (Full Depth)', target: '14-18 total reps', restSeconds: 50, focusCue: 'Straight-arm assist only.' },
      { id: 'w7-ex3', name: 'Full Pistol Squat / Box Pistol', target: '10-12 each leg', restSeconds: 50, focusCue: 'Clean depth and balance.' },
      { id: 'w7-ex4', name: 'Explosive Inverted Rows + Tricep Bench Dips', target: '15 rows + 22 dips', restSeconds: 45, focusCue: 'Arm thickness & back width superset.' },
      { id: 'w7-ex5', name: 'L-Sit Floor Tuck Hold + Windshield Wipers', target: '30s tuck + 20 wipers', restSeconds: 45, focusCue: 'Elite core control.' },
    ],
    finisher: '8-Min Endurance: Continuous 5 Burpees + 10 Squats + 10 Mountain Climbers AMRAP',
  },
  {
    week: 8,
    month: 2,
    rankLabel: 'M2 • WEEK 8 (S -> S+)',
    title: 'Week 8 (Month 2): Day 60 Monarch Ascension Test',
    subtitle: 'Final week of the 60-day protocol—measure your 2-month transformation.',
    rounds: 5,
    warmup: ['3 min dynamic full-body flow', '15 scapular push-ups', '20 bodyweight squats'],
    exercises: [
      { id: 'w8-ex1', name: 'Max Clean Diamond + Decline Push-Up Pyramid', target: '15-20 decline + max diamonds', restSeconds: 55, focusCue: 'Beat your Week 1 volume with strict 2s control.' },
      { id: 'w8-ex2', name: 'Elevated Pike Push-Ups (Max Reps)', target: '16-20 reps', restSeconds: 55, focusCue: 'Full overhead shoulder lockout.' },
      { id: 'w8-ex3', name: 'Single-Leg Pistol + Jump Squat Finisher', target: '12/leg + 15 jumps', restSeconds: 55, focusCue: 'Athletic lower-body power.' },
      { id: 'w8-ex4', name: 'Max Towel/Sheet Rows + 30s Top Hold', target: '20+ reps + 30s hold', restSeconds: 50, focusCue: 'Tall, confident posture locked in.' },
      { id: 'w8-ex5', name: 'Core Gauntlet: V-Ups + Hollow Hold + Plank', target: '25 V-ups + 45s hollow + 90s plank', restSeconds: 45, focusCue: 'Complete control over breathing.' },
    ],
    finisher: 'Day 60 Final Test: 100 Push-Ups + 150 Squats + 100 Sit-Ups + 60 Burpees (record total time!)',
  },
];

export const NUTRITION_GUIDE = [
  {
    slot: '08:30 AM Breakfast (Home Veg / Egg)',
    goal: '30-35g Protein • Fuel for 10-5 College',
    options: [
      '3-4 boiled eggs (on egg days) + 2 rotis/oats + 1 glass milk (~28-32g protein)',
      'Pure Veg day: 100g paneer bhurji OR 50g boiled soya chunks + 1 bowl curd + 2 rotis (~30g protein)',
      'Add 1 banana or soaked peanuts/almonds (at 65 kg / 181 cm you need steady calories—never skip breakfast).',
    ],
  },
  {
    slot: '01:00 PM College Lunch (Tiffin / Mess)',
    goal: '25-30g Protein • Sharp Afternoon Focus',
    options: [
      'Home tiffin: 3 rotis (or moderate rice) + thick dal/rajma/chole + 80g paneer/soya + salad',
      'Skip fried samosas, pakoras, and sugary cold drinks—they kill afternoon concentration.',
    ],
  },
  {
    slot: '05:30 PM Post-College Reset',
    goal: '20-25g Protein • Pre-Sprint Energy',
    options: [
      '30g roasted chana + 250ml buttermilk/milk + sprouts chaat or 2 boiled eggs',
      'Optional budget booster: 50g soya granules chaat or 1 scoop whey in water (~24g protein)',
    ],
  },
  {
    slot: '08:30 PM Home Dinner',
    goal: '30g+ Protein • Overnight Muscle Recomp',
    options: [
      'Veg dinner: Normal home sabzi + double dal + 100g paneer or soya + 2 rotis',
      'Non-veg day: 150g home chicken curry (less oil) or eggs + rotis/rice',
      'Target ~2,450 kcal & 115-125g protein total + 3.5L water daily.',
    ],
  },
];

const MONTH1_TITLES = [
  'Awakening: Set the Sleep Anchor',
  'Tall Frame, Calm Presence',
  'Dopamine Reset & GitHub Commit',
  'Placement Mind: Ship Daily',
  'Deep Work Armor',
  'Emotional Immunity',
  'Week 1 Audit & PHP/MySQL Check',
  'Week 2 Overload: Upper Chest & Java Logic',
  'Calculated Speech (Viva & Interview Frame)',
  'Momentum Over Mood',
  'White Room Problem Solving',
  'Silent Confidence',
  'Shadow Discipline',
  'Week 2 Audit: Halfway to 30',
  'Week 3 Overload: Archer & Laravel MVC',
  'Zero Time Leakage',
  'Interview Poker Face',
  'Architect of Time',
  'Unshakeable Frame',
  '20 Days Locked In',
  'Week 3 PHP/Laravel Project Polish',
  'Month 1 Finale Week Begins',
  'Precision Execution',
  'Mental Endurance',
  'Strategic Calm',
  'Resume & Project GitHub Lock',
  'Mock Viva & Spoken Simulation',
  'Month 1 Benchmark Prep',
  'Edge of Consistency',
  'DAY 30: Month 1 Complete (Enter Month 2)',
];

const MONTH2_TITLES = [
  'Month 2 Begins: Higher Standard',
  'Independent Decision Making',
  'Mechanical Tension & Laravel Architecture',
  'Social Intelligence in College',
  'Deep Concentration Sprint',
  'Non-Reactive Confidence',
  'Week 5 Audit & Progress Check',
  'Week 6: V-Taper & Stamina Push',
  'Sharp Articulation Under Pressure',
  'Zero Procrastination Rule',
  'Strategic Critical Thinking',
  'Quiet Authority',
  'Laravel + Java Portfolio Build',
  'Week 6 Audit: Physical & Mental Shift',
  'Week 7: High-Density Conditioning',
  'Self-Respect Through Kept Promises',
  'Reading Intentions & Listening Deeply',
  'Clean Code & Clean Habits',
  'Day 49: 7 Weeks Strong',
  '50 Days of Iron Consistency',
  'Week 7 Portfolio & Finance/Entrepreneurship Audit',
  'Week 8: Final Ascension Week',
  'Calm Leadership in Teams',
  'Peak Stamina & Focus',
  'Final Viva & Placement Simulation',
  'Cut Every Remaining Excuse',
  'Pre-Test Recovery & Clarity',
  'Polish Every Detail',
  'Day 59: Ready for the Benchmark',
  'DAY 60: BEST REAL-LIFE VERSION UNLOCKED',
];

const AYANOKOJI_DRILLS = [
  'Pause 3 seconds before replying to anyone today; notice how calmness shifts control to you.',
  'Observe body language & tone in college without judging—collect information before speaking.',
  'When an urge to scroll IG/FB hits, name the trigger ("boredom" or "stress") and return to work.',
  'Eliminate filler words ("umm", "actually", "bro") in every conversation today.',
  'Do not complain once today—solve or accept what you cannot control.',
  'If someone tries to tease or rush you, keep your voice slow, low, and steady.',
  'Audit your last 7 days coldly like data: what gave the highest return, and what wasted hours?',
  'Make one clear decision independently today without seeking validation from friends.',
  'Ask one sharp, thoughtful question in class or group work after listening carefully.',
  'Separate emotion from execution: do the 6:15 PM sprint regardless of mood.',
];

const JINWOO_RULES = [
  'Never miss two days in a row—if yesterday slipped, today is your non-negotiable reset.',
  'Hit 115-125g Indian home protein today; never skip breakfast at 181 cm / 65 kg.',
  'Slow every bodyweight negative to 3 seconds—quality tension beats sloppy speed.',
  'Protect 7–7.5 hours of sleep; put your Vivo T3 across the room at 10:15 PM.',
  'Log 1 real coding/DSA step and 3.5L water before relaxing at 9:30 PM.',
  'Keep shoulders back and chest tall every time you walk through a doorway.',
];

const PERSONALITY_DRILLS = [
  'Speak 10% slower than normal today—calm pacing signals genuine self-confidence.',
  'Maintain steady, comfortable eye contact while greeting classmates or professors.',
  'Practice explaining your BCA project in 60 clear seconds out loud.',
  'Keep a promise you made to yourself today—self-respect comes from kept commitments.',
  'Offer one practical solution in a team/friend discussion instead of staying passive.',
  'Walk away cleanly from gossip or time-wasting drama without acting arrogant.',
];

const DETOX_TARGETS = [
  'Log out of Instagram & Facebook until 9:30 PM earned reward.',
  'Zero YouTube Shorts or Reels during commute hours.',
  'No laptop gaming or anime until 6:15 PM coding sprint is checked off.',
  'Keep Vivo T3 inside your college bag during every lecture.',
  'No phone scrolling while eating breakfast, lunch, or dinner.',
];

export const SIXTY_DAY_BRIEFINGS: DayBriefing[] = Array.from({ length: 60 }, (_, index) => {
  const day = index + 1;
  const month: 1 | 2 = day <= 30 ? 1 : 2;
  const week = Math.min(8, Math.ceil(day / 7));
  const title =
    month === 1
      ? MONTH1_TITLES[index]
      : MONTH2_TITLES[index - 30];

  const phase =
    day <= 14
      ? 'Month 1 • Phase 1: Sleep Anchor & Distraction Purge'
      : day <= 30
      ? 'Month 1 • Phase 2: Recomposition & Capstone #1'
      : day <= 45
      ? 'Month 2 • Phase 3: Overload, Social IQ & Independence'
      : 'Month 2 • Phase 4: Peak Stamina & Placement Mastery';

  return {
    day,
    month,
    week,
    phase,
    title,
    ayanokojiDrill: AYANOKOJI_DRILLS[index % AYANOKOJI_DRILLS.length],
    jinwooRule: JINWOO_RULES[index % JINWOO_RULES.length],
    personalityDrill: PERSONALITY_DRILLS[index % PERSONALITY_DRILLS.length],
    antiDistractionTarget: DETOX_TARGETS[index % DETOX_TARGETS.length],
  };
});

export function getRankForProgress(completedDays: number, totalXp: number): {
  rank: string;
  title: string;
  nextRank: string;
  progressPct: number;
} {
  if (completedDays >= 54 || totalXp >= 18000) {
    return { rank: 'S+', title: 'Shadow Monarch', nextRank: 'MAX (60-Day Mastery)', progressPct: 100 };
  }
  if (completedDays >= 42 || totalXp >= 13500) {
    return { rank: 'S', title: 'White Room Tactician', nextRank: 'S+ (Day 54)', progressPct: 86 };
  }
  if (completedDays >= 30 || totalXp >= 9500) {
    return { rank: 'A', title: 'Apex Hunter (M2)', nextRank: 'S-Rank (Day 42)', progressPct: 72 };
  }
  if (completedDays >= 20 || totalXp >= 6000) {
    return { rank: 'B', title: 'Iron Disciplined', nextRank: 'A-Rank (Day 30)', progressPct: 54 };
  }
  if (completedDays >= 10 || totalXp >= 2800) {
    return { rank: 'C', title: 'Awakened Student', nextRank: 'B-Rank (Day 20)', progressPct: 36 };
  }
  if (completedDays >= 3 || totalXp >= 750) {
    return { rank: 'D', title: 'System Initiate', nextRank: 'C-Rank (Day 10)', progressPct: 18 };
  }
  return { rank: 'E', title: 'Unawakened Player', nextRank: 'D-Rank (Day 3)', progressPct: 8 };
}
