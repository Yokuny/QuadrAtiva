import { spawn } from 'node:child_process';

/**
 * @typedef {object} Step
 * @property {string} name
 * @property {string[]} command Program and arguments.
 * @property {string} [group] Steps of one group run one after the other. Use it for what shares the database or a port.
 */

/**
 * The gate. Every step starts at once, except the ones that share a group. A new verification is a new entry here.
 * @type {Step[]}
 */
export const steps = [
  { name: 'tipos', command: ['pnpm', 'typecheck'] },
  { name: 'lint e formatação', command: ['pnpm', 'lint'] },
  { name: 'fronteiras', command: ['pnpm', 'boundaries'] },
  { name: 'índice de docs', command: ['pnpm', 'docs:check'] },
  { name: 'build da web', command: ['pnpm', 'build'] },
  { name: 'tipos do banco', command: ['pnpm', 'db:codegen', '--verify'], group: 'banco' },
  { name: 'testes', command: ['pnpm', 'test'], group: 'banco' },
  // Own database, ports and build folder, so it shares nothing with the others.
  { name: 'navegador', command: ['pnpm', 'test:e2e'] },
];

/**
 * @param {Step} step
 * @returns {Promise<{ code: number, output: string }>}
 */
const runStep = ({ command: [program, ...args] }) =>
  new Promise((resolve) => {
    let output = '';
    const child = spawn(program, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    const collect = (chunk) => {
      output += chunk;
    };
    child.stdout.on('data', collect);
    child.stderr.on('data', collect);
    child.on('error', (error) => resolve({ code: 1, output: `${output}${error.message}\n` }));
    // A step killed by a signal has no exit code, and it did not pass.
    child.on('close', (code) => resolve({ code: code ?? 1, output }));
  });

/**
 * Runs the steps and sets the process exit code to the one of the first step that failed. After a failure no other
 * step starts; the ones already running finish, so a test never leaves its database behind.
 * @param {Step[]} list
 */
export const main = async (list) => {
  let exitCode = 0;
  const queues = Map.groupBy(list, (step) => step.group ?? step);

  await Promise.all(
    [...queues.values()].map(async (queue) => {
      for (const step of queue) {
        if (exitCode !== 0) return;
        const startedAt = performance.now();
        const { code, output } = await runStep(step);
        const seconds = ((performance.now() - startedAt) / 1000).toFixed(1);
        if (code === 0) {
          console.log(`✓ ${step.name} (${seconds}s)`);
        } else {
          exitCode ||= code;
          console.error(`✗ ${step.name} (${seconds}s, código ${code})\n${output}`);
        }
      }
    }),
  );

  process.exitCode = exitCode;
};

if (import.meta.main) await main(steps);
