import tokens from '../../../design/quantum-piogamming-tokens.json';

// Phaser shapes take colors as numbers; the hex values stay in the design tokens.
const toNumber = (hex: string): number => Number.parseInt(hex.slice(1), 16);

export const SCENE_COLORS = {
  piola: toNumber(tokens.color.commonEntities.piolaYellow.value),
  piolaOutline: toNumber(tokens.color.commonEntities.piolaOutline.value),
} as const;
