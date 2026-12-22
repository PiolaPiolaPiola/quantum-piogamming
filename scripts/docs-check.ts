// npm run docs:check — fails when the README "Status" table does not match docs/checklist.md
// (D-19, docs-sync skill). Runs on Node's built-in TypeScript type stripping.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export type StageState = 'Not started' | 'In progress' | 'Done';

const STAGE_HEADING = /^## Stage (\d+) /;
const ITEM = /^- \[( |x)\] S\d+\.\d+/;
const STATUS_ROW = /^\| (\d+) \| [^|]+ \| ([^|]+) \|$/;

export function stageStatesFromChecklist(checklist: string): Map<number, StageState> {
  const counts = new Map<number, { done: number; total: number }>();
  let stage: number | undefined;
  for (const line of checklist.split(/\r?\n/)) {
    const heading = STAGE_HEADING.exec(line);
    if (heading) {
      stage = Number(heading[1]);
      counts.set(stage, { done: 0, total: 0 });
      continue;
    }
    if (line.startsWith('## ')) stage = undefined;
    const item = ITEM.exec(line);
    const count = stage === undefined ? undefined : counts.get(stage);
    if (item && count) {
      count.total += 1;
      if (item[1] === 'x') count.done += 1;
    }
  }
  const states = new Map<number, StageState>();
  for (const [n, { done, total }] of counts) {
    states.set(n, done === 0 ? 'Not started' : done === total ? 'Done' : 'In progress');
  }
  return states;
}

export function stageStatesFromReadme(readme: string): Map<number, string> {
  const start = readme.indexOf('## Status');
  if (start === -1) throw new Error('README has no "## Status" section');
  const states = new Map<number, string>();
  for (const line of readme.slice(start).split(/\r?\n/).slice(1)) {
    if (line.startsWith('## ')) break;
    const row = STATUS_ROW.exec(line.trim());
    if (row) states.set(Number(row[1]), (row[2] as string).trim());
  }
  return states;
}

export function findStatusMismatches(readme: string, checklist: string): string[] {
  const expected = stageStatesFromChecklist(checklist);
  const actual = stageStatesFromReadme(readme);
  const problems: string[] = [];
  if (actual.size === 0) problems.push('README "Status" table has no stage rows');
  for (const [stage, state] of actual) {
    const want = expected.get(stage);
    if (want === undefined) problems.push(`Stage ${stage} is in the README but not in docs/checklist.md`);
    else if (state !== want) problems.push(`Stage ${stage}: README says "${state}", checklist says "${want}"`);
  }
  return problems;
}

function main(): void {
  const problems = findStatusMismatches(readFileSync('README.md', 'utf8'), readFileSync('docs/checklist.md', 'utf8'));
  if (problems.length > 0) {
    console.error(`docs:check failed:\n- ${problems.join('\n- ')}`);
    process.exit(1);
  }
  console.log('docs:check passed: README status matches docs/checklist.md');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
