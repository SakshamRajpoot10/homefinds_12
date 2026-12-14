#!/usr/bin/env node
/**
 * Deterministic environment & integration readiness check for HomeFinds 2.0.
 * Never prints secret values — only reports presence/configuration status.
 */
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();

function checkCmd(cmd) {
  try {
    return execSync(cmd, { stdio: ['ignore', 'pipe', 'pipe'] }).toString().trim();
  } catch {
    return null;
  }
}

console.log('=== HomeFinds 2.0 Environment Check ===');
console.log(`Node.js: ${process.version}`);
console.log(`pnpm:    ${checkCmd('pnpm -v') ?? 'NOT INSTALLED'}`);
console.log(`Docker:  ${checkCmd('docker --version') ?? 'NOT INSTALLED (use managed cloud DB/Redis or install Docker Desktop)'}`);

const envPath = path.join(rootDir, '.env');
if (!fs.existsSync(envPath)) {
  console.log('.env:    NOT FOUND (copy .env.example -> .env when ready)');
} else {
  const raw = fs.readFileSync(envPath, 'utf8');
  const keys = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#') && l.includes('='))
    .map((l) => {
      const idx = l.indexOf('=');
      return [l.slice(0, idx).trim(), l.slice(idx + 1).trim()];
    });
  const map = Object.fromEntries(keys);
  const required = [
    'DATABASE_URL',
    'REDIS_URL',
    'BETTER_AUTH_SECRET',
    'GOOGLE_CLIENT_ID',
    'GOOGLE_CLIENT_SECRET',
    'CLOUDINARY_CLOUD_NAME',
    'AI_PROVIDER_API_KEY',
  ];
  console.log('\nIntegration Credentials Status:');
  for (const k of required) {
    const configured = Boolean(map[k] && !map[k].startsWith('your_'));
    console.log(`  - ${k}: ${configured ? 'CONFIGURED' : 'UNCONFIGURED'}`);
  }
}
