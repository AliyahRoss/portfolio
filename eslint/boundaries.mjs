// Which folders each folder may not import from. Anything left out is allowed.
const forbidden = {
	"components/core": ["app", "components/custom", "content", "features", "server"],
	"components/custom": ["app", "content", "features", "server"],
	"content": ["app", "components", "features", "server"],
	"features": ["app", "features", "server"],
	"server": ["app", "components", "features"],
	"shared": ["app", "components", "content", "features", "server"]
}

const sideways = { group: ["../*"], message: "Use the @/ path when importing from another folder." }

/** Keeps each folder to its own job. */
export const boundaries = [
	{
		files: ["src/**/*.{ts,tsx}"],
		rules: { "no-restricted-imports": ["error", { patterns: [sideways] }] }
	},
	...Object.entries(forbidden).map(([folder, targets]) => ({
		files: [`src/${folder}/**/*.{ts,tsx}`],
		rules: {
			"no-restricted-imports": ["error", {
				patterns: [sideways, {
					group: targets.map((target) => `@/${target}/**`),
					message: `src/${folder} may not import from here.`
				}]
			}]
		}
	}))
]
