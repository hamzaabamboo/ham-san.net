import type { Languages } from '../i18n/ui';
import type { Daylight, RoomModelName } from './corners';
import type { HobbyObject } from './hobby-object';

const files = import.meta.glob<string>('../assets/stills/*', {
  query: '?url',
  import: 'default',
  eager: true
});
const at = (name: string) => files[`../assets/stills/${name}`];

const still = (name: string, widths: number[]) => ({
  src: at(`${name}.webp`),
  srcset: widths.map((width) => `${at(`${name}-${width}.avif`)} ${width}w`).join(', ')
});
export const frontStill = (light: Daylight) => still(`front-${light}`, [900, 1700]);
export const openingStill = (light: Daylight, tall: boolean, furnished = false) =>
  at(`${furnished ? 'furnished' : 'opening'}-${light}${tall ? '-tall' : ''}.webp`);
export const frontSizes = '(max-aspect-ratio: 21/20) 66vw, 56vw';
export const hobbyStill = (object: HobbyObject, light: Daylight) =>
  still(`hobby-${object}-${light}`, [640, 1280]);
export const missingStill = (light: Daylight) => still(`missing-${light}`, [960, 1904]);
export const modelStill = (model: RoomModelName, light: Daylight) =>
  still(`${model}-${light}`, [600, 1200]);
export const aboutStill = (light: Daylight, locale: Languages, wide = false) =>
  at(`about-${light}-${locale}${wide ? '-wide' : ''}.webp`);
