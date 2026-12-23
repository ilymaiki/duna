import type { CapacitorConfig } from '@capacitor/cli';

const devServer = process.env['DUNA_DEV_SERVER'];

const config: CapacitorConfig = {
  appId: 'io.github.ilymaiki.duna',
  appName: 'Duna',
  webDir: 'dist/duna/browser',
  ...(devServer && { server: { url: devServer, cleartext: true } }),
};

export default config;
