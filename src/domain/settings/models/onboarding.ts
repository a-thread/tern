/** The one-time tips, each shown once on its own screen. */
export enum Tip {
  WeekStrip = 'weekStrip',
  RestDay = 'restDay',
  Waypoints = 'waypoints',
  FoodSkipMeal = 'foodSkipMeal',
  FoodSwipe = 'foodSwipe',
  Settings = 'settings',
  TabToday = 'tabToday',
  TabFood = 'tabFood',
  TabTrends = 'tabTrends',
  TabJourney = 'tabJourney',
  MapZoom = 'mapZoom',
  MapView = 'mapView',
  MapStops = 'mapStops',
}

/** Each screen's tips, in the order they are shown there. */
export class Tips {
  /** Today's own parts, then where Settings is, then each tab along the bottom. */
  static readonly TODAY: readonly Tip[] = [
    Tip.WeekStrip,
    Tip.RestDay,
    Tip.Waypoints,
    Tip.Settings,
    Tip.TabToday,
    Tip.TabFood,
    Tip.TabTrends,
    Tip.TabJourney,
  ];
  static readonly FOOD: readonly Tip[] = [Tip.FoodSkipMeal, Tip.FoodSwipe];
  static readonly JOURNEY: readonly Tip[] = [
    Tip.MapZoom,
    Tip.MapView,
    Tip.MapStops,
  ];
}

export type OnboardingState = {
  wizardDone: boolean;
  tipsSeen: Tip[];
  checklistHidden: boolean;
  /** False until a reminder is chosen, so the system prompt never arrives before the app is known. */
  notificationsAsked: boolean;
  /** The invitation to make an account has been answered (any answer), so it isn't shown again. */
  accountOffered: boolean;
  /** "Tern can now estimate your energy use" was turned down. */
  estimateOfferHidden: boolean;
  /** The ternary preview on Journey (without Plus) was hidden. */
  ternaryPreviewHidden: boolean;
};

export class Onboarding {
  /** A brand-new install: everything still to come. */
  static readonly NEW: OnboardingState = {
    wizardDone: false,
    tipsSeen: [],
    checklistHidden: false,
    notificationsAsked: false,
    accountOffered: false,
    estimateOfferHidden: false,
    ternaryPreviewHidden: false,
  };

  /** Someone already using Tern before getting started existed: none of it is shown. */
  static readonly DONE: OnboardingState = {
    wizardDone: true,
    tipsSeen: Object.values(Tip),
    checklistHidden: true,
    notificationsAsked: true,
    accountOffered: true,
    estimateOfferHidden: false,
    ternaryPreviewHidden: false,
  };
}

/** Nothing saved or logged means a new install; an older install in use skips it. Malformed reads as done. */
export function loadOnboarding(
  saved: unknown,
  inUse: boolean,
  /** Turned suggestions off before there was an offer to hide. */
  optedOut = false,
): OnboardingState {
  if (!inUse) return Onboarding.NEW;
  if (!saved || typeof saved !== 'object')
    return { ...Onboarding.DONE, estimateOfferHidden: optedOut };
  const s = saved as Partial<Record<keyof OnboardingState, unknown>>;
  const flag = (value: unknown, fallback: boolean) =>
    typeof value === 'boolean' ? value : fallback;
  const tips = Object.values(Tip);
  return {
    wizardDone: flag(s.wizardDone, true),
    tipsSeen: Array.isArray(s.tipsSeen)
      ? tips.filter((t) => (s.tipsSeen as unknown[]).includes(t))
      : tips,
    checklistHidden: flag(s.checklistHidden, true),
    notificationsAsked: flag(s.notificationsAsked, true),
    accountOffered: flag(s.accountOffered, true),
    estimateOfferHidden: flag(s.estimateOfferHidden, optedOut),
    ternaryPreviewHidden: flag(s.ternaryPreviewHidden, false),
  };
}
