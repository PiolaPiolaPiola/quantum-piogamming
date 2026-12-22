import tokens from '../../../design/quantum-piogamming-tokens.json';
import { tokensToCssVariables } from './design-tokens';

export function applyDesignTokens(root: HTMLElement = document.documentElement): void {
  for (const [name, value] of Object.entries(tokensToCssVariables(tokens))) {
    root.style.setProperty(name, value);
  }
}
