// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { Plug } from "@/components/custom/circuit/Plug/Plug"
import { Trace } from "@/components/custom/circuit/Trace/Trace"
import { Wiring } from "@/components/custom/circuit/Wiring/Wiring"
import { planWires, wireArea, type Place } from "@/components/custom/home/homeLayout"
import styles from "./CircuitBoard.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type BlockWiresProps = {
	place: Place
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * The traces and the plug that join one block to the chip.
 *
 * @param props - Which block
 * @returns The wires
 */
export function BlockWires({ place }: BlockWiresProps) {
	const { contacts, plugX, wires } = planWires(place)

	return (
		<div className={`${styles.wires} ${styles[`${place}Wires`]}`}>
			<Wiring height={wireArea.height} width={wireArea.width}>
				{wires.map((points) => <Trace key={String(points[0])} points={points} />)}
				<Plug center={plugX} contacts={contacts} isUpright />
			</Wiring>
		</div>
	)
}
