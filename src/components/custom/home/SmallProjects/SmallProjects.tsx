// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { Bus } from "@/components/custom/circuit/Bus/Bus"
import { Plug } from "@/components/custom/circuit/Plug/Plug"
import { Trace } from "@/components/custom/circuit/Trace/Trace"
import { Wiring } from "@/components/custom/circuit/Wiring/Wiring"
import { fanArea, planFan } from "@/components/custom/home/homeLayout"
import { SmallProject, type SmallProjectProps } from "@/components/custom/home/SmallProject/SmallProject"
import styles from "./SmallProjects.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type SmallProjectsProps = {
	projects: readonly SmallProjectProps[]
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * The smaller projects on the home page. Traces from the bottom of the chip spread out to reach them.
 *
 * @param props - Up to four projects
 * @returns The traces and the projects
 */
export function SmallProjects({ projects }: SmallProjectsProps) {
	const { plugs, wires } = planFan()

	return (
		<div>
			<div className={styles.fan}>
				<Wiring height={fanArea.height} width={fanArea.width}>
					{wires.map((points) => <Trace key={String(points[0])} points={points} />)}
					{plugs.map((contacts) => (
						<Plug center={fanArea.height} contacts={contacts} key={String(contacts)} />
					))}
				</Wiring>
			</div>
			<div className={styles.bus}>
				<Bus count={5} direction="down" length={112} />
			</div>
			<div className={styles.projects}>
				{projects.map(({ link, name, summary, tools }) => (
					<SmallProject key={name} link={link} name={name} summary={summary} tools={tools} />
				))}
			</div>
		</div>
	)
}
