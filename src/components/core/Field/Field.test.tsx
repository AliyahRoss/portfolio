// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { renderToStaticMarkup } from "react-dom/server"
import { expect, test } from "vitest"
import { Field } from "./Field"

// *********************************************************************************************************************
// Tests ***************************************************************************************************************
// *********************************************************************************************************************

test("connects the label, hint and error to the text box", () => {
	const html = renderToStaticMarkup(<Field error="Too short." hint="Your name" label="Name" name="name" />)
	const id = html.match(/for="([^"]+)"/)
	if (!id) throw new Error("The label has no target.")
	expect(html).toContain(`id="${id[1]}"`)
	expect(html).toContain(`aria-describedby="${id[1]}-hint ${id[1]}-error"`)
	expect(html).toContain(`aria-invalid="true"`)
})

test("shows a tall text box only when asked", () => {
	expect(renderToStaticMarkup(<Field label="Name" name="name" />)).not.toContain("<textarea")
	expect(renderToStaticMarkup(<Field isMultiline label="Message" name="message" />)).not.toContain("<input")
})
