import tokens from '../../../design/quantum-piogamming-tokens.json';

// Phaser shapes take colors as numbers; the hex values stay in the design tokens.
const toNumber = (hex: string): number => Number.parseInt(hex.slice(1), 16);

export const SCENE_COLORS = {
  piola: toNumber(tokens.color.commonEntities.piolaYellow.value),
  piolaOutline: toNumber(tokens.color.commonEntities.piolaOutline.value),
  cardboard: toNumber(tokens.color.commonEntities.schrodingerCardboard.value),
  halo: toNumber(tokens.color.commonEntities.schrodingerHalo.value),
  portal: toNumber(tokens.color.quantumUI.violet.value),
  portalGlow: toNumber(tokens.color.quantumUI.cyan.value),
  panel: toNumber(tokens.color.quantumUI.bgPanel.value),
  panelBorder: toNumber(tokens.color.quantumUI.cyan.value),
  bubble: toNumber(tokens.color.quantumUI.textMain.value),
  bubbleOutline: toNumber(tokens.color.quantumUI.bgAbyss.value),
} as const;

// Phaser text takes CSS strings.
export const SCENE_TEXT = {
  displayFont: tokens.typography.display.family,
  bodyFont: tokens.typography.body.family,
  main: tokens.color.quantumUI.textMain.value,
  muted: tokens.color.quantumUI.textMuted.value,
  speaker: tokens.color.quantumUI.gold.value,
  onBubble: tokens.color.quantumUI.bgAbyss.value,
} as const;
