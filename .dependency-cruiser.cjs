/**
 * Architecture gate. Fails on import cycles and on imports that point "up" the layer stack.
 * The layer table below is the single definition; docs/architecture.md explains it.
 *
 * Every package or app keeps its code under src/<layer>/. Features (apps only) repeat the same
 * layers inside src/features/<name>/.
 */

const PKG = "(?:packages|apps)/[^/]+";
const TESTS = "\\.(test|stories)\\.tsx?$";

/** Which layers a layer may import from (always including itself). */
const ALLOWED = {
  constants: ["constants", "types"],
  types: ["types", "constants"],
  schemas: ["schemas", "types", "constants"],
  utils: ["utils", "schemas", "types", "constants"],
  services: ["services", "utils", "schemas", "types", "constants"],
  stores: ["stores", "services", "utils", "schemas", "types", "constants"],
  hooks: ["hooks", "stores", "services", "utils", "schemas", "types", "constants"],
  components: ["components", "hooks", "utils", "schemas", "types", "constants"],
  features: [
    "features",
    "components",
    "hooks",
    "stores",
    "services",
    "utils",
    "schemas",
    "types",
    "constants",
  ],
  node: ["node", "utils", "schemas", "types", "constants"],
  // app composes everything, so it has no restriction
};

const ALL_LAYERS = [...Object.keys(ALLOWED), "app"];

/** Rules for one "base": the package src root, or a feature folder inside it. */
function layerRules(base, label) {
  return Object.entries(ALLOWED).map(([layer, allowed]) => ({
    name: `${label}-layer-${layer}`,
    comment: `${layer}/ may only import from: ${allowed.join(", ")}.`,
    severity: "error",
    from: { path: `^(${base})/${layer}/`, pathNot: TESTS },
    to: { path: `^$1/(${ALL_LAYERS.filter((l) => !allowed.includes(l)).join("|")})/` },
  }));
}

/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: "no-circular",
      comment: "Import cycles, including type-only imports, are not allowed.",
      severity: "error",
      from: {},
      to: { circular: true },
    },
    ...layerRules(`${PKG}/src`, "pkg"),
    ...layerRules(`${PKG}/src/features/[^/]+`, "feature"),
    {
      name: "features-are-isolated",
      comment: "A feature must not import another feature. Lift shared code into a layer folder.",
      severity: "error",
      from: { path: `^(${PKG}/src/features)/([^/]+)/`, pathNot: TESTS },
      to: { path: "^$1/(?!$2/)" },
    },
    {
      name: "pure-layers-stay-framework-free",
      comment: "constants, types, schemas and utils must not depend on React or app frameworks.",
      severity: "error",
      // packages/components keeps Untitled UI's own layout (see its UPSTREAM.md), so it is exempt.
      from: {
        path: `^${PKG}/src/(constants|types|schemas|utils)/`,
        pathNot: [TESTS, "^packages/components/"],
      },
      // Matched on the resolved path, so it applies however the package is declared
      // (dependency, devDependency or peerDependency).
      to: {
        path: "node_modules/(react|react-dom|react-aria-components|react-aria|react-stately|@lingui/react|zustand|@tanstack|firebase)(/|$)",
      },
    },
    {
      name: "node-code-stays-in-node-folder",
      comment: "Only src/node/ may use Node built-ins; browser code must not import src/node/.",
      severity: "error",
      from: { path: `^${PKG}/src/(?!node/)`, pathNot: TESTS },
      to: { dependencyTypes: ["core"] },
    },
    {
      name: "not-to-node-folder",
      comment: "src/node/ is build-time code and must not be imported by browser code.",
      severity: "error",
      from: { path: `^(${PKG})/src/(?!node/)`, pathNot: TESTS },
      to: { path: "^$1/src/node/" },
    },
    {
      name: "not-to-test-files",
      comment: "Production code must not import test or story files.",
      severity: "error",
      from: { pathNot: TESTS },
      to: { path: TESTS },
    },
  ],
  options: {
    doNotFollow: { path: "node_modules" },
    exclude: { path: "(^|/)(dist|storybook-static|\\.turbo)(/|$)" },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: "tsconfig.base.json" },
    enhancedResolveOptions: {
      exportsFields: ["exports"],
      conditionNames: ["import", "require", "node", "default", "types"],
      mainFields: ["module", "main", "types"],
    },
    reporterOptions: { text: { highlightFocused: true } },
  },
};
