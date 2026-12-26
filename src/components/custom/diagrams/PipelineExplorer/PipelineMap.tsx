// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { ReactNode } from "react"
import { Drawing } from "@/components/custom/diagrams/Drawing/Drawing"
import { joinNames } from "@/shared/helpers/classNames"
import { PipelinePart } from "@/shared/projects/projectKinds"
import styles from "./PipelineExplorer.module.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const label = "The five stages of the processor: fetch, decode, execute, memory and write back, with forwarding paths "
	+ "back to execute"

// The shapes of each part, in the order they're drawn.
const parts = [
	{ part: PipelinePart.fetch, Shapes: FetchStage },
	{ part: PipelinePart.decode, Shapes: DecodeStage },
	{ part: PipelinePart.execute, Shapes: ExecuteStage },
	{ part: PipelinePart.memory, Shapes: MemoryStage },
	{ part: PipelinePart.writeBack, Shapes: WriteBackStage },
	{ part: PipelinePart.forwarding, Shapes: Forwarding }
]

// Where the registers are that hold each stage's work until the next clock tick.
const pipelineRegisters = [262, 470, 690, 920]

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type BoxProps = {
	height: number
	name: string
	note?: string
	width: number
	x: number
	y: number
}

type PartProps = {
	children: ReactNode
	isFaded: boolean
}

type PipelineMapProps = {
	selected: PipelinePart
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * The drawing of the processor's datapath. Everything but the selected part fades.
 *
 * @param props - The part to point out
 * @returns The drawing
 */
export function PipelineMap({ selected }: PipelineMapProps) {
	const isOverview = selected === PipelinePart.overview

	return (
		<Drawing height={396} label={label} width={1134}>
			{pipelineRegisters.map((x) => <rect className={styles.register} height="230" key={x} width="9" x={x} y="70" />)}
			{parts.map(({ part, Shapes }) => (
				<Part isFaded={!isOverview && selected !== part} key={part}>
					<Shapes />
				</Part>
			))}
		</Drawing>
	)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param props - The name, a smaller note under it, the position and the size
 * @returns The box
 */
function Box({ height, name, note, width, x, y }: BoxProps) {
	const middle = x + width / 2
	const nameY = note ? y + height / 2 : y + height / 2 + 6
	return (
		<>
			<rect className={styles.box} height={height} width={width} x={x} y={y} />
			<text className={styles.name} x={middle} y={nameY}>{name}</text>
			{note && <text className={styles.boxNote} x={middle} y={nameY + 23}>{note}</text>}
		</>
	)
}

/**
 * @returns The shapes
 */
function DecodeStage() {
	return (
		<>
			<text className={styles.stage} x="372" y="42">Decode</text>
			<path className={styles.wire} d="M232 185 H302" />
			<path d="M310 185 l-9 -5 v10 z" />
			<Box height={120} name="Registers" note="32 × 32-bit" width={124} x={310} y={125} />
		</>
	)
}

/**
 * @returns The shapes
 */
function ExecuteStage() {
	return (
		<>
			<text className={styles.stage} x="598" y="42">Execute</text>
			<path className={styles.wire} d="M434 155 H546 M434 215 H546" />
			<path d="M554 155 l-9 -5 v10 z M554 215 l-9 -5 v10 z" />
			<path className={styles.box} d="M554 110 L642 150 V220 L554 260 V202 L570 185 L554 168 Z" />
			<text className={styles.name} x="607" y="191">ALU</text>
		</>
	)
}

/**
 * @returns The shapes
 */
function FetchStage() {
	return (
		<>
			<text className={styles.stage} x="125" y="42">Fetch</text>
			<Box height={70} name="PC" width={62} x={24} y={150} />
			<path className={styles.wire} d="M86 185 H112" />
			<path d="M120 185 l-9 -5 v10 z" />
			<Box height={120} name="Memory" note="instructions" width={112} x={120} y={125} />
		</>
	)
}

/**
 * @returns The shapes
 */
function Forwarding() {
	return (
		<g className={styles.forwarding}>
			<path className={styles.wire} d="M730 185 V318 H524 V235 H546 M960 185 V342 H506 V135 H546" />
			<path d="M554 235 l-9 -5 v10 z M554 135 l-9 -5 v10 z" />
			<circle cx="730" cy="185" r="5" />
			<circle cx="960" cy="185" r="5" />
			<text className={styles.stage} x="785" y="335">Forwarding</text>
		</g>
	)
}

/**
 * @returns The shapes
 */
function MemoryStage() {
	return (
		<>
			<text className={styles.stage} x="826" y="42">Memory</text>
			<path className={styles.wire} d="M642 185 H762" />
			<path d="M770 185 l-9 -5 v10 z" />
			<Box height={120} name="Memory" note="data" width={112} x={770} y={125} />
		</>
	)
}

/**
 * Keeps the shapes of one part together, so they fade together.
 *
 * @param props - The shapes, and whether another part is pointed out
 * @returns The group
 */
function Part({ children, isFaded }: PartProps) {
	return <g className={joinNames(styles.part, isFaded && styles.faded)}>{children}</g>
}

/**
 * @returns The shapes
 */
function WriteBackStage() {
	return (
		<>
			<text className={styles.stage} x="1060" y="42">Write back</text>
			<path className={styles.wire} d="M882 185 H1002" />
			<path d="M1010 185 l-9 -5 v10 z" />
			<Box height={90} name="Result" width={100} x={1010} y={140} />
			<path className={styles.wire} d="M1060 230 V372 H372 V253" />
			<path d="M372 245 l-5 9 h10 z" />
		</>
	)
}
