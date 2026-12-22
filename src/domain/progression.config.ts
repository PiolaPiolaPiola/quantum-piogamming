import type { KnowledgeNodeStatus } from './knowledge-node';

// Minimum accepted evidence for each status. record_learning_event reads the same values
// from the progression_thresholds table, and a contract test keeps both equal.
export const STATUS_THRESHOLDS: Readonly<Record<KnowledgeNodeStatus, number>> = {
  seen: 1,
  practiced: 3,
  mastered: 5,
};
