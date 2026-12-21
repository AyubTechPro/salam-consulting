#!/usr/bin/env node
import { spawnSync } from 'node:child_process';

const STEPS = [
  {
    name: '1/7 TypeScript Strict Check (tsc --noEmit)',
    cmd: 'npx',
    args: ['tsc', '--noEmit'],
  },
  {
    name: '2/7 ESLint Gate (npm run lint)',
    cmd: 'npm',
    args: ['run', 'lint'],
  },
  {
    name: '3/7 i18n Key & Placeholder Parity (en, ru, tg)',
    cmd: 'node',
    args: ['scripts/check-i18n.mjs'],
  },
  {
    name: '4/7 Next.js Production Build (npm run build)',
    cmd: 'npm',
    args: ['run', 'build'],
  },
  {
    name: '5/7 Behavioral Security & SEO Unit Suite (Vitest)',
    cmd: 'npm',
    args: ['test'],
  },
  {
    name: '6/7 Live Production Server Security & Smoke Probe',
    cmd: 'node',
    args: ['scripts/smoke-verify.mjs'],
  },
  {
    name: '7/7 Zero-JS AI-Bot Visibility & GEO Gate',
    cmd: 'node',
    args: ['scripts/check-ai-visibility.mjs'],
  },
];

for (const step of STEPS) {
  console.log(`\n=== ${step.name} ===`);
  const result = spawnSync(step.cmd, step.args, {
    stdio: 'inherit',
    env: process.env,
  });

  if (result.status !== 0) {
    console.error(`\n[verify] FAILED at step: ${step.name}`);
    process.exit(result.status ?? 1);
  }
}

console.log('\n[verify] ALL 7 VERIFICATION GATES PASSED WITH 0 ERRORS.');
