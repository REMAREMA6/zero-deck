import type { NextConfig } from 'next';
import path from 'node:path';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  transpilePackages: [
    'react-native-web',
    'react-native-safe-area-context',
    '@expo/vector-icons',
    'expo-clipboard',
    'react-native-svg',
    'lucide-react-native',
    '@zerodeck/ui-screens',
  ],
  turbopack: {
    resolveAlias: {
      'react-native': './src/rn-web/react-native-shim.ts',
      'expo-font': './src/rn-web/expo-font-stub.ts',
    },
    rules: {
      '*.ttf': {
        loaders: ['./turbopack-loaders/ttf-url-loader.js'],
        as: '*.js',
      },
    },
    resolveExtensions: [
      '.web.tsx',
      '.web.ts',
      '.web.jsx',
      '.web.js',
      '.tsx',
      '.ts',
      '.jsx',
      '.js',
      '.mjs',
      '.json',
    ],
  },
  webpack: (config) => {
    config.resolve.alias = {
      ...(config.resolve.alias ?? {}),
      'react-native$': path.resolve(__dirname, 'src/rn-web/react-native-shim.ts'),
      'expo-font$': path.resolve(__dirname, 'src/rn-web/expo-font-stub.ts'),
    };
    config.resolve.extensions = [
      '.web.tsx',
      '.web.ts',
      '.web.jsx',
      '.web.js',
      ...(config.resolve.extensions ?? []),
    ];
    return config;
  },
};

export default nextConfig;
