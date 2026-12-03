import { studioTheme } from "@sanity/ui";
import type { StudioTheme } from "sanity";

/**
 * Sanity's default Studio theme with Nunito as the interface font (colours unchanged, so the
 * editor keeps the neutral Sanity look). Code blocks keep the default monospace font.
 *
 * Sanity UI trims each text line to its capital height, using per-size ascender and descender
 * heights tuned for its default font (Inter). They are recalculated here from Nunito's metrics,
 * so text stays vertically centred in buttons, inputs and menus.
 */
const NUNITO = '"Pansy Nunito", Nunito, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, system-ui, sans-serif';

// Nunito metrics (hhea / OS/2, units per em = 1000).
const ASCENT = 1.011;
const DESCENT = 0.353;
const CAP_HEIGHT = 0.705;

type FontSize = { fontSize: number; lineHeight: number; ascenderHeight: number; descenderHeight: number };

function retrim<T extends FontSize>(size: T): T {
  const halfLeading = (size.lineHeight - (ASCENT + DESCENT) * size.fontSize) / 2;
  return {
    ...size,
    ascenderHeight: Math.round(halfLeading + (ASCENT - CAP_HEIGHT) * size.fontSize),
    descenderHeight: Math.round(halfLeading + DESCENT * size.fontSize),
  };
}

function withNunito<T extends { family: string; sizes: FontSize[] }>(font: T): T {
  return { ...font, family: NUNITO, sizes: font.sizes.map(retrim) };
}

const { fonts, v2 } = studioTheme;

export const pansyTheme = {
  ...studioTheme,
  fonts: {
    ...fonts,
    heading: withNunito(fonts.heading),
    label: withNunito(fonts.label),
    text: withNunito(fonts.text),
  },
  v2: v2 && {
    ...v2,
    font: {
      ...v2.font,
      heading: withNunito(v2.font.heading),
      label: withNunito(v2.font.label),
      text: withNunito(v2.font.text),
    },
  },
} as StudioTheme;
