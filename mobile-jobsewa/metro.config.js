const fs = require("node:fs");
const path = require("node:path");
const { getDefaultConfig } = require("expo/metro-config");

const projectRoot = __dirname;
const repoRoot = path.resolve(projectRoot, "..");

const config = getDefaultConfig(projectRoot);
config.watchFolders = [repoRoot];
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, "node_modules"),
  path.resolve(repoRoot, "node_modules"),
];
config.resolver.unstable_enablePackageExports = true;

// Resolve shared TypeScript modules directly from ../shared/* (no workspace package.json files needed)
const SHARED_MODULE_MAP = {
  "@onlinehome/schemas": path.resolve(repoRoot, "shared/schemas/src/index.ts"),
  "@onlinehome/i18n": path.resolve(repoRoot, "shared/i18n/src/index.ts"),
  "@onlinehome/api-client": path.resolve(repoRoot, "shared/api-client/src/index.ts"),
  "@onlinehome/mobile-ui": path.resolve(repoRoot, "shared/mobile-ui/src/index.ts"),
  "@onlinehome/mobile-features": path.resolve(repoRoot, "shared/mobile-features/src/index.ts"),
};

const defaultResolveRequest = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (SHARED_MODULE_MAP[moduleName]) {
    return { type: "sourceFile", filePath: SHARED_MODULE_MAP[moduleName] };
  }
  if (moduleName.startsWith("@shared/")) {
    const target = path.resolve(repoRoot, "shared", moduleName.slice("@shared/".length));
    return context.resolveRequest(context, target, platform);
  }
  if (defaultResolveRequest) {
    return defaultResolveRequest(context, moduleName, platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};

// Pin emptyModulePath to the hoisted metro-runtime module
const candidateEmptyModules = [
  path.resolve(repoRoot, "node_modules/metro-runtime/src/modules/empty-module.js"),
  path.resolve(
    repoRoot,
    "node_modules/@expo/metro/node_modules/metro-runtime/src/modules/empty-module.js",
  ),
  path.resolve(
    repoRoot,
    "node_modules/@expo/metro/metro-runtime/src/modules/empty-module.js",
  ),
];
const resolvedEmptyModule = candidateEmptyModules.find((p) => fs.existsSync(p));
if (resolvedEmptyModule) {
  config.resolver.emptyModulePath = resolvedEmptyModule;
}

// Keep Metro fast and immune to Next.js / OpenNext / Wrangler build outputs in web/
const existingBlockList = Array.isArray(config.resolver.blockList)
  ? config.resolver.blockList
  : config.resolver.blockList
    ? [config.resolver.blockList]
    : [];

config.resolver.blockList = [
  ...existingBlockList,
  /[\\/]web[\\/]\.next([\\/].*)?$/,
  /[\\/]web[\\/]\.open-next([\\/].*)?$/,
  /[\\/]web[\\/]\.wrangler([\\/].*)?$/,
];

module.exports = config;
