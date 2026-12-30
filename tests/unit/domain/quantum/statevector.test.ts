import { describe, expect, it } from 'vitest';
import { multiply } from '../../../../src/domain/quantum/complex';
import {
  applyGate,
  equalUpToGlobalPhase,
  MAX_QUBITS,
  probabilities,
  runCircuit,
  zeroState,
  type Gate,
  type StateVector,
} from '../../../../src/domain/quantum/statevector';

const r = Math.SQRT1_2;
const real = (...values: number[]): StateVector => values.map((re) => ({ re, im: 0 }));

function expectState(actual: StateVector, expected: StateVector): void {
  expect(actual).toHaveLength(expected.length);
  actual.forEach((amplitude, index) => {
    expect(amplitude.re).toBeCloseTo(expected[index]?.re ?? NaN, 12);
    expect(amplitude.im).toBeCloseTo(expected[index]?.im ?? NaN, 12);
  });
}

function basisState(qubits: number, index: number): StateVector {
  return real(...Array.from({ length: 2 ** qubits }, (_, i) => (i === index ? 1 : 0)));
}

describe('statevector core', () => {
  it('starts in |0...0>', () => {
    expectState(zeroState(2), real(1, 0, 0, 0));
  });

  it('H·H = I on every qubit of every basis state, for 1 to 3 qubits', () => {
    for (let qubits = 1; qubits <= MAX_QUBITS; qubits++) {
      for (let index = 0; index < 2 ** qubits; index++) {
        for (let target = 0; target < qubits; target++) {
          const start = basisState(qubits, index);
          const h: Gate = { gate: 'H', target };
          expectState(applyGate(applyGate(start, h), h), start);
        }
      }
    }
  });

  it('H puts |0> in equal superposition and H on |1> gives a minus sign', () => {
    expectState(runCircuit(1, [{ gate: 'H', target: 0 }]), real(r, r));
    expectState(
      runCircuit(1, [
        { gate: 'X', target: 0 },
        { gate: 'H', target: 0 },
      ]),
      real(r, -r),
    );
  });

  it('Z flips only the sign of |1>', () => {
    expectState(applyGate(real(r, r), { gate: 'Z', target: 0 }), real(r, -r));
  });

  it('orders qubits like Braket: qubit 0 is the most significant bit', () => {
    expectState(runCircuit(2, [{ gate: 'X', target: 0 }]), real(0, 0, 1, 0));
    expectState(runCircuit(2, [{ gate: 'X', target: 1 }]), real(0, 1, 0, 0));
  });

  it('builds the Bell state Φ+ from H on qubit 0 then CNOT 0 to 1', () => {
    const bell = runCircuit(2, [
      { gate: 'H', target: 0 },
      { gate: 'CNOT', control: 0, target: 1 },
    ]);
    expectState(bell, real(r, 0, 0, r));
    expect(probabilities(bell).map((p) => Number(p.toFixed(12)))).toEqual([0.5, 0, 0, 0.5]);
  });

  it('CNOT flips the target only when the control is 1', () => {
    const cnot: Gate = { gate: 'CNOT', control: 1, target: 0 };
    expectState(applyGate(basisState(2, 0b01), cnot), basisState(2, 0b11));
    expectState(applyGate(basisState(2, 0b10), cnot), basisState(2, 0b10));
  });

  it('rejects qubit counts and qubit indices out of range', () => {
    expect(() => zeroState(0)).toThrow(RangeError);
    expect(() => zeroState(4)).toThrow(RangeError);
    expect(() => runCircuit(2, [{ gate: 'H', target: 2 }])).toThrow(RangeError);
    expect(() => runCircuit(2, [{ gate: 'CNOT', control: 1, target: 1 }])).toThrow(RangeError);
  });
});

describe('equalUpToGlobalPhase', () => {
  const phiPlus = real(r, 0, 0, r);
  const phiMinus = real(r, 0, 0, -r);

  it('accepts the same state times a global phase', () => {
    const timesI = phiPlus.map((amplitude) => multiply(amplitude, { re: 0, im: 1 }));
    const timesMinusOne = phiPlus.map((amplitude) => multiply(amplitude, { re: -1, im: 0 }));
    expect(equalUpToGlobalPhase(timesI, phiPlus)).toBe(true);
    expect(equalUpToGlobalPhase(timesMinusOne, phiPlus)).toBe(true);
  });

  it('separates Φ+ from Φ− although both measure 00 and 11 with the same counts', () => {
    expect(probabilities(phiPlus)).toEqual(probabilities(phiMinus));
    expect(equalUpToGlobalPhase(phiMinus, phiPlus)).toBe(false);
  });

  it('rejects states of different sizes', () => {
    expect(equalUpToGlobalPhase(real(1, 0), real(1, 0, 0, 0))).toBe(false);
  });
});
