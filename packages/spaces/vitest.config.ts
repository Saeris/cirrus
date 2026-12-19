import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { defineConfig } from "vitest/config";
import { cloudflareTest } from "@cloudflare/vitest-plugin";

// @atproto/jwk-jose (used by the tests) depends on jose@5, whose Node build
// cannot sign or verify under workerd's nodejs_compat in the vitest pool;
// production builds pick jose's `workerd` condition (the WebCrypto build).
// Redirect only that importer to the browser build. This package's own
// attestation code uses jose@6, which ships only the WebCrypto build.
const jwkJoseRequire = createRequire(
	createRequire(import.meta.url).resolve("@atproto/jwk-jose"),
);
const jose5Browser = join(
	dirname(jwkJoseRequire.resolve("jose/package.json")),
	"dist/browser/index.js",
);

export default defineConfig({
	plugins: [
		{
			name: "jose5-workerd-build",
			enforce: "pre",
			resolveId(source, importer) {
				if (
					source === "jose" &&
					importer &&
					/@atproto[+/]jwk-jose/.test(importer)
				) {
					return jose5Browser;
				}
				return null;
			},
		},
		cloudflareTest({
			wrangler: { configPath: "./test/fixtures/spaces-worker/wrangler.jsonc" },
		}),
	],
	resolve: {
		conditions: ["worker", "browser", "node", "require"],
		alias: {
			pino: "pino/browser.js",
		},
	},
	test: {
		globals: true,
		maxWorkers: 1,
		isolate: false,
		exclude: ["node_modules/**"],
	},
});
