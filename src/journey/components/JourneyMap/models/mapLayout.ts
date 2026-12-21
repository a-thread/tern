/** Timings and sizes for the map's tern, labels and toggle. */
export class MapLayout {
  static readonly FLIGHT_MS = 1800;
  /** The tern's position updates at most this often (about 30 per second). */
  static readonly BIRD_UPDATE_MS = 33;
  /** Wings run corner to corner, so the wingspan is about twice this. */
  static readonly BIRD_W = 20;
  static readonly LABEL_W = 180;
  /** How far above or below the stop its name sits. */
  static readonly LABEL_ABOVE = 26;
  static readonly LABEL_BELOW = 10;
  /** The corner the zoom and view buttons take up, from the top-right: a name stays out of it. */
  static readonly CONTROLS_W = 128;
  static readonly CONTROLS_H = 48;
  /** How long a tapped stop's name stays up, from the latest tap. */
  static readonly LABEL_MS = 2500;
  /** Two taps this close together in time (ms) and space (points) make a double tap. */
  static readonly DOUBLE_TAP_MS = 300;
  static readonly DOUBLE_TAP_SLOP = 30;
  /** The most of the screen's height the map may take. */
  static readonly MAX_SCREEN_SHARE = 0.45;
}
