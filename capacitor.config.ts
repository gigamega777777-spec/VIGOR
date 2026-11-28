import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.vigor.learn',
  appName: 'VIGOR',
  webDir: 'dist',
  backgroundColor: '#08080a',
  android: {
    backgroundColor: '#08080a',
    allowMixedContent: false,
  },
};

export default config;