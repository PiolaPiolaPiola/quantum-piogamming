export type Translate = (key: string) => string;

// t() returns the key itself when a locale has no text for it, so an unchanged key is a missing line.
export function resolveDialogLine(key: string, translate: Translate): string {
  if (key.trim() === '') throw new Error('Dialog key is empty');
  const text = translate(key);
  if (text === key) throw new Error(`Dialog key "${key}" has no text in the locale files`);
  return text;
}
