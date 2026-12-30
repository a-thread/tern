import { BirdSheet } from '@shared/models/birdSheet';
import { Sprite, type ScenePose } from './restScene';

/** The loading screen's tern, which flies the rest day's take-off once it is airborne. */
export class DepartureArt {
  /** Matched to the landing sheet. */
  static readonly BODY = '#D24D32';
  static readonly CHEEK = '#FFFFFF';
  /** A cell's width in the landing sheet's 1x pixels, so both terns come out the same size. */
  static readonly CELL_W = 139;
  /** The beak tip as a share of the cell, and where it is in the landing sheet's flight frame. */
  static readonly BEAK = { x: 241 / 256, y: 288 / 551 };
  static readonly LANDING_BEAK = { x: 113, y: 100 };
  /** The highest row the wings reach in any frame, of the cell's 551. */
  static readonly HIGHEST_ROW = 112;
}

/** Places the cell so its beak is where the landing tern's was. */
export function departureBox(bird: ScenePose['bird'], unit: number) {
  const k = Sprite.SCALE * unit;
  const width = DepartureArt.CELL_W * k;
  const height = width * BirdSheet.FRAME_ASPECT;
  const { BEAK, LANDING_BEAK } = DepartureArt;
  return {
    width,
    height,
    left:
      bird.x * unit + (LANDING_BEAK.x - Sprite.ANCHOR.x) * k - BEAK.x * width,
    top:
      bird.y * unit + (LANDING_BEAK.y - Sprite.ANCHOR.y) * k - BEAK.y * height,
  };
}
