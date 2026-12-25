// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { Drawing } from "@/components/custom/diagrams/Drawing/Drawing"
import styles from "./I2cTiming.module.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const bitWidth = 29
// Seven address bits, the write bit and the acknowledge
const bits = [1, 0, 1, 0, 0, 0, 0, 0, 0]
const clock = { high: 40, low: 72 }
const data = { high: 100, low: 132 }
const firstBit = 64
const labels = [
	{ text: "Start", x: 46 },
	{ text: "Address", x: 165 },
	{ text: "Write", x: 278 },
	{ text: "Ack", x: 311 },
	{ text: "Stop", x: 344 }
]
const lastX = 358
const separators = [firstBit, firstBit + bitWidth * 7, firstBit + bitWidth * 8, firstBit + bitWidth * 9]

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * One byte on an I2C bus. Data only changes while the clock is low, except to start and stop.
 *
 * @returns The drawing
 */
export function I2cTiming() {
	return (
		<Drawing height={164} label="I2C timing: start, seven address bits, a write bit, acknowledge and stop">
			{separators.map((x) => <path className={styles.separator} d={`M${x} 26 V142`} key={x} />)}
			{labels.map(({ text, x }) => <text key={text} textAnchor="middle" x={x} y="16">{text}</text>)}
			<text x="0" y="61">SCL</text>
			<text x="0" y="121">SDA</text>
			<path className={styles.clock} d={clockPath()} />
			<path className={styles.data} d={dataPath()} />
			{bits.map((bit, index) => (
				<text key={bitStart(index)} textAnchor="middle" x={bitStart(index) + bitWidth / 2} y="160">{bit}</text>
			))}
		</Drawing>
	)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Finds where a bit starts.
 *
 * @param index - Which bit, from 0
 * @returns How far across the drawing it starts
 */
function bitStart(index: number) {
	return firstBit + index * bitWidth
}

/**
 * Draws the clock, with one pulse in the middle of each bit.
 *
 * @returns The path
 */
function clockPath() {
	const pulses = bits.map((_, index) => {
		const x = bitStart(index)
		return `H${x + 9} V${clock.high} H${x + 21} V${clock.low}`
	})
	return `M32 ${clock.high} H59 V${clock.low} ${pulses.join(" ")} H334 V${clock.high} H${lastX}`
}

/**
 * Draws the data, which falls to start and rises to stop while the clock is high.
 *
 * @returns The path
 */
function dataPath() {
	const levels = bits.map((bit, index) => {
		const y = bit ? data.high : data.low
		return `H${bitStart(index)} V${y}`
	})
	return `M32 ${data.high} H48 V${data.low} ${levels.join(" ")} H346 V${data.high} H${lastX}`
}
