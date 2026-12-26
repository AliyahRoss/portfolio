import { defineConfig, globalIgnores } from "eslint/config"
import nextTypeScript from "eslint-config-next/typescript"
import nextVitals from "eslint-config-next/core-web-vitals"
import { boundaries } from "./eslint/boundaries.mjs"
import { documentation } from "./eslint/documentation.mjs"
import { formatting } from "./eslint/formatting.mjs"
import { language } from "./eslint/language.mjs"
import { structure } from "./eslint/structure.mjs"

export default defineConfig([
	...nextVitals,
	...nextTypeScript,
	formatting,
	language,
	...structure,
	...documentation,
	...boundaries,
	globalIgnores([".next/**", "coverage/**", "next-env.d.ts"])
])
