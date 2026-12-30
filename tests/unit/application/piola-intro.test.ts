import { describe, expect, it } from 'vitest';
import { completeIntro, introToPlay, PIOLA_INTRO_KEYS, type IntroSeenStore } from '../../../src/application/piola-intro';
import { MemoryIntroSeenStore } from '../../../src/infrastructure/session/memory-intro-seen-store';
import { resolveDialogLine } from '../../../src/application/dialog-line';
import { t } from '../../../src/infrastructure/i18n/i18n';

const failing: IntroSeenStore = {
  hasSeenIntro: () => Promise.reject(new Error('offline')),
  markIntroSeen: () => Promise.reject(new Error('offline')),
};

describe('Piola intro', () => {
  it('plays the intro lines for a player who has not seen them', async () => {
    expect(await introToPlay(new MemoryIntroSeenStore())).toEqual(PIOLA_INTRO_KEYS);
  });

  it('plays nothing once the intro is completed', async () => {
    const store = new MemoryIntroSeenStore();
    expect(await completeIntro(store)).toBe(true);
    expect(await introToPlay(store)).toEqual([]);
  });

  it('plays the intro when the flag cannot be read', async () => {
    expect(await introToPlay(failing)).toEqual(PIOLA_INTRO_KEYS);
  });

  it('reports a flag that could not be saved', async () => {
    expect(await completeIntro(failing)).toBe(false);
  });

  it('has text for every intro line', () => {
    for (const key of PIOLA_INTRO_KEYS) expect(resolveDialogLine(key, t)).not.toBe('');
  });
});
