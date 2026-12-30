import { z } from 'zod';
import { MAX_QUBITS, MIN_QUBITS, SINGLE_QUBIT_GATES } from '../domain/quantum/statevector';
import { VERIFICATION_LIMITS } from '../domain/quantum/verification';

// Wire shape of the Braket verification request (docs/contracts.md, D-30).
// functions/braket-verify/handler.py mirrors these rules.
const qubitIndex = z
  .number()
  .int()
  .min(0)
  .max(MAX_QUBITS - 1);

const singleQubitGateSchema = z.strictObject({ gate: z.enum(SINGLE_QUBIT_GATES), target: qubitIndex });
const cnotGateSchema = z.strictObject({ gate: z.literal('CNOT'), control: qubitIndex, target: qubitIndex });
const gateSchema = z.discriminatedUnion('gate', [singleQubitGateSchema, cnotGateSchema]);

export const verificationRequestSchema = z
  .strictObject({
    qubits: z.number().int().min(MIN_QUBITS).max(MAX_QUBITS),
    gates: z.array(gateSchema).max(VERIFICATION_LIMITS.maxGates),
    shots: z.number().int().min(VERIFICATION_LIMITS.shots.min).max(VERIFICATION_LIMITS.shots.max),
  })
  .superRefine(({ qubits, gates }, context) => {
    gates.forEach((gate, index) => {
      const used = gate.gate === 'CNOT' ? [gate.control, gate.target] : [gate.target];
      if (used.some((qubit) => qubit >= qubits)) {
        context.addIssue({ code: 'custom', path: ['gates', index], message: `Gate uses a qubit outside 0 to ${qubits - 1}` });
      }
      if (gate.gate === 'CNOT' && gate.control === gate.target) {
        context.addIssue({ code: 'custom', path: ['gates', index], message: 'CNOT control and target must differ' });
      }
    });
  });

export type VerificationRequest = z.infer<typeof verificationRequestSchema>;
