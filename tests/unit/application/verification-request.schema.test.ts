import { describe, expect, it } from 'vitest';
import { verificationRequestSchema } from '../../../src/application/verification-request.schema';

const bell = {
  qubits: 2,
  gates: [
    { gate: 'H', target: 0 },
    { gate: 'CNOT', control: 0, target: 1 },
  ],
  shots: 100,
};
const hGates = (count: number) => Array.from({ length: count }, () => ({ gate: 'H', target: 0 }));
const parses = (input: unknown) => verificationRequestSchema.safeParse(input).success;

describe('verificationRequestSchema', () => {
  it('accepts the Bell circuit', () => {
    expect(verificationRequestSchema.parse(bell)).toEqual(bell);
  });

  it('accepts the limits: 1 and 3 qubits, 0 and 20 gates, 1 and 1000 shots', () => {
    expect(parses({ qubits: 1, gates: [], shots: 1 })).toBe(true);
    expect(parses({ qubits: 3, gates: hGates(20), shots: 1000 })).toBe(true);
    expect(parses({ qubits: 3, gates: [{ gate: 'Z', target: 2 }], shots: 10 })).toBe(true);
  });

  it.each([
    ['0 qubits', { ...bell, qubits: 0 }],
    ['4 qubits', { ...bell, qubits: 4 }],
    ['a fractional qubit count', { ...bell, qubits: 2.5 }],
    ['21 gates', { ...bell, qubits: 1, gates: hGates(21) }],
    ['0 shots', { ...bell, shots: 0 }],
    ['1001 shots', { ...bell, shots: 1001 }],
    ['fractional shots', { ...bell, shots: 1.5 }],
    ['shots as a string', { ...bell, shots: '100' }],
    ['an unknown gate', { ...bell, gates: [{ gate: 'T', target: 0 }] }],
    ['a lowercase gate', { ...bell, gates: [{ gate: 'h', target: 0 }] }],
    ['a target outside the circuit', { ...bell, gates: [{ gate: 'X', target: 2 }] }],
    ['a negative target', { ...bell, gates: [{ gate: 'X', target: -1 }] }],
    ['CNOT with control equal to target', { ...bell, gates: [{ gate: 'CNOT', control: 1, target: 1 }] }],
    ['CNOT without control', { ...bell, gates: [{ gate: 'CNOT', target: 1 }] }],
    ['a control on a single-qubit gate', { ...bell, gates: [{ gate: 'H', control: 0, target: 1 }] }],
    ['an unknown top-level field', { ...bell, device: 'arn:aws:braket:::device/qpu' }],
    ['a missing field', { qubits: 2, gates: [] }],
    ['a non-object', 'H 0; CNOT 0 1'],
  ])('rejects %s', (_label, input) => {
    expect(parses(input)).toBe(false);
  });
});
