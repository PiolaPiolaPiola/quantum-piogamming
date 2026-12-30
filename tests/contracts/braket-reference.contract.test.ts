import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { verificationRequestSchema } from '../../src/application/verification-request.schema';
import { equalUpToGlobalPhase, runCircuit, SINGLE_QUBIT_GATES, type StateVector } from '../../src/domain/quantum/statevector';
import fixture from '../fixtures/braket-reference.json';

// Fixture written by scripts/braket-reference/generate.py from Braket LocalSimulator (D-30).
// Amplitudes are rounded to 12 decimals, so the tolerance is well above that rounding.
const TOLERANCE = 1e-9;

const fixtureSchema = z.object({
  braketSdkVersion: z.string(),
  circuits: z
    .array(
      z.object({
        name: z.string(),
        request: verificationRequestSchema,
        amplitudes: z.array(z.tuple([z.number(), z.number()])),
      }),
    )
    .min(1),
});

const { circuits } = fixtureSchema.parse(fixture);
const toState = (pairs: [number, number][]): StateVector => pairs.map(([re, im]) => ({ re, im }));
const reference = (name: string): StateVector => {
  const circuit = circuits.find((candidate) => candidate.name === name);
  if (!circuit) throw new Error(`Fixture has no circuit "${name}"`);
  return toState(circuit.amplitudes);
};

describe('browser statevector core vs Braket LocalSimulator', () => {
  it.each(circuits.map((circuit) => [circuit.name, circuit] as const))('%s has the same amplitudes', (_name, circuit) => {
    const browser = runCircuit(circuit.request.qubits, circuit.request.gates);
    expect(equalUpToGlobalPhase(browser, toState(circuit.amplitudes), TOLERANCE)).toBe(true);
  });

  // Counting 00 and 11 cannot tell Φ+ from Φ−; only the amplitudes can.
  it('keeps the four Bell states apart', () => {
    const bellStates = ['bell_phi_plus', 'bell_phi_minus', 'bell_psi_plus', 'bell_psi_minus'].map(reference);
    bellStates.forEach((a, i) =>
      bellStates.forEach((b, j) => expect(equalUpToGlobalPhase(a, b, TOLERANCE)).toBe(i === j)),
    );
  });

  it('covers every allowed gate on 1, 2 and 3 qubits', () => {
    const gates = new Set(circuits.flatMap((circuit) => circuit.request.gates.map(({ gate }) => gate)));
    expect([...gates].sort()).toEqual([...SINGLE_QUBIT_GATES, 'CNOT'].sort());
    expect(new Set(circuits.map((circuit) => circuit.request.qubits))).toEqual(new Set([1, 2, 3]));
  });
});
