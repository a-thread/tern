/** Coral is for the primary action only; every other area gets its own hue. */
export const lightColors = {
  ink: '#26262B',
  ink2: '#63636A',
  /** Placeholders, ticks and quiet labels. The lightest grey that still passes AA on paper (4.7:1), not just on a card. */
  ink3: '#6C6C71',
  paper: '#F5F3EE',
  card: '#FFFFFF',
  border: '#E7E3D9',
  dove: '#B7BCBA',
  shadow: '#26262B',
  /** The off track of a switch: a control needs 3:1 against the card, which dove isn't. */
  controlOff: '#878D8B',
  /** The empty part of a progress bar: visible at zero, yet still clearly apart from every fill. */
  progressTrack: '#CBCECB',
  /** Week ring tracks: the empty ring for a normal, rest, frozen and unwell day. */
  ringTrack: '#B7BCBA',
  ringTrackRest: '#CDBFA8',
  ringTrackFrozen: '#A9CAD2',
  ringTrackUnwell: '#CFC9E3',
  doveTint: '#EEEFEC',
  /** The recessed fill behind steppers, segmented controls and search fields. */
  track: '#E8E5DD',
  /** The chosen segment, raised out of a track. */
  segment: '#FFFFFF',
  /** The tab bar, a little see-through over the list. */
  tabBar: 'rgba(255,255,255,0.94)',
  /** Toasts, chart tips and the tips on Today, which float over the page. */
  bubble: '#26262B',
  bubbleBorder: '#26262B',
  onBubble: '#F5F3EE',
  onBubbleSoft: '#B7BCBA',

  coral: '#C23A19',
  /** Coral behind `onAction`: buttons and switches. `coral` itself is for text and icons. */
  coralFill: '#C23A19',
  /** Pale enough that coral text on it still reads (4.6:1). */
  coralTint: '#FBEAE4',
  /** Text and icons on a coral, danger or other filled button. */
  onAction: '#FFFFFF',
  /** The initial on the profile's avatar. */
  onAvatar: '#EAF2F4',
  // the thumb of a switch or slider, and a switch thumb's shadow
  knob: '#fff',
  knobShadow: '#000',
  // what dims the page behind a popup, a bottom sheet and a tip
  popupScrim: 'rgba(20,15,10,0.5)',
  sheetScrim: 'rgba(43,38,34,0.35)',
  tipScrim: 'rgba(38,38,43,0.68)',
  // text on a popup card's gradient, and the tab header's eyebrow over Journey's sky
  onPopup: 'rgba(255,255,255,0.88)',
  onPopupSoft: 'rgba(255,255,255,0.75)',
  onJourneyEyebrow: '#BDB4D6',
  danger: '#B3261E',
  dangerFill: '#B3261E',

  // steps + movement
  glacier: '#4A90A0',
  glacierTint: '#DDEEF1',
  glacierDeep: '#33707E',

  // weight + trends
  water: '#3E5A6C',
  waterMid: '#6E8CA0',
  waterLight: '#A9C2CE',
  waterTint: '#E1EAED',

  // journey + milestones
  aurora: '#3A7365',
  /** Under a white icon or label. */
  auroraFill: '#3A7365',
  violetFill: '#6B5B9A',
  glacierFill: '#4A90A0',
  waterFill: '#3E5A6C',
  /** Something finished or connected. */
  done: '#3B6B4A',
  doneTint: '#E4EFE6',
  auroraTint: '#DCEBE5',
  violet: '#6B5B9A',
  violetTint: '#E5E0EF',

  // streaks + goal moments
  sun: '#E0A32E',
  sunTint: '#FAEDD2',
  sunDeep: '#8A6312',
  /** Gold for points, the route and links on the dark cards. */
  sunLight: '#F2C888',

  /** Text over a dark sky or card. */
  onDark: '#FBFAF7',
  /** Text over the light end of a sky gradient (pale blue, peach, gold), where white can't be read. */
  onSkyLight: '#1F2D38',
  /** Secondary text over a dark sky or card: softer, but still easy to read on the light end of a gradient. */
  onDarkSoft: 'rgba(251,250,247,0.86)',
  /** A chip or label's backing over a dark sky or card. */
  chipOnDark: 'rgba(0,0,0,0.35)',
  chipOnDarkStrong: 'rgba(0,0,0,0.45)',
  chipOnDarkFaint: 'rgba(0,0,0,0.22)',
  /** Behind the flying "+5": it can start over the pale page, where white can't be read. */
  waypointBacking: 'rgba(0,0,0,0.55)',
  /** The greeting on Today's step hero. */
  onSkyGreeting: '#E4DCE4',
  /** Behind the rest-day card: the screen dimmed. */
  restBackdrop: 'rgba(20,15,10,0.4)',
  // barcode scanner: dark in both themes
  scanner: '#14181B',
  scannerView: '#0E1113',
  scannerShade: 'rgba(14,17,19,0.55)',
  onScanner: '#F2F6F7',
  onScannerSoft: '#C9D4D9',
  onScannerFaint: '#7C8B93',
  scannerRule: 'rgba(255,255,255,0.12)',
  scannerCard: 'rgba(255,255,255,0.07)',
  scannerField: 'rgba(255,255,255,0.09)',
  // Journey's night sky: the total, the milestone's route strip and the waypoints card
  onJourneyHero: '#F4F1F8',
  routeStripLine: 'rgba(255,255,255,0.22)',
  routeStripStop: 'rgba(255,255,255,0.35)',
  onPill: 'rgba(255,255,255,0.9)',
  pillOnDark: 'rgba(255,255,255,0.12)',
  trackOnDark: 'rgba(255,255,255,0.18)',
  sunLightFaded: 'rgba(242,200,136,0.35)',
  /** The soft shadow under a hero, once the list below scrolls beneath it. */
  heroShadow: 'rgba(30,24,52,0.28)',
  /** The same, faded out: a gradient ends here, not at transparent black, so it doesn't grey. */
  heroShadowClear: 'rgba(30,24,52,0)',
  /** The line flown so far on the Journey route, and the stops passed. */
  route: '#8FD9C4',
  /** The route still to fly, and the outline of stops not reached yet. */
  routeAhead: 'rgba(255,255,255,0.45)',
  /** A migration already finished, drawn faintly under the current one. */
  routePast: 'rgba(143,217,196,0.28)',
  /** Land on the Journey map. */
  mapLand: 'rgba(255,255,255,0.14)',
  /** The sea on the Journey globe, a step lighter than the hero behind it. */
  mapSea: 'rgba(255,255,255,0.05)',
  /** Lines of latitude and longitude on the Journey map. */
  mapGrid: 'rgba(255,255,255,0.06)',

  // whole foods
  kelp: '#5C6B4E',
  kelpTint: '#E6EADF',

  // rest days
  driftwood: '#5B4636',
  driftwoodTint: '#EFE7DC',

  // sleep: the deep end of the night sky
  night: '#45457A',
  nightTint: '#E3E3F1',
  /** The sleep screen's sky, the same in light and dark like the Journey cards. */
  nightSkyTop: '#141833',
  nightSkyBottom: '#33386A',
  moon: '#F4EBC9',
};

