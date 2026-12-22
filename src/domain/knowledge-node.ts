export const KNOWLEDGE_NODE_STATUSES = ['seen', 'practiced', 'mastered'] as const;
export type KnowledgeNodeStatus = (typeof KNOWLEDGE_NODE_STATUSES)[number];

export const ERAS = [1, 2, 3, 4] as const;
export type Era = (typeof ERAS)[number];

export const CONCEPT_ID_PATTERN = /^[a-z][a-z0-9-]{2,40}$/;
export const SOURCE_TEXT_MAX_LENGTH = 2000;

export type ConceptId = string;

export interface KnowledgeNode {
  readonly id: string;
  readonly conceptId: ConceptId;
  readonly era: Era;
  readonly status: KnowledgeNodeStatus;
  readonly evidenceCount: number;
  readonly sourceText?: string;
  readonly links: readonly string[];
  readonly updatedAt: string;
}

export function isConceptId(value: string): value is ConceptId {
  return CONCEPT_ID_PATTERN.test(value);
}
