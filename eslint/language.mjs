const restrictedSyntax = [
	["ForInStatement", "Use for...of instead of for...in."],
	["ChainExpression", "Check the value first instead of using ?."],
	["LogicalExpression[operator='??'], AssignmentExpression[operator='??=']", "Check the value first instead of using ??."],
	[":function > AssignmentPattern", "Do not use default parameters."],
	[
		"IfStatement > .consequent IfStatement, IfStatement > BlockStatement.alternate IfStatement",
		"Do not nest if statements. Return early instead."
	],
	[
		":not(VariableDeclarator, AssignmentExpression, ConditionalExpression) > ConditionalExpression",
		"Only use a ternary to assign a value."
	],
	[
		"CallExpression[callee.property.name=/^(every|findIndex|findLast|findLastIndex|flatMap|forEach|reduce|reduceRight|some)$/]",
		"Use for...of. Only map, filter, find and sort may take a callback."
	],
	["NewExpression[callee.name=/Error$/] > Literal.arguments:first-child:not([value=/\\.$/])", "End error messages with a period."],
	[
		":function FunctionDeclaration > Identifier.id:not([name=/^_/]), "
		+ ":function VariableDeclarator[init.type=/^(ArrowFunctionExpression|FunctionExpression)$/] > Identifier.id:not([name=/^_/])",
		"Start the names of nested functions with an underscore."
	],
	[":function :function :function :function", "Do not nest functions more than two levels deep."]
]

/** Which language features are allowed. */
export const language = {
	rules: {
		"curly": ["error", "multi"],
		"no-nested-ternary": "error",
		"no-restricted-syntax": ["error", ...restrictedSyntax.map(([selector, message]) => ({ message, selector }))],
		"no-var": "error",
		"prefer-const": "error"
	}
}
