import {
  BreathPattern,
  SituationProtocol,
  SoundChannel,
  SoundChannelId,
  SoundMixPreset,
} from '../types/calmamind';

export const HERO_SANCTUARY_IMAGE =
  '/src/assets/images/calmamind_hero_sanctuary_1797819579972.jpg';

export const BREATH_PATTERNS: BreathPattern[] = [
  {
    id: 'physiological-sigh',
    name: 'Physiological Sigh',
    tagline: 'Fastest nervous-system brake',
    science:
      'A double nasal inhale re-inflates collapsed alveoli so the extended exhale offloads carbon dioxide and slows heart rate within 2 to 3 cycles.',
    bestFor: 'Sudden overwhelm, tight chest, high tension',
    phases: [
      { key: 'inhale', label: 'Inhale', cue: 'Deep breath in through your nose', seconds: 3 },
      { key: 'holdIn', label: 'Top up', cue: 'Short second sip of air', seconds: 1 },
      { key: 'exhale', label: 'Exhale', cue: 'Long, soft sigh out through your mouth', seconds: 6 },
    ],
  },
  {
    id: 'box-breathing',
    name: 'Box Breathing',
    tagline: 'Steady clarity under pressure',
    science:
      'Equal 4-second phases balance sympathetic arousal and sharpen executive attention before high-stakes conversations or deadlines.',
    bestFor: 'Work pressure, presentations, decision fatigue',
    phases: [
      { key: 'inhale', label: 'Inhale', cue: 'Steady breath in through your nose', seconds: 4 },
      { key: 'holdIn', label: 'Hold', cue: 'Rest gently with lungs full', seconds: 4 },
      { key: 'exhale', label: 'Exhale', cue: 'Smooth release through your mouth', seconds: 4 },
      { key: 'holdOut', label: 'Rest', cue: 'Pause softly before the next breath', seconds: 4 },
    ],
  },
  {
    id: '4-7-8-sleep',
    name: '4-7-8 Downshift',
    tagline: 'Deep evening calm and sleep prep',
    science:
      'Prolonging the hold and exhale engages vagal braking, signaling safety to the brainstem when racing thoughts delay sleep.',
    bestFor: 'Insomnia, 3 AM wakeups, physical restlessness',
    phases: [
      { key: 'inhale', label: 'Inhale', cue: 'Quiet breath in through your nose', seconds: 4 },
      { key: 'holdIn', label: 'Hold', cue: 'Soften your shoulders and jaw', seconds: 7 },
      { key: 'exhale', label: 'Exhale', cue: 'Slow whoosh out until empty', seconds: 8 },
    ],
  },
  {
    id: 'coherent',
    name: 'Coherent Resonance',
    tagline: 'Balanced heart-rate variability',
    science:
      'Breathing near 5.5 breaths per minute synchronizes respiratory rhythm with blood-pressure waves for sustained emotional steadiness.',
    bestFor: 'Daily resilience, burnout recovery, chronic stress',
    phases: [
      { key: 'inhale', label: 'Inhale', cue: 'Even, unhurried rise', seconds: 5.5 },
      { key: 'exhale', label: 'Exhale', cue: 'Even, unhurried release', seconds: 5.5 },
    ],
    proOnly: true,
  },
  {
    id: 'energizing-reset',
    name: 'Clear Wake-Up',
    tagline: 'Calm alertness without jitters',
    science:
      'Crisp nasal inhales paired with a balanced hold lift mental fog while avoiding the cortisol spike of caffeine overload.',
    bestFor: 'Afternoon slump, post-meeting fatigue, study blocks',
    phases: [
      { key: 'inhale', label: 'Inhale', cue: 'Bright, upright inhale', seconds: 4 },
      { key: 'holdIn', label: 'Hold', cue: 'Steady posture, soft gaze', seconds: 2 },
      { key: 'exhale', label: 'Exhale', cue: 'Clean release, unclench hands', seconds: 4 },
    ],
    proOnly: true,
  },
];

