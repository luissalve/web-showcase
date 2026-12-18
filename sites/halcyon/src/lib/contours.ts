// Marching squares over a regular grid. Output is a flat list x1, y1, x2, y2 in grid-index units.

function lerpAt(a: number, b: number, level: number): number {
  const span = b - a;
  if (span === 0) return 0.5;
  const t = (level - a) / span;
  return t < 0 ? 0 : t > 1 ? 1 : t;
}

/**
 * Appends the segments of one iso-level to `out` (cleared first) and returns it.
 * `values` holds cols * rows samples, row-major. A corner counts as "above" when it is >= level.
 */
export function contourSegments(
  values: ArrayLike<number>,
  cols: number,
  rows: number,
  level: number,
  out: number[] = [],
): number[] {
  out.length = 0;
  for (let j = 0; j < rows - 1; j += 1) {
    for (let i = 0; i < cols - 1; i += 1) {
      const tl = values[j * cols + i];
      const tr = values[j * cols + i + 1];
      const br = values[(j + 1) * cols + i + 1];
      const bl = values[(j + 1) * cols + i];
      const code = (tl >= level ? 8 : 0) | (tr >= level ? 4 : 0) | (br >= level ? 2 : 0) | (bl >= level ? 1 : 0);
      if (code === 0 || code === 15) continue;

      // Edge crossing points of this cell.
      const topX = i + lerpAt(tl, tr, level);
      const bottomX = i + lerpAt(bl, br, level);
      const leftY = j + lerpAt(tl, bl, level);
      const rightY = j + lerpAt(tr, br, level);
      const x0 = i;
      const x1 = i + 1;
      const y0 = j;
      const y1 = j + 1;

      switch (code) {
        case 1:
        case 14:
          out.push(x0, leftY, bottomX, y1);
          break;
        case 2:
        case 13:
          out.push(bottomX, y1, x1, rightY);
          break;
        case 3:
        case 12:
          out.push(x0, leftY, x1, rightY);
          break;
        case 4:
        case 11:
          out.push(topX, y0, x1, rightY);
          break;
        case 6:
        case 9:
          out.push(topX, y0, bottomX, y1);
          break;
        case 7:
        case 8:
          out.push(topX, y0, x0, leftY);
          break;
        case 5: {
          // top-right and bottom-left are above
          const centreAbove = (tl + tr + br + bl) / 4 >= level;
          if (centreAbove) out.push(topX, y0, x0, leftY, bottomX, y1, x1, rightY);
          else out.push(topX, y0, x1, rightY, x0, leftY, bottomX, y1);
          break;
        }
        case 10: {
          // top-left and bottom-right are above
          const centreAbove = (tl + tr + br + bl) / 4 >= level;
          if (centreAbove) out.push(topX, y0, x1, rightY, x0, leftY, bottomX, y1);
          else out.push(topX, y0, x0, leftY, bottomX, y1, x1, rightY);
          break;
        }
        default:
          break;
      }
    }
  }
  return out;
}
