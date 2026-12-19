import { spawn } from 'node:child_process';

// Each one leads its own process group, so stopping the group also reaches what pnpm, Vite and `node --watch` start.
const children = ['dev:api', 'dev:web'].map((script) =>
  spawn('pnpm', ['run', script], { detached: true, stdio: ['ignore', 'inherit', 'inherit'] }),
);

let stopping = false;
const stop = () => {
  if (stopping) return;
  stopping = true;
  for (const child of children) {
    try {
      process.kill(-child.pid, 'SIGTERM');
    } catch {
      // This one has already ended.
    }
  }
};

for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, stop);

for (const child of children) {
  // One without the other is of no use: when one ends by itself, the other stops and the command fails.
  child.on('exit', (code) => {
    if (!stopping) process.exitCode = code || 1;
    stop();
  });
}
