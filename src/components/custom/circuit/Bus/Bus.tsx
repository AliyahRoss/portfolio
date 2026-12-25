// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { Plug } from "@/components/custom/circuit/Plug/Plug"
import { Trace } from "@/components/custom/circuit/Trace/Trace"
import type { Point } from "@/components/custom/circuit/Trace/tracePath"
import { Wiring } from "@/components/custom/circuit/Wiring/Wiring"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const spacing = { across: 24, down: 16 }

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type BusProps = {
	count: number
	direction: "across" | "down"
	length: number
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * A group of straight traces with a plug at each end, for joining two cards.
 *
 * @param props - How many traces, which way they run, and how far apart the cards are
 * @returns The bus
 */
export function Bus({ count, direction, length }: BusProps) {
	const isAcross = direction === "across"
	const lanes = Array.from({ length: count }, (_, index) => 15 + index * spacing[direction])
	const thickness = 30 + (count - 1) * spacing[direction]
	const [height, width] = isAcross ? [thickness, length] : [length, thickness]

	return (
		<Wiring height={height} width={width}>
			{lanes.map((lane) => <Trace key={lane} points={busLine(lane, length, isAcross)} />)}
			<Plug center={0} contacts={lanes} isUpright={isAcross} />
			<Plug center={length} contacts={lanes} isUpright={isAcross} />
		</Wiring>
	)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Finds the two ends of one trace in the bus.
 *
 * @param lane - How far the trace is from the edge of the bus
 * @param length - How long the trace is
 * @param isAcross - Whether it runs across instead of down
 * @returns The start and end
 */
function busLine(lane: number, length: number, isAcross: boolean): Point[] {
	if (isAcross) return [[0, lane], [length, lane]]
	return [[lane, 0], [lane, length]]
}
