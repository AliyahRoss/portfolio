// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { ReactNode } from "react"
import { LogicGates } from "@/components/custom/diagrams/LogicGates/LogicGates"
import { NoiseFilter } from "@/components/custom/diagrams/NoiseFilter/NoiseFilter"
import { Oscilloscope } from "@/components/custom/diagrams/Oscilloscope/Oscilloscope"
import { PetFeeder } from "@/components/custom/diagrams/PetFeeder/PetFeeder"
import { Pipeline } from "@/components/custom/diagrams/Pipeline/Pipeline"
import { RadioSchedule } from "@/components/custom/diagrams/RadioSchedule/RadioSchedule"
import { TaskTimeline } from "@/components/custom/diagrams/TaskTimeline/TaskTimeline"
import { DiagramKind } from "@/shared/projects/projectKinds"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const drawings: Readonly<Record<DiagramKind, ReactNode>> = {
	[DiagramKind.logicGates]: <LogicGates />,
	[DiagramKind.noiseFilter]: <NoiseFilter />,
	[DiagramKind.oscilloscope]: <Oscilloscope />,
	[DiagramKind.petFeeder]: <PetFeeder />,
	[DiagramKind.pipeline]: <Pipeline />,
	[DiagramKind.radioSchedule]: <RadioSchedule />,
	[DiagramKind.taskTimeline]: <TaskTimeline />
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type DiagramProps = {
	kind: DiagramKind
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param props - Which drawing to show
 * @returns The drawing
 */
export function Diagram({ kind }: DiagramProps) {
	return drawings[kind]
}