export const SITUATION_PROTOCOLS: SituationProtocol[] = [
  {
    id: 'panic-overwhelm',
    title: 'Panic or Sudden Overwhelm',
    category: 'acute',
    durationLabel: '3 min',
    intensity: 'Rapid',
    summary: 'Immediate body-first steps when your heart races or your mind floods with alarm.',
    physiologyNote: 'Uses temperature grounding, peripheral vision, and long exhales to quiet the fight-or-flight loop.',
    recommendedBreathId: 'physiological-sigh',
    recommendedMixId: 'quiet-rain',
    steps: [
      {
        title: 'Plant both feet and drop your gaze',
        instruction: 'Press your heels flat into the floor. Let your jaw hang slightly open and drop your shoulders away from your ears.',
        durationSec: 25,
        type: 'action',
      },
      {
        title: 'Three physiological sighs',
        instruction: 'Inhale through your nose, take a small second sip at the top, then exhale slowly like blowing through a narrow straw.',
        durationSec: 35,
        type: 'breath',
      },
      {
        title: 'Widen to panoramic vision',
        instruction: 'Keep your head still and softly notice the farthest left and right edges of the room. Tunnel vision feeds panic; wide vision eases it.',
        durationSec: 40,
        type: 'action',
      },
      {
        title: 'Name the body signal plainly',
        instruction: 'Silently say: "My nervous system is sending a fast alarm, not a prophecy. This wave peaks and falls within minutes."',
        durationSec: 45,
        type: 'reframe',
      },
    ],
  },
  {
    id: 'work-deadline',
    title: 'Work Deadline & Overload',
    category: 'work',
    durationLabel: '4 min',
    intensity: 'Steady',
    summary: 'Untangle urgent tasks, stop tab-switching, and return to one clear action.',
    physiologyNote: 'Externalizing open loops reduces working-memory strain and lowers cortisol reactivity.',
    recommendedBreathId: 'box-breathing',
    recommendedMixId: 'deep-focus',
    steps: [
      {
        title: 'Pause the screen loop',
        instruction: 'Look 20 feet away from your screen. Unclench your dominant hand and exhale slowly twice.',
        durationSec: 30,
        type: 'action',
      },
      {
        title: 'Pick one needle-mover',
        instruction: 'Ignore the full list. Choose the single smallest step you can finish in the next 15 minutes.',
        durationSec: 45,
        type: 'reframe',
      },
      {
        title: 'Four steady box breaths',
        instruction: 'Inhale 4 seconds, hold 4, exhale 4, rest 4. Let your voice and pacing slow down.',
        durationSec: 65,
        type: 'breath',
      },
      {
        title: 'Commit to one bounded sprint',
        instruction: 'Silence non-critical alerts for 20 minutes and begin only that first chosen step.',
        durationSec: 30,
        type: 'action',
      },
    ],
  },
  {
    id: 'sleepless-night',
    title: 'Sleepless Night & Racing Mind',
    category: 'night',
    durationLabel: '5 min',
    intensity: 'Deep',
    summary: 'Release mental rehearsal and let your body settle into restorative rest.',
    physiologyNote: 'Extended exhales and progressive muscle release shift autonomic tone toward parasympathetic sleep readiness.',
    recommendedBreathId: '4-7-8-sleep',
    recommendedMixId: 'coastal-sleep',
    steps: [
      {
        title: 'Release tomorrow from tonight',
        instruction: 'Tell yourself: "Nothing important gets solved in horizontal darkness. Tomorrow morning has a sharper brain."',
        durationSec: 40,
        type: 'reframe',
      },
      {
        title: 'Unclench from forehead to toes',
        instruction: 'Soften your eyebrows, separate your back teeth, drop your tongue from the roof of your mouth, and let your hands open.',
        durationSec: 75,
        type: 'action',
      },
      {
        title: 'Slow 4-7-8 downshift cycles',
        instruction: 'Breathe gently in for 4, rest for 7 without straining, exhale softly for 8. Keep the breath quiet.',
        durationSec: 95,
        type: 'breath',
      },
      {
        title: 'Mental anchor count',
        instruction: 'Count backward from 100 by threes on each exhale. If you lose track, gently restart without frustration.',
        durationSec: 60,
        type: 'action',
      },
    ],
  },
  {
    id: 'social-anxiety',
    title: 'Social Tension & Self-Consciousness',
    category: 'social',
    durationLabel: '3 min',
    intensity: 'Rapid',
    summary: 'Quiet spotlight worry before entering a room, call, or tough conversation.',
    physiologyNote: 'Shifting attention outward breaks self-monitoring loops that amplify adrenaline.',
    recommendedBreathId: 'box-breathing',
    recommendedMixId: 'alpine-air',
    steps: [
      {
        title: 'Drop the internal camera',
        instruction: 'Notice how much energy goes into watching yourself. Imagine turning the camera lens outward toward curiosity.',
        durationSec: 35,
        type: 'reframe',
      },
      {
        title: 'Grounding exhale before speaking',
        instruction: 'Exhale slightly longer than you inhale three times so your vocal cords soften and steadiness returns.',
        durationSec: 45,
        type: 'breath',
      },
      {
        title: 'Anchor on one curiosity question',
        instruction: 'Prepare one simple, open question about the other person so conversation feels shared rather than performed.',
        durationSec: 40,
        type: 'action',
      },
    ],
  },
  {
    id: 'burnout-fatigue',
    title: 'Chronic Burnout & Exhaustion',
    category: 'daily',
    durationLabel: '6 min',
    intensity: 'Deep',
    summary: 'Restore depleted energy when rest feels guilty and even small tasks feel heavy.',
    physiologyNote: 'Pairs paced resonance breathing with non-sleep deep rest (NSDR) cues to replenish attention.',
    recommendedBreathId: 'coherent',
    recommendedMixId: 'deep-rest',
    proOnly: true,
    steps: [
      {
        title: 'Give yourself explicit permission to stop',
        instruction: 'For the next 6 minutes you are not behind. Rest is maintenance for a finite human nervous system.',
        durationSec: 45,
        type: 'reframe',
      },
      {
        title: 'Coherent breath rhythm',
        instruction: 'Breathe evenly in for 5.5 seconds and out for 5.5 seconds. Keep effort below 40%.',
        durationSec: 110,
        type: 'breath',
      },
      {
        title: 'Audit energy drains vs. refills',
        instruction: 'Identify one obligation you can defer or simplify this week, and one restorative habit you will protect tomorrow.',
        durationSec: 60,
        type: 'reframe',
      },
    ],
  },
  {
    id: 'conflict-repair',
    title: 'After a Difficult Conversation',
    category: 'social',
    durationLabel: '4 min',
    intensity: 'Steady',
    summary: 'Cool emotional heat before replying, texting, or replaying an argument.',
    physiologyNote: 'Heart rate stays elevated for ~20 minutes after conflict; delaying response prevents regretful escalation.',
    recommendedBreathId: 'physiological-sigh',
    recommendedMixId: 'quiet-rain',
    proOnly: true,
    steps: [
      {
        title: 'Institute a 20-minute reply buffer',
        instruction: 'Set your phone face down. Decide now not to send a response while your pulse feels brisk.',
        durationSec: 30,
        type: 'action',
      },
      {
        title: 'Release physical bracing',
        instruction: 'Shake out both wrists, roll your shoulders backward slowly, and take three long sighs.',
        durationSec: 50,
        type: 'breath',
      },
      {
        title: 'Separate fact from story',
        instruction: 'Write down one literal fact that happened, then one assumption your hurt mind added around it.',
        durationSec: 75,
        type: 'reframe',
      },
    ],
  },
  {
    id: 'commute-travel',
    title: 'Commute, Traffic & Travel Delays',
    category: 'daily',
    durationLabel: '3 min',
    intensity: 'Rapid',
    summary: 'Turn uncontrollable waiting time into a calm nervous-system buffer.',
    physiologyNote: 'Accepting delay removes secondary friction—the gap between reality and how quickly we want it to move.',
    recommendedBreathId: 'box-breathing',
    recommendedMixId: 'alpine-air',
    steps: [
      {
        title: 'Unclench your grip',
        instruction: 'If waiting, rest your hands lightly with palms open. If driving, keep eyes on the road and soften your grip on the wheel.',
        durationSec: 30,
        type: 'action',
      },
      {
        title: 'Reclaim the delay',
        instruction: 'Say: "Frustration will not move the line one meter. This extra time now belongs to my calm."',
        durationSec: 40,
        type: 'reframe',
      },
      {
        title: 'Steady nasal breathing',
        instruction: 'Keep breaths smooth and quiet through the nose, lengthening the exhale by one count.',
        durationSec: 60,
        type: 'breath',
      },
    ],
  },
  {
    id: 'presentation-nerves',
    title: 'Exam or Presentation Nerves',
    category: 'work',
    durationLabel: '4 min',
    intensity: 'Steady',
    summary: 'Channel shaky adrenaline into grounded clarity right before you step forward.',
    physiologyNote: 'Reframing arousal as readiness improves recall and voice steadiness more reliably than forcing calm.',
    recommendedBreathId: 'energizing-reset',
    recommendedMixId: 'deep-focus',
    proOnly: true,
    steps: [
      {
        title: 'Reframe the heartbeat',
        instruction: 'Acknowledge: "My body is delivering extra oxygen because this matters to me. This energy supports focus."',
        durationSec: 40,
        type: 'reframe',
      },
      {
        title: 'Ground your first sentence',
        instruction: 'Rehearse only your opening two lines at 80% of your usual speaking speed with a breath pause at the comma.',
        durationSec: 60,
        type: 'action',
      },
      {
        title: 'Steadying breath cadence',
        instruction: 'Three quiet box breaths with soft shoulders and steady eye focus on a single neutral point.',
        durationSec: 60,
        type: 'breath',
      },
    ],
  },
];

