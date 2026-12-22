import { describe, expect, it } from 'vitest';
import en from '../../../src/locales/en.json';
import es from '../../../src/locales/es.json';

function leafKeys(tree: object, prefix = ''): string[] {
  return Object.entries(tree).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return typeof value === 'object' && value !== null ? leafKeys(value as object, path) : [path];
  });
}

describe('locales', () => {
  it('es and en have identical keys', () => {
    expect(leafKeys(en).sort()).toEqual(leafKeys(es).sort());
  });

  it('has no empty strings', () => {
    for (const tree of [es, en]) {
      const values = JSON.stringify(tree).match(/:""/g);
      expect(values).toBeNull();
    }
  });
});
