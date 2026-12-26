// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Drawing } from "@/components/custom/diagrams/Drawing/Drawing"
import styles from "./Oscilloscope.module.css"
import { ScopeScreen } from "./ScopeScreen"

// *********************************************************************************************************************
// Enums ***************************************************************************************************************
// *********************************************************************************************************************

// The line on a dial has the color of its signal, or white if it's for both.
enum DialColor {
	blue = "blue",
	white = "white",
	yellow = "yellow"
}

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

// Where the two signals come in.
const inputs = [
	{ color: DialColor.yellow, dial: -40, name: "1", x: 286 },
	{ color: DialColor.blue, dial: 20, name: "2", x: 326 }
] as const

const keys = [272, 296, 320] // Where the small keys are, from left to right.

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type DialProps = {
	angle: number // How far it's turned, in degrees.
	color: DialColor
	radius: number
	x: number
	y: number
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @returns The drawing
 */
export function Oscilloscope() {
	const label = "An oscilloscope with two probes. Its screen shows the clock and the data of one I2C message: start, "
		+ "address 20, write, acknowledge and stop."

	return (
		<Drawing height={246} label={label}>
			{inputs.map(({ name, x }) => (
				<path className={styles.cable} d={`M${x} 214 c0 18 14 14 14 32`} key={name} />
			))}
			<rect className={styles.dark} height="12" rx="3" width="34" x="28" y="217" />
			<rect className={styles.dark} height="12" rx="3" width="34" x="226" y="217" />
			<rect className={styles.body} height="222" rx="12" width="360" />
			<rect className={styles.frame} height="192" rx="7" width="248" x="8" y="8" />
			<ScopeScreen />
			<circle className={styles.power} cx="24" cy="211" r="3.4" />
			<text className={styles.name} textAnchor="middle" x="306" y="24">Time</text>
			<Dial angle={35} color={DialColor.white} radius={15} x={306} y={46} />
			<path className={styles.divider} d="M280 71 H336" />
			{inputs.map(({ color, dial, name, x }) => (
				<g key={name}>
					<text className={styles.name} textAnchor="middle" x={x} y="87">{name}</text>
					<Dial angle={dial} color={color} radius={12} x={x} y={106} />
					<circle className={styles[`${color}Ring`]} cx={x} cy="188" r="14" />
					<path className={styles.lock} d={`M${x - 15} 188 h30`} />
					<circle className={styles.metal} cx={x} cy="188" r="11" />
					<circle className={styles.dark} cx={x} cy="188" r="5.5" />
					<path className={styles.plug} d={`M${x} 188 V215`} />
				</g>
			))}
			{keys.map((x) => <path className={styles.key} d={`M${x + 5} 135 h9 M${x + 5} 150 h9`} key={x} />)}
			<path className={styles.activeKey} d="M325 135 h9" />
		</Drawing>
	)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param props - Its place, size, angle and color
 * @returns The knob
 */
function Dial({ angle, color, radius, x, y }: DialProps) {
	return (
		<g transform={`translate(${x} ${y})`}>
			<circle className={styles.shadow} cy="1.5" r={radius + 1.5} />
			<circle className={styles.dark} r={radius} />
			<circle className={styles.dial} r={radius - 3.5} />
			<path className={styles[color]} d={`M0 ${7 - radius} V${1.5 - radius}`} transform={`rotate(${angle})`} />
		</g>
	)
}
