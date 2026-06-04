const path = require('path');

const envPath = path.resolve(__dirname, '../.env');
require('dotenv').config({ path: envPath });

module.exports = ({ config }) => ({
  ...config,
  name: 'IGO Manager',
  slug: 'igo-manager-mobile',
  version: '1.0.0',
  scheme: 'igo-manager',
  platforms: ['ios', 'android', 'web'],
  web: {
    build: {
      babel: {
        include: ['expo-modules-core']
      }
    },
    bundler: 'webpack'
  },
  extra: {
    supabaseUrl: process.env.SUPABASE_URL || 'https://your-project-ref.supabase.co',
    supabaseAnonKey: process.env.SUPABASE_ANON_KEY || 'your-anon-public-key',
    expoUrl: process.env.EXPO_URL || 'http://localhost:19006'
  }
});
