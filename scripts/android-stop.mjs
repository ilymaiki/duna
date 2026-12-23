import { setTimeout as wait } from 'node:timers/promises';
import {
  APP_ID,
  PORT,
  findAdb,
  listDevices,
  run,
  serverPids,
  serverStatus,
  stopProcess,
} from './android.mjs';

const STOP_WAIT_MS = 10000;
const STOP_POLL_MS = 200;

async function stopServer() {
  const status = await serverStatus();
  if (status === 'closed') {
    console.log('Servidor: no estaba en marcha.');
    return true;
  }
  const pids = serverPids();
  if (status === 'other') {
    console.error(
      `Servidor: en el puerto ${PORT} hay algo que no responde como DUNA (proceso ${pids.join(', ') || 'desconocido'}). No se cierra.`,
    );
    return false;
  }
  pids.forEach(stopProcess);
  const deadline = Date.now() + STOP_WAIT_MS;
  while (Date.now() < deadline) {
    if ((await serverStatus()) === 'closed') {
      console.log('Servidor: cerrado.');
      return true;
    }
    await wait(STOP_POLL_MS);
  }
  console.error(`Servidor: no se ha podido cerrar (proceso ${pids.join(', ') || 'desconocido'}).`);
  return false;
}

function closeApp() {
  const adb = findAdb();
  const devices = adb === null ? [] : listDevices(adb).filter(({ state }) => state === 'device');
  for (const { id } of devices) {
    if (run(adb, ['-s', id, 'reverse', '--list']).output.includes(`tcp:${PORT}`)) {
      run(adb, ['-s', id, 'shell', 'am', 'force-stop', APP_ID]);
      run(adb, ['-s', id, 'reverse', '--remove', `tcp:${PORT}`]);
      console.log(`Móvil: app cerrada en ${id}.`);
    }
  }
}

closeApp();
process.exitCode = (await stopServer()) ? 0 : 1;