export const SOUND_CHANNELS: SoundChannel[] = [
  {
    id: 'rain',
    name: 'Cedar Forest Rain',
    category: 'Nature',
    subtitle: 'Soft filtered pink noise simulating steady rainfall on moss and leaves.',
    image: '/src/assets/images/sound_rain_forest_1797819581212.jpg',
  },
  {
    id: 'ocean',
    name: 'Coastal Twilight Tide',
    category: 'Nature',
    subtitle: 'Slowly surging low-pass tide rhythm for deep evening downshifts.',
    image: '/src/assets/images/sound_coastal_dusk_1797819579454.jpg',
  },
  {
    id: 'wind',
    name: 'Alpine Ridge Wind',
    category: 'Nature',
    subtitle: 'Drifting bandpass breeze reminiscent of open morning mountain air.',
    image: '/src/assets/images/sound_mountain_wind_1797819581400.jpg',
  },
  {
    id: 'brown',
    name: 'Deep Brown Noise',
    category: 'Texture',
    subtitle: 'Warm low-frequency rumble that masks intrusive chatter and office hum.',
  },
  {
    id: 'bowl',
    name: 'Resonant Singing Bowl',
    category: 'Frequency',
    subtitle: 'Gentle harmonic overtone drone tuned to a grounded 174 Hz fundamental.',
    proOnly: true,
  },
  {
    id: 'alpha',
    name: 'Alpha Focus (10 Hz)',
    category: 'Frequency',
    subtitle: 'Subtle stereo binaural pulse (use headphones) for calm, clear attention.',
    proOnly: true,
  },
  {
    id: 'theta',
    name: 'Theta Rest (4 Hz)',
    category: 'Frequency',
    subtitle: 'Low stereo binaural drift (use headphones) designed for deep unwinding.',
    proOnly: true,
  },
];

