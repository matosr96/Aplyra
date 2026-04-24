/** @type {import("eslint").Linter.Config} */
module.exports = {
  extends: ['./base.js'],
  env: {
    node: true,
  },
  overrides: [
    {
      files: ['src/domain/**/*.ts'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                group: [
                  '@infrastructure/*',
                  '@application/*',
                  '@interfaces/*',
                  'fastify',
                  'mongodb',
                  'mongoose',
                  'openai',
                  '@google/generative-ai',
                  'pdf-parse',
                  'mammoth',
                  'puppeteer',
                  'bcrypt',
                  'jsonwebtoken',
                  'fs',
                  'fs/*',
                  'path',
                  'http',
                ],
                message:
                  'El dominio NO puede importar infraestructura, frameworks ni APIs de Node. Ver §4.1 (Ley 1) de APLYRA_SPEC.md.',
              },
            ],
          },
        ],
      },
    },
    {
      files: ['src/application/**/*.ts'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                group: ['@infrastructure/*', '@interfaces/*'],
                message:
                  'Application NO puede importar infraestructura ni interfaces. Define puertos en application/ports/. Ver §4.1 (Ley 3-4).',
              },
            ],
          },
        ],
      },
    },
  ],
};
