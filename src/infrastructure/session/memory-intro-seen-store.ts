import type { IntroSeenStore } from '../../application/piola-intro';

// For a player who is not signed in: the flag lasts until the page reloads.
export class MemoryIntroSeenStore implements IntroSeenStore {
  private seen = false;

  hasSeenIntro(): Promise<boolean> {
    return Promise.resolve(this.seen);
  }

  markIntroSeen(): Promise<void> {
    this.seen = true;
    return Promise.resolve();
  }
}
