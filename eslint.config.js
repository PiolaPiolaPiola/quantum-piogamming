import js from '@eslint/js';
import tseslint from 'typescript-eslint';

// Clean layers (CLAUDE.md): domain -> application -> infrastructure -> presentation.
// A layer may import from the layers before it, never from the layers after it.
function layerImports(forbiddenLayers, extraPatterns = []) {
  return {
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          ...forbiddenLayers.map((layer) => ({
            group: [`**/${layer}`, `**/${layer}/**`],
            message: `This layer must not import from ${layer}/ (clean layers, CLAUDE.md).`,
          })),
          ...extraPatterns,
        ],
      },
    ],
  };
}

const domainIsPure = {
  regex: '^(?![.]{1,2}/)',
  message: 'domain/ is pure TypeScript: only relative imports inside domain/, no packages.',
};

export default tseslint.config(
  // tools/ holds local helper apps that are not part of the game (their bundles are not linted).
  { ignores: ['dist/', 'node_modules/', '.amplify/', 'tools/', '.venv*/'] },
  js.configs.recommended,
  ...tseslint.configs.strict,
  {
    rules: {
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
    },
  },
  {
    files: ['src/domain/**/*.ts'],
    rules: layerImports(['application', 'infrastructure', 'presentation'], [domainIsPure]),
  },
  {
    files: ['src/application/**/*.ts'],
    rules: layerImports(['infrastructure', 'presentation']),
  },
  {
    files: ['src/infrastructure/**/*.ts'],
    rules: layerImports(['presentation']),
  },
);
