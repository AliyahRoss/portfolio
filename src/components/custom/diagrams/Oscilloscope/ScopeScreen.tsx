// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import styles from "./ScopeScreen.module.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

// The grid on the screen: its corner, and the space between its lines.
const grid = { across: 22.4, down: 17.25, left: 20, top: 34 }
const columns = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
const rows = [0, 1, 2, 3, 4, 5, 6, 7, 8]

const bitWidth = 224 / 12
const bits = [0, 1, 0, 0, 0, 0, 0, 0, 0] // Seven address bits, the write bit and the acknowledge.
const firstBit = grid.left + 1.75 * bitWidth
const lastBit = firstBit + bits.length * bitWidth
// What the oscilloscope reads in the signals.
const meanings = [
	{ text: "S", width: 13, x: firstBit - 15 },
	{ text: "Address 20", width: 7 * bitWidth - 2, x: firstBit },
	{ text: "W", width: bitWidth - 2, x: firstBit + 7 * bitWidth },
	{ text: "A", width: bitWidth - 2, x: firstBit + 8 * bitWidth },
	{ text: "P", width: 14, x: lastBit + 1 }
]

const clock: Levels = { high: 44, low: 84 } // How far down the clock's two levels are.
const data: Levels = { high: 114, low: 154 } // How far down the data's two levels are.
const signalEnd = 244 // Where the signals end.

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type Levels = { high: number, low: number }

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @returns The screen
 */
export function ScopeScreen() {
	return (
		<g className={styles.screen}>
			<rect className={styles.glass} height="184" rx="4" width="240" x="12" y="12" />
			{columns.map((column) => (
				<path className={styles.grid} d={`M${grid.left + column * grid.across} ${grid.top} v138`} key={column} />
			))}
			{rows.map((row) => <path className={styles.grid} d={`M${grid.left} ${grid.top + row * grid.down} h224`} key={row} />)}
			<path className={styles.middle} d="M132 34 v138 M20 103 h224" />
			<path className={styles.clock} d={drawClock()} />
			<path className={styles.data} d={drawData()} />
			<path className={styles.clockMark} d="M13 79 l7 5 l-7 5 z" />
			<path className={styles.dataMark} d="M13 149 l7 5 l-7 5 z" />
			<text className={styles.clockMark} x="20" y="27">1 SCL</text>
			<text className={styles.dataMark} x="68" y="27">2 SDA</text>
			<text textAnchor="middle" x="150" y="27">10 µs</text>
			<text className={styles.ready} textAnchor="end" x="244" y="27">Trig’d</text>
			{meanings.map(({ text, width, x }) => (
				<g key={text}>
					<rect className={styles.meaning} height="15" rx="2" width={width} x={x} y="177" />
					<text textAnchor="middle" x={x + width / 2} y="188.5">{text}</text>
				</g>
			))}
		</g>
	)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @returns The path
 */
function drawClock() {
	const pulses = bits.map((_, index) => {
		const x = firstBit + index * bitWidth
		return `H${x + 5} ${rise(clock)} H${x + 14} l0.8 ${clock.low - clock.high}`
	})
	return `M${grid.left} ${clock.high} H${firstBit - 5} l1 ${clock.low - clock.high} ${pulses.join(" ")} H${lastBit + 5} `
		+ `${rise(clock)} H${signalEnd}`
}

/**
 * Draws the data. It falls to start and rises to stop while the clock is high, and otherwise only changes while the
 * clock is low.
 *
 * @returns The path
 */
function drawData() {
	const fall = `l1 ${data.low - data.high}`
	const changes = bits.map((bit, index) => {
		const before = index ? bits[index - 1] : 0
		if (bit === before) return ""
		const change = bit ? rise(data) : fall
		return `H${firstBit + index * bitWidth} ${change}`
	})
	return `M${grid.left} ${data.high} H${firstBit - 13} ${fall} ${changes.join(" ")} H${lastBit + 12} ${rise(data)} `
		+ `H${signalEnd}`
}

/**
 * Draws a signal that goes up. On an I2C bus a resistor pulls it up, so it bends instead of going straight.
 *
 * @param levels - How far down the high and low levels are
 * @returns A part of a path
 */
function rise({ high, low }: Levels) {
	const height = high - low
	return `c1.2 ${height * 0.72} 3 ${height + 1.5} 6.5 ${height}`
}
