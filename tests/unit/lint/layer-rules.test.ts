import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

const eslint = new ESLint();

async function restrictedImports(filePath: string, code: string): Promise<number> {
  const [result] = await eslint.lintText(code, { filePath });
  return result?.messages.filter((m) => m.ruleId === 'no-restricted-imports').length ?? 0;
}

describe('clean layer import rules', () => {
  it.each([
    ['src/domain/x.ts', "import { a } from '../application/a';"],
    ['src/domain/x.ts', "import { a } from '../infrastructure/i18n/i18n';"],
    ['src/domain/x.ts', "import { a } from '../presentation/theme/design-tokens';"],
    ['src/domain/x.ts', "import { z } from 'zod';"],
    ['src/application/x.ts', "import { t } from '../infrastructure/i18n/i18n';"],
    ['src/application/x.ts', "import { a } from '../presentation/theme/design-tokens';"],
    ['src/infrastructure/x.ts', "import { a } from '../presentation/theme/design-tokens';"],
  ])('blocks %s importing %s', async (filePath, code) => {
    expect(await restrictedImports(filePath, `${code}\nexport const used = a;`)).toBe(1);
  });

  it.each([
    ['src/domain/x.ts', "import { a } from './knowledge-node';"],
    ['src/application/x.ts', "import { a } from '../domain/knowledge-node';"],
    ['src/application/x.ts', "import { z } from 'zod';"],
    ['src/infrastructure/x.ts', "import { a } from '../application/learning-event.schema';"],
    ['src/presentation/x.ts', "import { t } from '../infrastructure/i18n/i18n';"],
  ])('allows %s importing %s', async (filePath, code) => {
    expect(await restrictedImports(filePath, `${code}\nexport const used = a;`)).toBe(0);
  });
});
