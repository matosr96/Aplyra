module.exports = {
  root: true,
  extends: ['@aplyra/eslint-config/backend.js'],
  parserOptions: {
    project: './tsconfig.json',
    tsconfigRootDir: __dirname,
  },
};
