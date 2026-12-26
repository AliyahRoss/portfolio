// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { LogicGates } from "@/components/custom/diagrams/LogicGates/LogicGates"
import { NoiseFilter } from "@/components/custom/diagrams/NoiseFilter/NoiseFilter"
import { Oscilloscope } from "@/components/custom/diagrams/Oscilloscope/Oscilloscope"
import { PetFeeder } from "@/components/custom/diagrams/PetFeeder/PetFeeder"
import { Pipeline } from "@/components/custom/diagrams/Pipeline/Pipeline"
import { RadioSchedule } from "@/components/custom/diagrams/RadioSchedule/RadioSchedule"
import { TaskTimeline } from "@/components/custom/diagrams/TaskTimeline/TaskTimeline"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const drawings = {
	logicGates: <LogicGates />,
	noiseFilter: <NoiseFilter />,
	oscilloscope: <Oscilloscope />,
	petFeeder: <PetFeeder />,
	pipeline: <Pipeline />,
	radioSchedule: <RadioSchedule />,
	taskTimeline: <TaskTimeline />
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
export type DiagramKind = keyof typeof drawings

type DiagramProps = {
	kind: DiagramKind
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Picks the drawing that goes with a project.
 *
 * @param props - Which drawing to show
 * @returns The drawing
 */
export function Diagram({ kind }: DiagramProps) {
	return drawings[kind]
}
