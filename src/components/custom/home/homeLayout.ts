// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { chipPins } from "@/components/custom/circuit/Chip/chipLayout"
import type { Point } from "@/components/custom/circuit/Trace/tracePath"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
/** Where each main project sits: the first two are left of the chip, the others are right of it. */
export const places = ["topLeft", "bottomLeft", "topRight", "bottomRight"] as const

/** The size of the space between the chip and the blocks. CircuitBoard.module.css uses the same numbers. */
export const wireArea = { height: 890, width: 90 }

const chipTop = 275
const laneGap = 16
// How far down each trace meets a block. The bottom half mirrors the top half.
const topContacts = [181, 205, 229, 253]
const bottomContacts = topContacts.map((y) => wireArea.height - y).sort((a, b) => a - b)

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
export type Place = typeof places[number]

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Plans the traces from the chip to one block.
 *
 * @param place - Which block
 * @returns Where the plug sits, how far down each contact is, and the corners of each trace
 */
export function planWires(place: Place) {
	const isLeft = place.endsWith("Left")
	const isTop = place.startsWith("top")
	const contacts = isTop ? topContacts : bottomContacts
	const plugX = isLeft ? 0 : wireArea.width
	const firstPin = isTop ? 0 : 4
	// Every other pin, so the traces have room
	const pins = chipPins.filter((_, index) => index % 2 === 1).slice(firstPin, firstPin + 4)
	// Starts under the pin, so there's no gap
	const start = isLeft ? wireArea.width + 4 : -4

	const wires = contacts.map((contact, index): Point[] => {
		const pin = chipTop + Number(pins[index])
		const order = isTop ? index : 3 - index
		const lane = order * laneGap
		const turn = isLeft ? 72 - lane : 18 + lane
		return [[start, pin], [turn, pin], [turn, contact], [plugX, contact]]
	})
	return { contacts, plugX, wires }
}
