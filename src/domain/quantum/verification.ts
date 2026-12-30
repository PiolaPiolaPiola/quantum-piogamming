// Limits of the Braket verification request (D-30). The Lambda handler mirrors them.
export const VERIFICATION_LIMITS = {
  maxGates: 20,
  shots: { min: 1, max: 1000 },
} as const;
