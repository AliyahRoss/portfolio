// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Card } from "@/components/core/Card/Card"
import { Photo } from "@/components/core/Photo/Photo"
import { Trace } from "@/components/custom/circuit/Trace/Trace"
import { Via } from "@/components/custom/circuit/Via/Via"
import { Wiring } from "@/components/custom/circuit/Wiring/Wiring"
import { Diagram } from "@/components/custom/diagrams/Diagram/Diagram"
import { Specimen } from "@/components/custom/designSystem/Specimen/Specimen"
import { SpecimenLayout } from "@/components/custom/designSystem/Specimen/specimenLayout"
import { ToastExample } from "@/components/custom/designSystem/ToastExample/ToastExample"
import { Panel } from "@/components/custom/layout/Panel/Panel"
import { PhotoGrid } from "@/components/custom/projects/PhotoGrid/PhotoGrid"
import { photos } from "@/content/photos"
import { DiagramKind, PanelColor } from "@/shared/projects/projectKinds"
import styles from "./page.module.css"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @returns The examples
 */
export function PictureSamples() {
	return (
		<>
			<PhotoSamples />
			<DrawingSamples />
			<WiringSamples />
		</>
	)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @returns The examples
 */
function DrawingSamples() {
	return (
		<Specimen layout={SpecimenLayout.grid} title="Drawings">
			{Object.values(DiagramKind).map((kind) => (
				<Panel color={PanelColor.navy} key={kind}>
					<div className={styles.drawing}><Diagram kind={kind} /></div>
				</Panel>
			))}
		</Specimen>
	)
}

/**
 * @returns The examples
 */
function PhotoSamples() {
	return (
		<>
			<Specimen layout={SpecimenLayout.grid} title="Photos">
				<Photo {...photos.graduationDiploma} ratio="3 / 2" sizes="400px" />
				<Photo {...photos.graduationCap} ratio="4 / 5" sizes="400px" />
				<Photo alt="A photo that isn’t ready yet" ratio="1" />
			</Specimen>
			<Specimen title="Toast">
				<ToastExample />
			</Specimen>
			<Card>
				<PhotoGrid
					photos={[{ ...photos.graduationDiploma, caption: "Each photo has a caption.", ratio: "4 / 3" }]}
					title="Photo grid"
				/>
			</Card>
		</>
	)
}

/**
 * @returns The examples
 */
function WiringSamples() {
	return (
		<Specimen title="Traces and vias">
			<Wiring height={80} width={270}>
				<Trace points={[[8, 20], [120, 20], [140, 40], [262, 40]]} />
				<Trace points={[[8, 40], [100, 40], [120, 60], [262, 60]]} />
				<Via x={8} y={20} />
				<Via x={8} y={40} />
				<Via x={262} y={40} />
				<Via x={262} y={60} />
			</Wiring>
		</Specimen>
	)
}
