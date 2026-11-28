import type { CapacitorConfig } from '@capacitor/cli';

/**
 * Capacitor wraps the built Angular app (dist/ai-constructor-app/browser) in the Android and iOS
 * projects. Run `npm run cap:sync` after every web build that should reach the phone apps.
 */
const config: CapacitorConfig = {
  appId: 'com.itkamianets.agentapp',
  appName: 'Agent App',
  webDir: 'dist/ai-constructor-app/browser',
  android: {
    // The agent usually listens on plain http on the local network; see README, Phones.
    allowMixedContent: true,
  },
};

export default config;
