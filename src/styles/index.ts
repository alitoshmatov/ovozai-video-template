import type { Style } from '../engine/style';
import { blueprint } from './blueprint/style';
import { bold } from './bold/style';
import { chalk } from './chalk/style';
import { collage } from './collage/style';
import { comic } from './comic/style';
import { doodle } from './doodle/style';
import { neon } from './neon/style';
import { phone } from './phone/style';
import { pixel } from './pixel/style';
import { threeD } from './3d/style';
import { pictures } from './pictures/style';

/* Every style there is. A video names one: "style": "chalk". */

export const STYLES: Record<string, () => Style> = { '3d': threeD, blueprint, bold, chalk, collage, comic, doodle, neon, phone, pictures, pixel };

const made = new Map<string, Style>();

export function styleNamed(name = 'pictures'): Style {
  const make = STYLES[name];
  if (!make) throw new Error(`No style called "${name}". There are: ${Object.keys(STYLES).join(', ')} (src/styles)`);
  if (!made.has(name)) made.set(name, make());
  return made.get(name)!;
}
