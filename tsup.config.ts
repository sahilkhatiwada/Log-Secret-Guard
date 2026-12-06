import { defineConfig } from 'tsup';

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    'integrations/pino': 'src/integrations/pino.ts',
    'integrations/winston': 'src/integrations/winston.ts',
    'integrations/console': 'src/integrations/console.ts',
  },
  format: ['esm', 'cjs'],
  dts: true,
  sourcemap: true,
  shims: true,
  clean: true,
  outDir: 'dist',
});
