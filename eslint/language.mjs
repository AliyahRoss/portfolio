const restrictedSyntax = [
	["ForInStatement, ForOfStatement", "Use a regular for loop: for (let i = 0, len = list.length; i < len; i++)."],
	[
		"ForStatement > BinaryExpression.test > MemberExpression[property.name='length']",
		"Save the length first: for (let i = 0, len = list.length; i < len; i++)."
	],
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
		"Use a for loop. Only map, filter, find and sort may take a callback."
	],
	["NewExpression[callee.name=/Error$/] > Literal.arguments:first-child:not([value=/\\.$/])", "End error messages with a period."],
	[
		":function FunctionDeclaration > Identifier.id:not([name=/^_/]), "
		+ ":function VariableDeclarator[init.type=/^(ArrowFunctionExpression|FunctionExpression)$/] > Identifier.id:not([name=/^_/])",
		"Start the names of nested functions with an underscore."
	],
	[":function :function :function :function", "Do not nest functions more than two levels deep."],
	[
		":matches(ForStatement, WhileStatement) :matches(ForStatement, WhileStatement)",
		"Do not put a loop inside a loop. Move the inner one to a helper."
	],
	[
		"TSTypeAliasDeclaration > TSUnionType > TSLiteralType > Literal[raw=/^\"/], "
		+ "TSPropertySignature:not([key.name='as']) > TSTypeAnnotation > TSUnionType > TSLiteralType > Literal[raw=/^\"/]",
		"Use an enum instead of a list of words."
	],
	["TSEnumDeclaration > Identifier.id:not([name=/^[A-Z][a-zA-Z]*$/])", "Enum names are PascalCase."],
	["TSEnumMember > Identifier.id:not([name=/^[a-z][a-zA-Z0-9]*$/])", "Enum values are camelCase."],
	["TSEnumMember:not([initializer])", "Give every enum value its own text or number."]
]

// Which language features are allowed.
export const language = {
	rules: {
		"curly": ["error", "multi"],
		"no-nested-ternary": "error",
		"no-restricted-syntax": ["error", ...restrictedSyntax.map(([selector, message]) => ({ message, selector }))],
		"no-var": "error",
		"prefer-const": "error"
	}
}
