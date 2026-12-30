// Port for the intro flag. The use case needs only these two calls.
export interface IntroSeenStore {
  hasSeenIntro(): Promise<boolean>;
  markIntroSeen(): Promise<void>;
}

export const PIOLA_INTRO_KEYS = ['dialog.intro.welcome', 'dialog.intro.move', 'dialog.intro.interact'] as const;

// A failed read plays the intro: repeating it once is better than skipping the onboarding.
export async function introToPlay(store: IntroSeenStore): Promise<readonly string[]> {
  try {
    return (await store.hasSeenIntro()) ? [] : PIOLA_INTRO_KEYS;
  } catch {
    return PIOLA_INTRO_KEYS;
  }
}

// Returns false when the flag could not be saved; the intro then plays again next session.
export async function completeIntro(store: IntroSeenStore): Promise<boolean> {
  try {
    await store.markIntroSeen();
    return true;
  } catch {
    return false;
  }
}
