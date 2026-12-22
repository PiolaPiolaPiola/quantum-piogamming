import { describe, expect, it } from 'vitest';
import tokens from '../../../design/quantum-piogamming-tokens.json';
import { tokensToCssVariables } from '../../../src/presentation/theme/design-tokens';

function countColorTokens(node: unknown): number {
  if (typeof node !== 'object' || node === null) return 0;
  if (typeof (node as { value?: unknown }).value === 'string') return 1;
  return Object.values(node).reduce<number>((sum, child) => sum + countColorTokens(child), 0);
}

describe('tokensToCssVariables', () => {
  const variables = tokensToCssVariables(tokens);

  it('maps a Quantum UI color to a kebab-case variable', () => {
    expect(variables['--color-quantum-ui-cyan']).toBe(tokens.color.quantumUI.cyan.value);
  });

  it('maps era palettes with their era prefix', () => {
    expect(variables['--color-eras-era1-vienna-1920s-academic-burgundy']).toBe(
      tokens.color.eras.era1_vienna_1920s.academicBurgundy.value,
    );
  });

  it('creates one variable per color token, all hex values', () => {
    const colors = Object.entries(variables).filter(([name]) => name.startsWith('--color-'));
    expect(colors).toHaveLength(countColorTokens(tokens.color));
    for (const [, value] of colors) expect(value).toMatch(/^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/);
  });

  it('maps typography and pixel-art asset settings', () => {
    expect(variables['--font-display']).toBe(tokens.typography.display.family);
    expect(variables['--font-body']).toBe(tokens.typography.body.family);
    expect(variables['--tile-size']).toBe(`${tokens.assets.tileSizePx}px`);
    expect(variables['--image-rendering']).toBe(tokens.assets.rendering);
  });

  it('ignores entries without a value', () => {
    expect(tokensToCssVariables({ color: { group: { status: 'approved', note: { role: 'x' } } } })).toEqual({});
  });
});
