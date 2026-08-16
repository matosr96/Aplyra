const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, '../..');

const config = getDefaultConfig(projectRoot);

// Soporte pnpm: Metro debe poder seguir los enlaces simbólicos del .pnpm store
// y resolver módulos tanto en apps/mobile/node_modules como en el root.
config.watchFolders = [workspaceRoot];
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(workspaceRoot, 'node_modules'),
];
// Hierarchical lookup activo: necesario para alcanzar deps hoisteadas en root
// (@babel/runtime, react-native, etc.) que pnpm coloca fuera del .pnpm store.
config.resolver.disableHierarchicalLookup = false;
config.resolver.unstable_enableSymlinks = true;
config.resolver.unstable_enablePackageExports = true;

// CRÍTICO en monorepo: forzar una única copia de react / react-dom para evitar el
// error "Invalid hook call: more than one copy of React". El frontend Next.js
// usa 18.3.x y el mobile usa 18.2.0 (compatible con Expo SDK 51).
config.resolver.extraNodeModules = {
  react: path.resolve(projectRoot, 'node_modules/react'),
  'react-dom': path.resolve(projectRoot, 'node_modules/react-dom'),
  'react-native': path.resolve(projectRoot, 'node_modules/react-native'),
};

module.exports = config;
