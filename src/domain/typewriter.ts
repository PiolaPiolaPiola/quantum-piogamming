// Counts characters, not UTF-16 units, so accented letters and emoji are never cut in half.
const characters = (text: string): string[] => Array.from(text);

export function visibleCharacterCount(text: string, elapsedMs: number, charsPerSecond: number): number {
  const shown = Math.floor((Math.max(0, elapsedMs) * charsPerSecond) / 1000);
  return Math.min(characters(text).length, shown);
}

export function visibleText(text: string, elapsedMs: number, charsPerSecond: number): string {
  return characters(text).slice(0, visibleCharacterCount(text, elapsedMs, charsPerSecond)).join('');
}

export function typewriterDurationMs(text: string, charsPerSecond: number): number {
  return Math.ceil((characters(text).length * 1000) / charsPerSecond);
}

export function isTypingDone(text: string, elapsedMs: number, charsPerSecond: number): boolean {
  return elapsedMs >= typewriterDurationMs(text, charsPerSecond);
}
