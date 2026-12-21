/** The tern seen from above, cropped from design/flying-bird-icon.png. */
export class TernIcon {
  static readonly SOURCE = require('../../../../../assets/journey-tern.png');
  /** Height over width of the image. */
  static readonly RATIO = 119 / 72;
  /** Where its body sits in the image, as shares of the width and height: it turns about here. */
  static readonly ANCHOR = { x: 0.611, y: 0.464 };
  /** The way it's drawn heading, in degrees clockwise from east: right and a little down. */
  static readonly HEADING = 15;
}
