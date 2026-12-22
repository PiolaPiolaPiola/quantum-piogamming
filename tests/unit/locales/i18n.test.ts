import { afterEach, describe, expect, it } from 'vitest';
import { currentLocale, DEFAULT_LOCALE, setLocale, t } from '../../../src/infrastructure/i18n/i18n';

describe('t()', () => {
  afterEach(() => setLocale(DEFAULT_LOCALE));

  it('uses Spanish by default', () => {
    expect(currentLocale()).toBe('es');
    expect(t('vault.title')).toBe('La Bóveda');
  });

  it('switches to English', () => {
    setLocale('en');
    expect(t('vault.status.mastered')).toBe('Mastered');
  });

  it('returns the key when it is missing, so gaps are visible', () => {
    expect(t('missing.key')).toBe('missing.key');
  });
});
