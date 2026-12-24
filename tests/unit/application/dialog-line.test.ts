import { describe, expect, it } from 'vitest';
import { resolveDialogLine } from '../../../src/application/dialog-line';
import { t } from '../../../src/infrastructure/i18n/i18n';

describe('resolveDialogLine', () => {
  it('returns the Spanish text of a dialog key', () => {
    expect(resolveDialogLine('dialog.speaker.piola', t)).toBe('Piola');
    expect(resolveDialogLine('dialog.hub.gatePortal', t)).toBe(t('dialog.hub.gatePortal'));
  });

  it('fails for an empty key', () => {
    expect(() => resolveDialogLine('', t)).toThrow(/empty/);
    expect(() => resolveDialogLine('   ', t)).toThrow(/empty/);
  });

  it('fails for a key that has no text', () => {
    expect(() => resolveDialogLine('dialog.hub.missing', t)).toThrow(/dialog.hub.missing/);
  });
});
