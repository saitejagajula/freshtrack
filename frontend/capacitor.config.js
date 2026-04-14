/** @type {import('@capacitor/cli').CapacitorConfig} */
const config = {
  appId: 'com.freshtrack.app',
  appName: 'FreshTrack',
  webDir: 'dist',
  plugins: {
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert'],
    },
    LocalNotifications: {
      smallIcon: 'ic_stat_icon_config_sample',
      iconColor: '#c8f53c',
    },
  },
};

module.exports = config;
