// Baut die Seite zweimal für die E2E-Tests:
//   dist/     ohne PUBLIC_GA_ID (kein Banner, kein Skript)
//   dist-ga/  mit PUBLIC_GA_ID=G-TEST123 (Consent-Tests)
import { spawnSync } from 'node:child_process';

function build(args, env) {
  const r = spawnSync('npx', ['astro', 'build', ...args], {
    stdio: 'inherit',
    env: { ...process.env, ...env },
  });
  if (r.status !== 0) process.exit(r.status ?? 1);
}
build([], { PUBLIC_GA_ID: '' });
build(['--outDir', 'dist-ga'], { PUBLIC_GA_ID: 'G-TEST123' });
