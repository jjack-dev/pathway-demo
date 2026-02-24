import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.rgvpathways.app',
  appName: 'RGV Pathways',
  webDir: 'out',
  server: {
    androidScheme: 'https',
    iosScheme: 'capacitor',
    allowNavigation: ['192.168.1.72:3001', '*.192.168.1.72'],
  },
};

export default config;