export type Palette = typeof lightColors;

/** A colour by name, for a constant outside a component that can't read the theme. */
export type ColorToken = keyof Palette;

/** Dusk blue: the evening sky card's deep end, carried into the rest of the app. */
export const darkColors: Palette = {
  ...lightColors,

  ink: '#F0EEE8',
  ink2: '#A9B1B7',
  ink3: '#929BA2',
  paper: '#12181E',
  card: '#1B242C',
  border: '#2A3640',
  dove: '#4F5D67',
  controlOff: '#6A767E',
  progressTrack: '#3A4852',
  ringTrack: '#4A5761',
  ringTrackRest: '#5E5244',
  ringTrackFrozen: '#35606C',
  ringTrackUnwell: '#554F78',
  doveTint: '#232E37',
  track: '#232E37',
  segment: '#3A4852',
  tabBar: 'rgba(27,36,44,0.96)',
  bubble: '#2C3944',
  bubbleBorder: '#43525E',
  onBubble: '#F0EEE8',
  onBubbleSoft: '#A9B1B7',

  coral: '#F09A78',
  /** Lifted just enough for a switch to show on a card (3.1:1). */
  coralFill: '#C8401E',
  coralTint: '#352D2B',
  danger: '#F28B82',

  glacier: '#5FA9B9',
  glacierTint: '#1D3840',
  glacierDeep: '#86C6D3',

  water: '#9BBDD0',
  waterMid: '#6E8CA0',
  waterLight: '#4A6B7C',
  waterTint: '#223643',

  aurora: '#7FC4B0',
  auroraTint: '#1F3A33',
  done: '#8CC7A0',
  doneTint: '#20382A',
  violet: '#B5A6E3',
  violetTint: '#302B47',
  night: '#AEB0E6',
  nightTint: '#262843',

  sun: '#E8B04A',
  sunTint: '#3B2F18',
  sunDeep: '#E3B65F',

  onSkyLight: '#FBFAF7',

  kelp: '#A6B892',
  kelpTint: '#2A3428',

  driftwood: '#D0B293',
  driftwoodTint: '#382E26',
};
