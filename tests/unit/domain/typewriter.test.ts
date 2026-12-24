import { describe, expect, it } from 'vitest';
import { TYPEWRITER_CHARS_PER_SECOND } from '../../../src/domain/gameplay.config';
import { isTypingDone, typewriterDurationMs, visibleText } from '../../../src/domain/typewriter';

const CPS = 40;

describe('typewriter', () => {
  it('reveals one character every 25 ms at 40 characters per second', () => {
    expect(TYPEWRITER_CHARS_PER_SECOND).toBe(CPS);
    expect(visibleText('Hola', 0, CPS)).toBe('');
    expect(visibleText('Hola', 24, CPS)).toBe('');
    expect(visibleText('Hola', 25, CPS)).toBe('H');
    expect(visibleText('Hola', 75, CPS)).toBe('Hol');
  });

  it('stops at the full text and reports the total duration', () => {
    expect(typewriterDurationMs('Hola', CPS)).toBe(100);
    expect(visibleText('Hola', 5000, CPS)).toBe('Hola');
    expect(isTypingDone('Hola', 99, CPS)).toBe(false);
    expect(isTypingDone('Hola', 100, CPS)).toBe(true);
  });

  it('never splits accented letters or emoji', () => {
    expect(visibleText('¿Qué? 🐈', 175, CPS)).toBe('¿Qué? 🐈');
    expect(typewriterDurationMs('🐈', CPS)).toBe(25);
  });
});
