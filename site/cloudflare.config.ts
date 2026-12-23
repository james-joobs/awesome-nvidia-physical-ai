// The learn.falconoon.com copy. Build with `npm run build:learn`, then run `cf deploy dist-learn`.
export default {
	worker: {
		name: "falconoon-learn",
		compatibilityDate: "2026-12-22",
		workersDev: false,
		previewUrls: false,
		// The DNS record of this name must be proxied. A route can be added before that, without a gap.
		triggers: [{ type: "fetch", pattern: "learn.falconoon.com/*", zone: "falconoon.com" }],
		assets: { htmlHandling: "auto-trailing-slash", notFoundHandling: "404-page" },
	},
};
