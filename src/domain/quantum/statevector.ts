import { add, conjugate, magnitudeSquared, multiply, negate, ONE, scale, subtract, ZERO, type Complex } from './complex';

export const MIN_QUBITS = 1;
export const MAX_QUBITS = 3;
export const SINGLE_QUBIT_GATES = ['H', 'X', 'Z'] as const;

export type SingleQubitGateName = (typeof SINGLE_QUBIT_GATES)[number];
export type Gate =
  | { readonly gate: SingleQubitGateName; readonly target: number }
  | { readonly gate: 'CNOT'; readonly control: number; readonly target: number };
export type StateVector = readonly Complex[];

const INV_SQRT2 = Math.SQRT1_2;
const DEFAULT_TOLERANCE = 1e-9;

// Same order as Amazon Braket: qubit 0 is the most significant bit of the basis index.
const bitMask = (qubits: number, qubit: number): number => 1 << (qubits - 1 - qubit);

export function qubitCount(state: StateVector): number {
  return Math.log2(state.length);
}

export function zeroState(qubits: number): StateVector {
  assertQubitCount(qubits);
  return Array.from({ length: 2 ** qubits }, (_, index) => (index === 0 ? ONE : ZERO));
}

export function applyGate(state: StateVector, gate: Gate): StateVector {
  const qubits = qubitCount(state);
  assertGateFits(gate, qubits);
  const next = [...state];
  const targetMask = bitMask(qubits, gate.target);
  const controlMask = gate.gate === 'CNOT' ? bitMask(qubits, gate.control) : 0;
  // Visit each pair (|..0..>, |..1..>) on the target qubit once.
  for (let low = 0; low < state.length; low++) {
    if (low & targetMask) continue;
    if ((low & controlMask) !== controlMask) continue;
    const high = low | targetMask;
    const [a, b] = [state[low] ?? ZERO, state[high] ?? ZERO];
    const [newA, newB] = transformPair(gate.gate, a, b);
    next[low] = newA;
    next[high] = newB;
  }
  return next;
}

export function runCircuit(qubits: number, gates: readonly Gate[]): StateVector {
  return gates.reduce(applyGate, zeroState(qubits));
}

export function probabilities(state: StateVector): number[] {
  return state.map(magnitudeSquared);
}

// Two states are the same physical state when they differ only by a global phase e^{iφ}.
export function equalUpToGlobalPhase(a: StateVector, b: StateVector, tolerance = DEFAULT_TOLERANCE): boolean {
  if (a.length !== b.length) return false;
  const pivot = largestAmplitudeIndex(b);
  const pivotA = a[pivot] ?? ZERO;
  const pivotB = b[pivot] ?? ZERO;
  // phase = a_k / b_k, written as a_k · conj(b_k) / |b_k|².
  const phase = scale(multiply(pivotA, conjugate(pivotB)), 1 / magnitudeSquared(pivotB));
  if (Math.abs(magnitudeSquared(phase) - 1) > tolerance) return false;
  return a.every((amplitude, index) => {
    const difference = subtract(amplitude, multiply(phase, b[index] ?? ZERO));
    return magnitudeSquared(difference) <= tolerance * tolerance;
  });
}

function transformPair(name: Gate['gate'], a: Complex, b: Complex): [Complex, Complex] {
  switch (name) {
    case 'H':
      return [scale(add(a, b), INV_SQRT2), scale(subtract(a, b), INV_SQRT2)];
    case 'X':
    case 'CNOT':
      return [b, a];
    case 'Z':
      return [a, negate(b)];
  }
}

function largestAmplitudeIndex(state: StateVector): number {
  return state.reduce(
    (best, amplitude, index) => (magnitudeSquared(amplitude) > magnitudeSquared(state[best] ?? ZERO) ? index : best),
    0,
  );
}

function assertQubitCount(qubits: number): void {
  if (!Number.isInteger(qubits) || qubits < MIN_QUBITS || qubits > MAX_QUBITS) {
    throw new RangeError(`Qubit count must be ${MIN_QUBITS} to ${MAX_QUBITS}, got ${qubits}`);
  }
}

function assertGateFits(gate: Gate, qubits: number): void {
  assertQubitCount(qubits);
  const used = gate.gate === 'CNOT' ? [gate.control, gate.target] : [gate.target];
  if (used.some((qubit) => !Number.isInteger(qubit) || qubit < 0 || qubit >= qubits)) {
    throw new RangeError(`${gate.gate} uses a qubit outside 0 to ${qubits - 1}`);
  }
  if (gate.gate === 'CNOT' && gate.control === gate.target) {
    throw new RangeError('CNOT control and target must be different qubits');
  }
}
