import { spawn } from 'node:child_process';
import path from 'node:path';
import { existsSync } from 'node:fs';

const root = path.resolve(import.meta.dirname, '..');

let shuttingDown = false;

function resolveBin(name) {
  // node_modules/.bin contains .cmd shims on Windows; invoke via node on the JS entry directly instead.
  const candidates = [
    path.join(root, 'node_modules', '.bin', `${name}.cmd`),
    path.join(root, 'node_modules', '.bin', name),
  ];
  for (const c of candidates) {
    if (existsSync(c)) return c;
  }
  return null;
}

// Find vite JS entry directly — bypasses .cmd entirely on Windows.
function resolveViteEntry() {
  const direct = path.join(root, 'node_modules', 'vite', 'bin', 'vite.js');
  if (existsSync(direct)) return direct;
  return resolveBin('vite');
}

const children = new Map();

function spawnChild(label, cmd, args) {
  const child = spawn(cmd, args, {
    cwd: root,
    stdio: ['ignore', 'pipe', 'pipe'],
    shell: false,
    windowsVerbatimArguments: false,
  });

  child.stdout.on('data', (chunk) => {
    process.stdout.write(`[${label}] ${chunk}`);
  });
  child.stderr.on('data', (chunk) => {
    process.stderr.write(`[${label}] ${chunk}`);
  });
  child.on('error', (err) => {
    console.error(`[${label}] failed to start: ${err.message}`);
    if (!shuttingDown) process.exitCode = 1;
  });
  child.on('exit', (code, signal) => {
    const reason = signal ? `signal ${signal}` : `exit code ${code}`;
    if (shuttingDown) {
      console.log(`[${label}] stopped (${reason})`);
      return;
    }
    // One process died on its own — stop the sibling so terminal state is unambiguous.
    console.error(`[${label}] exited unexpectedly (${reason}) — stopping the other process.`);
    process.exitCode = code && code !== 0 ? code : 1;
    shutdown();
  });
  return child;
}

function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children.values()) {
    if (!child.killed) child.kill();
  }
}

// API server — run with the same node that runs this launcher (no shell, no cmd.exe)
children.set('dev:api', spawnChild('dev:api', process.execPath, [path.join(root, 'server', 'index.js')]));

// Vite dev server — run its JS entry directly with node (no .cmd, no cmd.exe)
const viteEntry = resolveViteEntry();
if (!viteEntry) {
  console.error('Could not find vite binary. Run `npm install` first.');
  process.exit(1);
}
const viteCmd = viteEntry.endsWith('.js') ? process.execPath : viteEntry;
const viteArgs = viteEntry.endsWith('.js') ? [viteEntry] : [];
children.set('dev:client', spawnChild('dev:client', viteCmd, viteArgs));

function onSignal(signal) {
  console.log(`[dev] Received ${signal} — stopping API and Vite…`);
  shutdown();
}
process.on('SIGINT', onSignal);
process.on('SIGTERM', onSignal);
if (process.platform === 'win32') process.on('SIGBREAK', onSignal);
process.on('exit', () => {
  for (const child of children.values()) {
    if (!child.killed) child.kill();
  }
});

console.log('[dev] API on http://localhost:3002, Vite on http://localhost:5173');
