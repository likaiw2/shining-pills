import esbuild from 'esbuild';
import process from 'node:process';

const production = process.argv.includes('production');

const context = await esbuild.context({
  entryPoints: ['main.ts'],
  bundle: true,
  outfile: 'main.js',
  format: 'cjs',
  platform: 'browser',
  target: 'es2020',
  sourcemap: production ? false : 'inline',
  logLevel: 'info',
  external: ['obsidian', 'electron'],
});

if (production) {
  await context.rebuild();
  await context.dispose();
} else {
  await context.watch();
}

