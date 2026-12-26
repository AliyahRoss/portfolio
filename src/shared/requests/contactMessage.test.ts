// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { describe, expect, test } from "vitest"
import { checkMessage, messageLimits, readMessage } from "./contactMessage"

// *********************************************************************************************************************
// Tests ***************************************************************************************************************
// *********************************************************************************************************************

const good = { email: "muffin@example.com", message: "Meep.", name: "Muffin" }

describe("checking a message", () => {
	test("accepts a complete one", () => {
		expect(checkMessage(good)).toEqual({})
	})

	test("asks for every missing part", () => {
		expect(Object.keys(checkMessage({ email: "", message: "", name: "" })).sort()).toEqual(["email", "message", "name"])
	})

	test.each(["muffin", "muffin@", "@example.com", "muffin@example", "a b@example.com", "a@b.com, c@d.com", "<a@b.com>"])(
		"refuses the email %s",
		(email) => expect(checkMessage({ ...good, email })).toHaveProperty("email")
	)

	test.each(["muffin.cat+work@mail.example.co.uk", "m@example.io"])("accepts the email %s", (email) => {
		expect(checkMessage({ ...good, email })).toEqual({})
	})

	test("refuses parts that are too long", () => {
		const message = "m".repeat(messageLimits.message)
		expect(checkMessage({ ...good, message })).toEqual({})
		expect(checkMessage({ ...good, message: `${message}m` })).toHaveProperty("message")
		expect(checkMessage({ ...good, name: "m".repeat(messageLimits.name + 1) })).toHaveProperty("name")
	})
})

describe("reading a message", () => {
	test.each([null, undefined, 7, "text", [], { name: 7 }])("survives %j", (data) => {
		expect(readMessage(data)).toEqual({ email: "", message: "", name: "" })
	})

	test("removes line breaks from the name, but not from the message", () => {
		const { message, name } = readMessage({ message: " One\nTwo ", name: "Muffin\r\nBcc: lady@example.com" })
		expect(name).toBe("Muffin Bcc: lady@example.com")
		expect(message).toBe("One\nTwo")
	})
})
