import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { delimiter, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = fileURLToPath(new URL('..', import.meta.url));
export const PORT = 4620;
export const URL_LOCAL = `http://127.0.0.1:${PORT}`;
export const APP_ID = 'io.github.ilymaiki.duna';

const IS_WINDOWS = process.platform === 'win32';
const ADB_FILE = IS_WINDOWS ? 'adb.exe' : 'adb';
const REQUEST_TIMEOUT_MS = 10000;

export function run(command, args, options = {}) {
  const result = spawnSync(command, args, { encoding: 'utf8', windowsHide: true, ...options });
  const output = `${result.stdout ?? ''}${result.stderr ?? ''}`.trim();
  return { ok: result.status === 0, missing: result.error?.code === 'ENOENT', output };
}

export function findSdk() {
  const home = homedir();
  const folders = [
    process.env.ANDROID_HOME,
    process.env.ANDROID_SDK_ROOT,
    process.env.LOCALAPPDATA && join(process.env.LOCALAPPDATA, 'Android', 'Sdk'),
    join(home, 'Android', 'Sdk'),
    join(home, 'Library', 'Android', 'sdk'),
    '/opt/android-sdk',
  ];
  return (
    folders.find((folder) => folder && existsSync(join(folder, 'platform-tools', ADB_FILE))) ?? null
  );
}

export function sdkEnvironment(sdk) {
  const pathKey = Object.keys(process.env).find((key) => key.toUpperCase() === 'PATH') ?? 'PATH';
  return {
    ...process.env,
    ANDROID_HOME: sdk,
    ANDROID_SDK_ROOT: sdk,
    [pathKey]: `${join(sdk, 'platform-tools')}${delimiter}${process.env[pathKey] ?? ''}`,
  };
}

export function findAdb() {
  const sdk = findSdk();
  const adb = sdk === null ? ADB_FILE : join(sdk, 'platform-tools', ADB_FILE);
  return run(adb, ['version']).ok ? adb : null;
}

export function parseDevices(output) {
  return output
    .split(/\r?\n/)
    .map((line) => /^(\S+)\s+(device|unauthorized|offline|no permissions)\b/.exec(line))
    .filter((match) => match !== null)
    .map(([, id, state]) => ({ id, state }));
}

export function listDevices(adb) {
  return parseDevices(run(adb, ['devices']).output);
}

export async function serverStatus() {
  try {
    const response = await fetch(URL_LOCAL, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
    return (await response.text()).includes('<dn-root') ? 'duna' : 'other';
  } catch (error) {
    return error.cause?.code === 'ECONNREFUSED' ? 'closed' : 'other';
  }
}

export function parseNetstat(output, port) {
  const pids = output
    .split(/\r?\n/)
    .map((line) => line.trim().split(/\s+/))
    .filter(
      ([protocol, local, remote]) =>
        protocol === 'TCP' && local?.endsWith(`:${port}`) && remote?.endsWith(':0'),
    )
    .map((columns) => columns.at(-1));
  return [...new Set(pids)];
}

export function serverPids() {
  if (IS_WINDOWS) {
    return parseNetstat(run('netstat', ['-ano', '-p', 'tcp']).output, PORT);
  }
  const lsof = run('lsof', ['-t', `-iTCP:${PORT}`, '-sTCP:LISTEN']);
  if (!lsof.missing) {
    return lsof.output.split(/\s+/).filter((pid) => /^\d+$/.test(pid));
  }
  const sockets = run('ss', ['-ltnpH', `sport = :${PORT}`]).output;
  return [...new Set([...sockets.matchAll(/pid=(\d+)/g)].map(([, pid]) => pid))];
}

export function stopProcess(pid) {
  return IS_WINDOWS ? run('taskkill', ['/pid', pid, '/t', '/f']).ok : run('kill', [pid]).ok;
}
