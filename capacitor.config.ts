import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.javier.echoinmo',
  appName: 'Echo Inmo',
  webDir: 'out',
  plugins: {
    CapacitorHttp: {
      enabled: true,
    }
  }
};

export default config;
