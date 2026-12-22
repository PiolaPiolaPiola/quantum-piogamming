import type { ConceptId } from './knowledge-node';

export const LEARNING_EVENT_TYPES = [
  'challenge_solved',
  'side_quest_completed',
  'npc_help',
  'journal_saved',
  'example_created',
] as const;
export type LearningEventType = (typeof LEARNING_EVENT_TYPES)[number];

export const IDEMPOTENCY_KEY_LENGTH = { min: 8, max: 80 } as const;
export const SOURCE_ID_LENGTH = { min: 1, max: 80 } as const;

export interface LearningEvent {
  readonly idempotencyKey: string;
  readonly type: LearningEventType;
  readonly conceptId: ConceptId;
  readonly sourceId: string;
}
