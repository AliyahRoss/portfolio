// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { chipPins, chipSize } from "@/components/custom/circuit/Chip/chipLayout"
import type { Point } from "@/components/custom/circuit/Trace/tracePath"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
/** The size of the space between the chip's traces and the small projects. */
export const fanArea = { height: 170, width: 1180 }

/** Where each main project sits: the first two are left of the chip, the others are right of it. */
export const places = ["topLeft", "bottomLeft", "topRight", "bottomRight"] as const

/** The size of the space between the chip and the blocks. CircuitBoard.module.css uses the same numbers. */
export const wireArea = { height: 890, width: 90 }

const chipTop = 275
// Every other pin, so the traces have room
const connectedPins = chipPins.filter((_, index) => index % 2 === 1)
const laneGap = 16
// How far apart the small projects are. SmallProjects.module.css makes the same columns.
const smallProjectGap = 291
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
 * Plans the traces that run straight down from the chip, to where the fan starts.
 *
 * @returns The length of the traces, and how far across each one is
 */
export function planDownWires() {
	return { length: wireArea.height - chipTop - chipSize, pins: connectedPins }
}

/**
 * Plans the traces that spread out from under the chip to the small projects, two for each.
 *
 * @returns The contacts of each plug, and the corners of each trace
 */
export function planFan() {
	const center = fanArea.width / 2
	const plugs = [-1.5, -0.5, 0.5, 1.5].map((step) => {
		const middle = center + step * smallProjectGap
		return [middle - 14, middle + 14]
	})
	const contacts = plugs.flat()

	const wires = connectedPins.map((pin, index): Point[] => {
		const start = center - chipSize / 2 + pin
		const end = Number(contacts[index])
		// The outer traces turn first, so none of them cross
		const lane = 30 + Math.min(index, 7 - index) * laneGap
		return [[start, 0], [start, lane], [end, lane], [end, fanArea.height]]
	})
	return { plugs, wires }
}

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
	const pins = connectedPins.slice(firstPin, firstPin + 4)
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
