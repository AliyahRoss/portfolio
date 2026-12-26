import jsdoc from "eslint-plugin-jsdoc"

// Functions and methods that take or return something.
const documented = ["FunctionDeclaration", "ArrowFunctionExpression"].map((kind) => [
	`${kind}[params.length>0]`,
	`${kind}:has(> BlockStatement:has(> ReturnStatement[argument]))`
]).flat()

// Where a function counts as top-level.
const places = [
	"Program > ",
	"Program > ExportNamedDeclaration > ",
	"Program > ExportDefaultDeclaration > ",
	"Program > VariableDeclaration > VariableDeclarator > ",
	"Program > ExportNamedDeclaration > VariableDeclaration > VariableDeclarator > "
]

// A function's name says what it does, and its comment says what goes in and what comes out. TypeScript holds the
// types, so the comments leave them out.
export const documentation = [
	{
		files: ["scripts/**/*.ts", "src/**/*.{ts,tsx}"],
		ignores: ["**/*.test.{ts,tsx}"],
		plugins: { jsdoc },
		rules: {
			"jsdoc/check-param-names": ["error", { checkDestructured: false }],
			"jsdoc/no-types": "error",
			"jsdoc/require-jsdoc": ["error", {
				contexts: [
					"MethodDefinition[kind!='constructor'][value.params.length>0]",
					"MethodDefinition[kind!='constructor']:has(> FunctionExpression:has(> BlockStatement:has(> ReturnStatement[argument])))",
					...places.map((place) => documented.map((kind) => `${place}${kind}`)).flat()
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
