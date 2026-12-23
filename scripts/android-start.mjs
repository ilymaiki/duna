import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, openSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { parseArgs } from 'node:util';
import {
  APP_ID,
  PORT,
  ROOT,
  findAdb,
  findSdk,
  listDevices,
  run,
  sdkEnvironment,
  serverStatus,
  stopProcess,
} from './android.mjs';

const APK = join(ROOT, 'android/app/build/outputs/apk/debug/app-debug.apk');
const WEB_DIR = join(ROOT, 'dist/duna/browser');
const LOG_DIR = join(ROOT, 'temp/android');
const LOG = join(LOG_DIR, 'server.log');
const SERVER_WAIT_MS = 180000;
const SERVER_POLL_MS = 500;

const SDK_HELP = [
  'Instala Android Studio y, desde su SDK Manager, el Android SDK.',
  'Rutas donde se busca: ANDROID_HOME, ~/Android/Sdk (Linux) y %LOCALAPPDATA%\\Android\\Sdk (Windows).',
].join('\n');

function fail(message) {
  console.error(`\nError: ${message}`);
  process.exit(1);
}

function chooseDevice(adb, target) {
  const devices = listDevices(adb);
  const ready = devices.filter(({ state }) => state === 'device');
  if (target !== undefined) {
    return (
      ready.find(({ id }) => id === target)?.id ??
      fail(`No hay ningún móvil listo con el id ${target}.`)
    );
  }
  if (ready.length === 1) {
    return ready[0].id;
  }
  if (ready.length > 1) {
    const ids = ready.map(({ id }) => `  npm run android -- --target ${id}`).join('\n');
    return fail(`Hay varios móviles conectados. Elige uno:\n${ids}`);
  }
  if (devices.length > 0) {
    return fail(
      'El móvil está conectado, pero no ha dado permiso. Desbloquéalo y acepta la depuración USB.',
    );
  }
  return fail(
    'No hay ningún móvil. Conéctalo por USB y activa la depuración USB en sus opciones de desarrollador.',
  );
}

async function startServer() {
  const status = await serverStatus();
  if (status === 'duna') {
    console.log(`Servidor: ya estaba en marcha en el puerto ${PORT}.`);
    return;
  }
  if (status === 'other') {
    fail(
      `El puerto ${PORT} lo usa otro programa, o el servidor no responde. Ciérralo y vuelve a probar.`,
    );
  }

  console.log('Servidor: arrancando...');
  mkdirSync(LOG_DIR, { recursive: true });
  const log = openSync(LOG, 'w');
  const ng = join(ROOT, 'node_modules/@angular/cli/bin/ng.js');
  const server = spawn(
    process.execPath,
    [ng, 'serve', '--host', '127.0.0.1', '--port', String(PORT)],
    { cwd: ROOT, detached: true, stdio: ['ignore', log, log], windowsHide: true },
  );
  server.unref();

  const deadline = Date.now() + SERVER_WAIT_MS;
  while (Date.now() < deadline && server.exitCode === null && server.signalCode === null) {
    if ((await serverStatus()) === 'duna') {
      console.log('Servidor: listo.');
      return;
    }
    await wait(SERVER_POLL_MS);
  }
  if (server.exitCode === null && server.signalCode === null) {
    stopProcess(String(server.pid));
  }
  fail(`El servidor no ha arrancado. Mira el motivo en ${LOG}`);
}

function build(sdk) {
  console.log('App: compilando... (la primera vez tarda varios minutos)');
  if (!existsSync(join(WEB_DIR, 'index.html'))) {
    mkdirSync(WEB_DIR, { recursive: true });
    writeFileSync(join(WEB_DIR, 'index.html'), '<!doctype html><title>Duna</title>\n');
  }
  const env = { ...sdkEnvironment(sdk), DUNA_DEV_SERVER: `http://localhost:${PORT}` };
  const capacitor = join(ROOT, 'node_modules/@capacitor/cli/bin/capacitor');
  const sync = spawnSync(process.execPath, [capacitor, 'sync', 'android'], {
    cwd: ROOT,
    env,
    stdio: 'inherit',
  });
  if (sync.status !== 0) {
    fail('No se ha podido preparar la app. El motivo está justo encima.');
  }
  const gradle = process.platform === 'win32' ? '.\\gradlew.bat' : './gradlew';
  const assemble = spawnSync(`${gradle} assembleDebug`, {
    cwd: join(ROOT, 'android'),
    env,
    shell: true,
    stdio: 'inherit',
  });
  if (assemble.status !== 0) {
    fail('No se ha podido compilar la app. El motivo está justo encima.');
  }
}

function installAndOpen(adb, device) {
  console.log('App: instalando...');
  const steps = [
    ['reverse', `tcp:${PORT}`, `tcp:${PORT}`],
    ['install', '-r', APK],
    ['shell', 'am', 'force-stop', APP_ID],
    ['shell', 'am', 'start', '-W', '-n', `${APP_ID}/.MainActivity`],
  ];
  for (const step of steps) {
    const { ok, output } = run(adb, ['-s', device, ...step]);
    if (!ok || /^Error/m.test(output)) {
      fail(`Ha fallado «adb ${step.join(' ')}»:\n${output}`);
    }
  }
}

function readTarget() {
  try {
    return parseArgs({ options: { target: { type: 'string' } } }).values.target;
  } catch (error) {
    return fail(`${error.message}\nUso: npm run android -- --target <id>`);
  }
}

const target = readTarget();
if (!existsSync(join(ROOT, 'node_modules'))) {
  fail('Faltan las dependencias. Ejecuta antes: npm install');
}
const adb = findAdb() ?? fail(`No se encuentra adb.\n${SDK_HELP}`);
const sdk = findSdk();
if (sdk === null && !existsSync(APK)) {
  fail(`No está el Android SDK y no hay ninguna app compilada.\n${SDK_HELP}`);
}
const device = chooseDevice(adb, target);
console.log(`Móvil: ${device}`);
await startServer();
if (sdk === null) {
  console.log('App: no está el Android SDK, así que se usa la última que se compiló.');
} else {
  build(sdk);
}
installAndOpen(adb, device);
console.log('\nListo: DUNA está abierta en el móvil y se actualiza al guardar cambios.');
console.log('No desconectes el cable. Para cerrarlo todo: npm run android:stop');
