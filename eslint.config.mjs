import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const config = [
  ...nextVitals,
  ...nextTs,
  { ignores: ["dist/**", ".next/**", "node_modules/**", "graphify-out/**", "test-results/**", "playwright-report/**", "next-env.d.ts", ".wrangler/**"] },
  {
    rules: {
      // Section anchors are plain <a> on purpose: they work without JavaScript and scroll natively.
      "@next/next/no-html-link-for-pages": "off",
    },
  },
];

export default config;
