// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Drawing } from "@/components/custom/diagrams/Drawing/Drawing"
import styles from "./LogicGates.module.css"

// *********************************************************************************************************************
// Enums ***************************************************************************************************************
// *********************************************************************************************************************

// The kinds of gates. Their values are the names in the drawing.
enum GateKind {
	and = "AND",
	or = "OR",
	xor = "XOR"
}

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

// The numbers that go in and come out. All of them are on.
const bits = [
	{ width: 30, x: 0, y: 30 },
	{ width: 30, x: 0, y: 52 },
	{ width: 30, x: 0, y: 86 },
	{ width: 38, x: 322, y: 52 },
	{ width: 38, x: 322, y: 140 }
]

const joints = [[54, 40], [70, 62], [190, 96]] as const // Where one wire splits into two.

// The outline of each kind of gate.
const shapes: Readonly<Record<GateKind, string>> = {
	[GateKind.and]: "M0 -18 H18 A18 18 0 0 1 18 18 H0 Z",
	[GateKind.or]: "M0 -18 Q24 -18 38 0 Q24 18 0 18 Q9 0 0 -18 Z",
	[GateKind.xor]: "M0 -18 Q24 -18 38 0 Q24 18 0 18 Q9 0 0 -18 Z M-6 -18 Q3 0 -6 18"
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type GateProps = {
	isOn?: boolean
	kind: GateKind
	x: number
	y: number
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * An adder built from logic gates, while it works out 1 + 1 + 1. The wires that are on light up.
 *
 * @returns The drawing
 */
export function LogicGates() {
	return (
		<Drawing height={228} label="An adder made of five logic gates. All three inputs are on, and it adds them up to three.">
			<path className={styles.off} d="M150 51 H216 M168 51 V110 H214 M250 120 H268 V141 H281" />
			<circle className={styles.offJoint} cx="168" cy="51" r="3.4" />
			<path
				className={styles.on}
				d="M30 40 H112 M54 40 V166 H214 M30 62 H112 M70 62 V186 H214 M30 96 H190 V72 H216 M190 96 V130 H214
					M254 62 H322 M250 176 H268 V159 H281 M314 150 H322"
			/>
			{joints.map(([x, y]) => <circle className={styles.joint} cx={x} cy={y} key={x} r="3.4" />)}
			<Gate kind={GateKind.xor} x={112} y={51} />
			<Gate isOn kind={GateKind.xor} x={216} y={62} />
			<Gate kind={GateKind.and} x={214} y={120} />
			<Gate isOn kind={GateKind.and} x={214} y={176} />
			<Gate isOn kind={GateKind.or} x={276} y={150} />
			{bits.map(({ width, x, y }) => (
				<g key={`${x} ${y}`}>
					<rect className={styles.joint} height="20" rx="4" width={width} x={x} y={y} />
					<text className={styles.bit} textAnchor="middle" x={x + width / 2} y={y + 15}>1</text>
				</g>
			))}
			<text className={styles.strong} x="0" y="18">Three inputs, all on</text>
			<text textAnchor="end" x="360" y="44">Ones</text>
			<text textAnchor="end" x="360" y="133">Twos</text>
			<text className={styles.strong} x="0" y="222">1 + 1 + 1 = 3, which is 11 in binary.</text>
		</Drawing>
	)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param props - Its kind, its place and whether its output is on
 * @returns The gate with its name
 */
function Gate({ isOn = false, kind, x, y }: GateProps) {
	const middle = kind === GateKind.and ? 17 : 20
	const tone = isOn ? styles.onGate : styles.gate

	return (
		<g transform={`translate(${x} ${y})`}>
			<path className={tone} d={shapes[kind]} />
			<text className={styles.kind} textAnchor="middle" x={middle} y="4">{kind}</text>
		</g>
	)
}
