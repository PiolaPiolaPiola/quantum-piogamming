import { z } from 'zod';
import { isKnownConcept } from '../domain/concept-catalog';
import { CONCEPT_ID_PATTERN } from '../domain/knowledge-node';
import { IDEMPOTENCY_KEY_LENGTH, LEARNING_EVENT_TYPES, SOURCE_ID_LENGTH } from '../domain/learning-event';

// Wire shape of the record_learning_event payload (snake_case, see docs/contracts.md).
// Layer 1 of ADR-009: instant feedback only. The database function is the authority.
export const learningEventPayloadSchema = z.strictObject({
  idempotency_key: z.string().min(IDEMPOTENCY_KEY_LENGTH.min).max(IDEMPOTENCY_KEY_LENGTH.max),
  type: z.enum(LEARNING_EVENT_TYPES),
  concept_id: z.string().regex(CONCEPT_ID_PATTERN).refine(isKnownConcept, { message: 'Unknown concept_id' }),
  source_id: z.string().min(SOURCE_ID_LENGTH.min).max(SOURCE_ID_LENGTH.max),
});

export type LearningEventPayload = z.infer<typeof learningEventPayloadSchema>;
