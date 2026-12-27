import path from "node:path";
import { createRequire } from "node:module";
import { createBaseEslintConfig } from "../../eslint.config.mjs";

const webRequire = createRequire(import.meta.url);
const nextConfigDir = path.dirname(webRequire.resolve("eslint-config-next/package.json"));
const nextRequire = createRequire(path.join(nextConfigDir, "package.json"));

const nextPlugin = nextRequire("@next/eslint-plugin-next");
const reactHooksPlugin = nextRequire("eslint-plugin-react-hooks");

const config = [
  {
    ignores: ["next-env.d.ts"],
  },
  ...createBaseEslintConfig(),
  nextPlugin.flatConfig.coreWebVitals,
  {
    files: ["**/*.{ts,tsx}"],
    plugins: {
      "react-hooks": reactHooksPlugin,
    },
    rules: {
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",
    },
  },
];

export default config;
