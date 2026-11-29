module.exports = ({ config }) => {
  if (process.env.ZD_ANDROID_E2E !== '1') {
    return config;
  }

  return {
    ...config,
    name: 'ZeroDeck UI E2E',
    slug: 'zerodeck-ui-e2e',
    entryPoint: './e2e/index.tsx',
    android: {
      ...config.android,
      package: 'com.zerodeck.app.e2e',
    },
  };
};
