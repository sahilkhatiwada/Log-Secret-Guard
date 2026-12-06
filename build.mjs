import esbuild from 'esbuild';
import { promises as fs } from 'fs';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

const entries = {
  'dist/index.js': 'src/index.ts',
  'dist/index.cjs': 'src/index.ts',
  'dist/integrations/pino.js': 'src/integrations/pino.ts',
  'dist/integrations/pino.cjs': 'src/integrations/pino.ts',
  'dist/integrations/winston.js': 'src/integrations/winston.ts',
  'dist/integrations/winston.cjs': 'src/integrations/winston.ts',
  'dist/integrations/console.js': 'src/integrations/console.ts',
  'dist/integrations/console.cjs': 'src/integrations/console.ts',
};

async function build() {
  // Create dist directories
  await fs.mkdir('dist/integrations', { recursive: true });

  // Build ESM and CommonJS for each entry
  for (const [outfile, entryPoint] of Object.entries(entries)) {
    const isCommonJS = outfile.endsWith('.cjs');

    console.log(`Building ${outfile}...`);

    await esbuild.build({
      entryPoints: [entryPoint],
      outfile,
      format: isCommonJS ? 'cjs' : 'esm',
      bundle: true,
      target: 'es2020',
      sourcemap: true,
    });
  }

  // Compile TypeScript declarations using tsc
  console.log('Compiling TypeScript declarations...');
  try {
    await execAsync('node ./node_modules/typescript/bin/tsc --emitDeclarationOnly --outDir dist');
    console.log('TypeScript declarations compiled!');
  } catch (err) {
    console.warn('Warning: TypeScript declaration compilation had issues:', err);
  }

  console.log('Build complete!');
}

build().catch((err) => {
  console.error(err);
  process.exit(1);
});
