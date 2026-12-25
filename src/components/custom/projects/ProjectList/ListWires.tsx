// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { Plug } from "@/components/custom/circuit/Plug/Plug"
import { Rail } from "@/components/custom/circuit/Rail/Rail"
import { Trace } from "@/components/custom/circuit/Trace/Trace"
import { Via } from "@/components/custom/circuit/Via/Via"
import { Wiring } from "@/components/custom/circuit/Wiring/Wiring"
import styles from "./ProjectList.module.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const contacts = [13, 33]
const lanes = [8, 24, 40, 56]
const railWidth = 64
const start = { height: 74, viaY: 8 }
const tap = { height: 46, width: 56 }

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * The top of the traces beside the list, where each one starts at a via.
 *
 * @returns The drawing
 */
export function ListRail() {
	return (
		<div className={styles.start}>
			<Wiring height={start.height} width={railWidth}>
				{lanes.map((x) => <Trace key={x} points={[[x, start.viaY], [x, start.height]]} />)}
				{lanes.map((x) => <Via key={x} x={x} y={start.viaY} />)}
			</Wiring>
		</div>
	)
}

/**
 * The traces beside one row, and the plug that joins the row to them.
 *
 * @returns The drawing
 */
export function RowWires() {
	return (
		<>
			<div className={styles.rail}>
				<Rail lanes={lanes} width={railWidth} />
			</div>
			<div className={styles.tap}>
				<Wiring height={tap.height} width={tap.width}>
					{contacts.map((y) => <Trace key={y} points={[[0, y], [tap.width, y]]} />)}
					<Plug center={tap.width} contacts={contacts} isUpright />
				</Wiring>
			</div>
		</>
	)
}
