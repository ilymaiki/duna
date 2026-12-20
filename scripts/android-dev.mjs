import { spawn, spawnSync } from 'node:child_process';
import net from 'node:net';

const PORT = 4200;
const WAIT_MS = 180000;
const POLL_MS = 500;
const extraArgs = process.argv.slice(2).join(' ');
const ROW = /^(.+?)\s{2,}API \S+\s+(\S+)\s*$/;

function physicalDevice() {
  const list = spawnSync('npx cap run android --list', { shell: true, encoding: 'utf8' });
  const rows = (list.stdout ?? '').split(/\r?\n/).slice(2);
  for (const row of rows) {
    const match = ROW.exec(row);
    if (match && !/emulator/i.test(match[1])) {
      return match[2];
    }
  }
  return null;
}

function isOpen() {
  return new Promise((resolve) => {
    const socket = net.connect({ port: PORT, host: 'localhost' });
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('error', () => resolve(false));
  });
}

async function waitForServer(server) {
  const deadline = Date.now() + WAIT_MS;
  while (Date.now() < deadline) {
    if (server.exitCode !== null) {
      return false;
    }
    if (await isOpen()) {
      return true;
    }
    await new Promise((resolve) => setTimeout(resolve, POLL_MS));
  }
  return false;
}

function stop(child) {
  if (child === null || child.exitCode !== null) {
    return;
  }
  if (process.platform === 'win32') {
    spawnSync('taskkill', ['/pid', String(child.pid), '/t', '/f']);
  } else {
    child.kill('SIGTERM');
  }
}

let server = null;

function exit(code) {
  stop(server);
  process.exit(code);
}

process.on('SIGINT', () => exit(0));
process.on('SIGTERM', () => exit(0));

if (await isOpen()) {
  console.log(`Ya hay un servidor en el puerto ${PORT}: se reutiliza.`);
} else {
  console.log('Arrancando el servidor de Angular...');
  server = spawn(`npx ng serve --host 0.0.0.0 --port ${PORT}`, { shell: true, stdio: 'inherit' });
  if (!(await waitForServer(server))) {
    console.error('El servidor de Angular no ha arrancado.');
    exit(1);
  }
}

console.log('Instalando la app en el móvil...');
const device = extraArgs.includes('--target') ? null : physicalDevice();
const target = device === null ? '' : `--target ${device}`;
const run = spawn(
  `npx cap run android ${target} --forwardPorts ${PORT}:${PORT} --url http://localhost:${PORT} ${extraArgs}`,
  { shell: true, stdio: 'inherit' },
);

run.on('exit', (code) => {
  if (code !== 0) {
    console.error('No se ha podido lanzar la app en el móvil.');
    exit(code ?? 1);
  }
  if (server === null) {
    process.exit(0);
  }
  console.log('Listo. Cada cambio que guardes se verá en el móvil. Ctrl+C para parar el servidor.');
});
