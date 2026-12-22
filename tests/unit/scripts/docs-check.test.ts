import { describe, expect, it } from 'vitest';
import { findStatusMismatches, stageStatesFromChecklist } from '../../../scripts/docs-check';

const checklist = [
  '# Checklist',
  '## Stage 0 · Foundations (stage/0-foundations)',
  '- [x] S0.1 First. Done.',
  '- [ ] S0.2 Second.',
  '  - BLOCKED: note with - [x] S9.9 inside is not an item',
  '## Stage 1 · Walk (stage/1-walk)',
  '- [ ] S1.1 First.',
  '## Stage 2 · Done stage',
  '- [x] S2.1 Only.',
  '## Notes',
  '- [x] S3.1 outside a stage is ignored',
].join('\n');

const readme = (s0: string, s1 = 'Not started', s2 = 'Done') =>
  ['## Status', '', '| Stage | Name | State |', '|---|---|---|', `| 0 | Foundations | ${s0} |`, `| 1 | Walk | ${s1} |`, `| 2 | X | ${s2} |`, '', '## Next'].join('\n');

describe('docs-check', () => {
  it('derives each stage state from its items', () => {
    expect(Object.fromEntries(stageStatesFromChecklist(checklist))).toEqual({
      0: 'In progress',
      1: 'Not started',
      2: 'Done',
    });
  });

  it('passes when the README matches', () => {
    expect(findStatusMismatches(readme('In progress'), checklist)).toEqual([]);
  });

  it('reports a stage whose state differs', () => {
    expect(findStatusMismatches(readme('Done'), checklist)).toEqual([
      'Stage 0: README says "Done", checklist says "In progress"',
    ]);
  });

  it('reports a README stage missing from the checklist', () => {
    const extra = readme('In progress').replace('| 2 | X |', '| 7 | X |');
    expect(findStatusMismatches(extra, checklist)).toEqual(['Stage 7 is in the README but not in docs/checklist.md']);
  });

  it('fails without a Status section', () => {
    expect(() => findStatusMismatches('# README', checklist)).toThrow('Status');
  });
});
