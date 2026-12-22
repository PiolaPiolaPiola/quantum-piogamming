import { KNOWLEDGE_NODE_STATUSES, type KnowledgeNodeStatus } from './knowledge-node';
import { STATUS_THRESHOLDS } from './progression.config';

export function statusForEvidence(
  evidenceCount: number,
  thresholds: Readonly<Record<KnowledgeNodeStatus, number>> = STATUS_THRESHOLDS,
): KnowledgeNodeStatus {
  if (!Number.isInteger(evidenceCount) || evidenceCount < 0) {
    throw new RangeError(`evidenceCount must be a non-negative integer, got ${evidenceCount}`);
  }
  let reached: KnowledgeNodeStatus = 'seen';
  for (const status of KNOWLEDGE_NODE_STATUSES) {
    if (evidenceCount >= thresholds[status]) reached = status;
  }
  return reached;
}
