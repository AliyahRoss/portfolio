// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { expect, test } from "vitest"
import { fanArea, places, planDownWires, planFan, planWires, wireArea } from "./homeLayout"

// *********************************************************************************************************************
// Tests ***************************************************************************************************************
// *********************************************************************************************************************
test.each(places)("every trace to the %s block ends at its contact", (place) => {
	const { contacts, plugX, wires } = planWires(place)
	expect(wires.map((wire) => wire.at(-1))).toEqual(contacts.map((y) => [plugX, y]))
})

test("no two traces share a pin", () => {
	const starts = places.map((place) => planWires(place).wires.map((wire) => String(wire[0]))).flat()
	expect(new Set(starts).size).toBe(16)
})

test("traces beside each other keep their distance", () => {
	for (const place of places) {
		const turns = planWires(place).wires.map(([, turn]) => Number(turn && turn[0])).sort((a, b) => a - b)
		expect(turns.slice(1).map((x, index) => x - Number(turns[index]))).toEqual([16, 16, 16])
	}
})

test("the fan reaches every small project's plug", () => {
	const { plugs, wires } = planFan()
	expect(wires.map((wire) => wire.at(-1))).toEqual(plugs.flat().map((x) => [x, fanArea.height]))
})

test("the fan starts where the traces from the chip end", () => {
	const starts = planFan().wires.map(([start]) => Number(start && start[0]))
	const pins = planDownWires().pins
	expect(starts.map((x) => x - Number(starts[0]))).toEqual(pins.map((x) => x - Number(pins[0])))
})

test("the bottom mirrors the top", () => {
	const top = planWires("topLeft").wires.map((wire) => wire.map(([x, y]) => `${x} ${wireArea.height - y}`).join())
	const bottom = planWires("bottomLeft").wires.map((wire) => wire.map(([x, y]) => `${x} ${y}`).join())
	expect(bottom.sort()).toEqual(top.sort())
})
