// Turns design/quantum-piogamming-tokens.json into CSS custom properties, so code never
// holds hex values or font names (game-scene skill).
export type CssVariables = Readonly<Record<`--${string}`, string>>;

interface TokenTree {
  color?: unknown;
  typography?: unknown;
  assets?: { tileSizePx?: unknown; basePixelScale?: unknown; rendering?: unknown };
}

function kebab(segment: string): string {
  return segment
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[_\s]+/g, '-')
    .toLowerCase();
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function colorVariables(node: unknown, path: string[], out: Record<string, string>): void {
  if (!isRecord(node)) return;
  if (typeof node['value'] === 'string') {
    out[`--color-${path.map(kebab).join('-')}`] = node['value'];
    return;
  }
  for (const [key, child] of Object.entries(node)) colorVariables(child, [...path, key], out);
}

function fontVariables(typography: unknown, out: Record<string, string>): void {
  if (!isRecord(typography)) return;
  for (const [role, spec] of Object.entries(typography)) {
    if (isRecord(spec) && typeof spec['family'] === 'string') out[`--font-${kebab(role)}`] = spec['family'];
  }
}

function assetVariables(assets: TokenTree['assets'], out: Record<string, string>): void {
  if (typeof assets?.tileSizePx === 'number') out['--tile-size'] = `${assets.tileSizePx}px`;
  if (typeof assets?.basePixelScale === 'number') out['--pixel-scale'] = String(assets.basePixelScale);
  if (typeof assets?.rendering === 'string') out['--image-rendering'] = assets.rendering;
}

export function tokensToCssVariables(tokens: TokenTree): CssVariables {
  const out: Record<string, string> = {};
  colorVariables(tokens.color, [], out);
  fontVariables(tokens.typography, out);
  assetVariables(tokens.assets, out);
  return out as CssVariables;
}