export const ZERO_VOLUMES: Record<SoundChannelId, number> = {
  rain: 0,
  ocean: 0,
  wind: 0,
  brown: 0,
  bowl: 0,
  alpha: 0,
  theta: 0,
};

export const SOUND_PRESETS: SoundMixPreset[] = [
  {
    id: 'quiet-rain',
    name: 'Quiet Rain Shelter',
    purpose: 'Ease racing thoughts',
    volumes: { ...ZERO_VOLUMES, rain: 0.62, brown: 0.24 },
  },
  {
    id: 'coastal-sleep',
    name: 'Twilight Shoreline',
    purpose: 'Evening sleep wind-down',
    volumes: { ...ZERO_VOLUMES, ocean: 0.68, wind: 0.18 },
  },
  {
    id: 'alpine-air',
    name: 'Open Alpine Air',
    purpose: 'Light daytime reset',
    volumes: { ...ZERO_VOLUMES, wind: 0.5, rain: 0.22 },
  },
  {
    id: 'deep-focus',
    name: 'Deep Work Shield',
    purpose: 'Block background distractions',
    volumes: { ...ZERO_VOLUMES, brown: 0.48, rain: 0.2, alpha: 0.32 },
    proOnly: true,
  },
  {
    id: 'deep-rest',
    name: 'Sanctuary Stillness',
    purpose: 'NSDR & burnout recovery',
    volumes: { ...ZERO_VOLUMES, bowl: 0.35, ocean: 0.36, theta: 0.28 },
    proOnly: true,
  },
];

export const STRESS_TRIGGERS = [
  'Work deadline',
  'Financial pressure',
  'Sleep deficit',
  'Family or relationship',
  'Social tension',
  'Information overload',
  'Health worry',
  'Uncertainty',
];

export const BODY_SIGNALS = [
  'Tight shoulders',
  'Clenched jaw',
  'Shallow breath',
  'Racing chest',
  'Heavy fatigue',
  'Stomach knot',
  'Restless limbs',
  'Calm and steady',
];

export const EMOTION_OPTIONS = [
  'Overwhelmed',
  'Anxious',
  'Irritable',
  'Drained',
  'Scattered',
  'Flat',
  'Hopeful',
  'Grounded',
];
