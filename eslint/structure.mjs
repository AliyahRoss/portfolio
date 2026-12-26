// Finds the closest function around a piece of code.
const findFunctionName = (node) => {
	let current = node.parent
	while (current && current.type !== "FunctionDeclaration") current = current.parent
	const name = current && current.id ? current.id.name : ""
	return name
}

// A class of this site is only created by its own factory, such as newCat for Cat.
const factories = {
	create: (context) => {
		const ownClasses = new Set()
		return {
			ClassDeclaration: (node) => {
				if (node.id) ownClasses.add(node.id.name)
			},
			ImportDeclaration: (node) => {
				if (!/^(@\/|\.\/)/.test(node.source.value)) return
				for (let i = 0, len = node.specifiers.length; i < len; i++) {
					const { local } = node.specifiers[i]
					ownClasses.add(local.name)
				}
			},
			NewExpression: (node) => {
				const { name } = node.callee
				if (!ownClasses.has(name) || findFunctionName(node) === `new${name}`) return
				context.report({ data: { name }, messageId: "factory", node })
			}
		}
	},
	meta: { messages: { factory: "Create it with new{{ name }}() instead." }, schema: [], type: "suggestion" }
}

// Only functions with parameters or a result need JSDoc. Every other note is a plain comment.
const plainComments = {
	create: (context) => ({
		Program: () => {
			const { sourceCode } = context
			const notes = sourceCode.getAllComments().filter(({ type, value }) => {
				return type === "Block" && value.startsWith("*") && !/^[\s*]*@/m.test(value)
			})
			for (let i = 0, len = notes.length; i < len; i++) {
				const note = notes[i]
				const indent = sourceCode.lines[note.loc.start.line - 1].slice(0, note.loc.start.column)
				const lines = note.value.split("\n").map((line) => line.replace(/^[\s*]+/, "").trimEnd()).filter(Boolean)
				const text = lines.map((line) => `// ${line}`).join(`\n${indent}`)
				context.report({ fix: (fixer) => fixer.replaceText(note, text), messageId: "plain", node: note })
			}
		}
	}),
	meta: {
		fixable: "code",
		messages: { plain: "Use // for a note. JSDoc is for what goes into a function and what comes out." },
		schema: [],
		type: "layout"
	}
}

// The title of a section has a line above and below it, and then an empty one.
const sectionSpacing = {
	create: (context) => ({
		Program: () => {
			const { lines } = context.sourceCode
			for (let i = 0, len = lines.length; i < len; i++) {
				const line = lines[i]
				const isEnd = /^\/\/ \*+$/.test(line) && /^\/\/ \S.* \*+$/.test(lines[i - 1] || "")
				if (!isEnd || !lines[i + 1]) continue
				const loc = { column: line.length, line: i + 1 }
				const end = context.sourceCode.getIndexFromLoc(loc)
				context.report({ fix: (fixer) => fixer.insertTextAfterRange([end, end], "\n"), loc, messageId: "spacing" })
			}
		}
	}),
	meta: {
		fixable: "whitespace",
		messages: { spacing: "Leave an empty line after a section's title." },
		schema: [],
		type: "layout"
	}
}

const plugins = { structure: { rules: { factories, plainComments, sectionSpacing } } }

// Classes come from their factories, and sections have room to breathe.
export const structure = [
	{
		files: ["**/*.{mjs,ts,tsx}"],
		plugins,
		rules: { "structure/plainComments": "error", "structure/sectionSpacing": "error" }
	},
	{
		files: ["scripts/**/*.ts", "src/**/*.{ts,tsx}"],
		rules: { "structure/factories": "error" }
	}
]
