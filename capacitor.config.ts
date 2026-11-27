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
  plugins: {
    LocalNotifications: {
      iconColor: '#38bdf8',
      sound: 'system_alarm.mp3',
    },
  },
};

export default config;
