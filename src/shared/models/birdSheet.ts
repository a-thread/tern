/** How the flying tern's cell sits around the square it is asked to fill. */
export class BirdSheet {
  static readonly FRAME_ASPECT = 551 / 256;
  // The art leaves room in its cell, so it's drawn larger than the footprint, about its centre.
  static readonly ART_SCALE = 1.25;
  // The face is a hole in the art, so it needs filling on any page, light or dark.
  static readonly CHEEK = '#FFFFFF';
}
