import stylistic from "@stylistic/eslint-plugin"

/** How code looks: tabs, double quotes, no semicolons. */
export const formatting = {
	plugins: { "@stylistic": stylistic },
	rules: {
		"@stylistic/comma-dangle": ["error", "never"],
		"@stylistic/eol-last": "error",
		"@stylistic/indent": ["error", "tab", { SwitchCase: 1 }],
		"@stylistic/jsx-quotes": ["error", "prefer-double"],
		"@stylistic/linebreak-style": ["error", "unix"],
		"@stylistic/list-style": "error",
		"@stylistic/max-len": ["error", { code: 120, ignoreStrings: true, ignoreTemplateLiterals: true, ignoreUrls: true, tabWidth: 4 }],
		"@stylistic/member-delimiter-style": ["error", {
			multiline: { delimiter: "none" },
			singleline: { delimiter: "comma", requireLast: false }
		}],
		"@stylistic/no-trailing-spaces": "error",
		"@stylistic/quotes": ["error", "double", { allowTemplateLiterals: "always", avoidEscape: true }],
		"@stylistic/semi": ["error", "never"]
	}
}
