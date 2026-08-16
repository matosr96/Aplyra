module.exports = {
  extends: ['expo'],
  rules: {
    'react/no-unescaped-entities': 'off',
    // `ban-types` fue removido en @typescript-eslint v8; eslint-config-expo aún lo referencia.
    '@typescript-eslint/ban-types': 'off',
  },
};
