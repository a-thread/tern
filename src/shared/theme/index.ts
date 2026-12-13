/** Tokens that are the same in light and dark. Colours and type come from `useTheme`. */

/**
 * A ternary's flock on Journey: one colour per friend, all light enough to read on the dark
 * sky, as the bird and as its name. In step with assets/flock/ (each pose is baked in its
 * colour, in this order; scripts/buildFlockIcons.ts makes them).
 */
export const flockColors = [
  '#FBFAF7', // white
  '#8FD9C4', // mint
  '#F2C888', // gold
  '#F4A99A', // salmon
  '#C7B8F0', // lavender
  '#9FD3F0', // sky
  '#B9E08A', // lime
  '#A9C2CE', // steel
] as const;

/** A postcard: its card stock, ruled lines, and the ink of the message and postmark. */
export const postcardColors = {
  card: '#FBF7EE',
  rule: '#CDBFA8',
  ink: '#2F3A6B',
  postmark: 'rgba(62,90,108,0.75)',
  /** "Post card", in small capitals at the top of the message side. */
  heading: '#8A6312',
  /** Behind an open postcard: the screen dimmed, a little deeper than a popup card's. */
  backdrop: 'rgba(20,15,10,0.62)',
} as const;

/**
 * The digestion check-in's weather, the same in light and dark like the sleep sky. `skies` run
 * from rating 1 (storm) to 5 (sunny): top, bottom, and the ink for words over it.
 */
export const weatherColors = {
  calm: { top: '#A9C2CE', bottom: '#E1EAED', ink: '#1F2D38' },
  skies: [
    { top: '#1F2635', bottom: '#48536A', ink: '#FBFAF7' },
    { top: '#3F5266', bottom: '#748CA0', ink: '#FBFAF7' },
    { top: '#98A6B1', bottom: '#CDD5DA', ink: '#1F2D38' },
    { top: '#8CC0D8', bottom: '#E3F0F2', ink: '#1F2D38' },
    { top: '#86C5E0', bottom: '#FBE3AC', ink: '#1F2D38' },
  ],
  sun: '#F5B942',
  whiteCloud: '#FFFFFF',
  greyCloud: '#AAB6BF',
  rainCloud: '#C3D0DA',
  stormCloud: '#8791A6',
  rain: '#CDE6F4',
  bolt: '#F7D46A',
} as const;

export const gradients = {
  /** A postcard's sky. */
  dawn: ['#2E4257', '#5C6F92', '#A9849E', '#E0A98C'],
  /** Journey, and the milestone and stop cards. */
  journey: ['#2A2440', '#4A4372', '#2F5C51'],
  /** The waypoints and streak cards opened from Today. */
  waypoints: ['#1A2630', '#3E5A6C', '#62564A'],
  rest: ['#3A3327', '#5B4636', '#8A6A4F'],
} as const;

export const font = {
  display: 'Fraunces_600SemiBold',
  displayMedium: 'Fraunces_500Medium',
  /** Postcards' "Greetings from" lettering. */
  displayItalic: 'Fraunces_600SemiBold_Italic',
  /** Handwriting, for a postcard's message only. */
  hand: 'Caveat_600SemiBold',
  body: 'Manrope_400Regular',
  medium: 'Manrope_500Medium',
  semibold: 'Manrope_600SemiBold',
  bold: 'Manrope_700Bold',
} as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 22, xxl: 30 } as const;

export const radius = { sm: 8, md: 12, lg: 14, xl: 18, pill: 999 } as const;
