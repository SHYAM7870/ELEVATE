import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.monarch.system',
  appName: 'THE SYSTEM',
  webDir: 'dist',
  server: {
    url: 'https://shyam7870.github.io/ELEVATE/',
    androidScheme: 'https',
    cleartext: false,
  },
  android: {
    backgroundColor: '#050811',
  },
};

export default config;
