import jsdoc from "eslint-plugin-jsdoc"

/** Every top-level function explains itself. TypeScript holds the types, so the comments leave them out. */
export const documentation = [
	{
		files: ["scripts/**/*.ts", "src/**/*.{ts,tsx}"],
		ignores: ["**/*.test.{ts,tsx}"],
		plugins: { jsdoc },
		rules: {
			"jsdoc/check-param-names": ["error", { checkDestructured: false }],
			"jsdoc/no-types": "error",
			"jsdoc/require-description": "error",
			"jsdoc/require-jsdoc": ["error", {
				contexts: [
					"Program > FunctionDeclaration",
					"Program > ExportNamedDeclaration > FunctionDeclaration",
					"Program > ExportDefaultDeclaration > FunctionDeclaration",
					"Program > VariableDeclaration > VariableDeclarator > ArrowFunctionExpression",
					"Program > ExportNamedDeclaration > VariableDeclaration > VariableDeclarator > ArrowFunctionExpression"
				],
				require: { FunctionDeclaration: false }
			}],
			"jsdoc/require-param": ["error", { checkDestructured: false }],
			"jsdoc/require-param-description": "error",
			"jsdoc/require-returns": "error",
			"jsdoc/require-returns-description": "error"
		}
	},
	{
		files: ["**/*.{ts,tsx}"],
		plugins: { jsdoc },
		rules: { "jsdoc/tag-lines": ["error", "never", { startLines: 1 }] }
	}
]
