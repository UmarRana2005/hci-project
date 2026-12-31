// The ports and files that the tests use.
import path from 'node:path';

export const WORKERS = 4;
export const API_PORT = 8101;
export const SITE_PORT = 5181;

export const BACKEND = path.resolve(import.meta.dirname, '../../backend');
export const PYTHON =
  process.platform === 'win32'
    ? path.join(BACKEND, '.venv', 'Scripts', 'python.exe')
    : path.join(BACKEND, '.venv', 'bin', 'python');

export function databaseFile(worker) {
  return path.join(BACKEND, `browser-test-${worker}.db`);
}
