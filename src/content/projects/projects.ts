// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { cPractice } from "./cPractice"
import { digitalLogicLabs } from "./digitalLogicLabs"
import { i2cController } from "./i2cController"
import { noiseReduction } from "./noiseReduction"
import { operatingSystem } from "./operatingSystem"
import { petFeeder } from "./petFeeder"
import { riscvProcessor } from "./riscvProcessor"
import { seniorDesign } from "./seniorDesign"
import type { Project } from "./projectType"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Finds the project a page is about.
 *
 * @param slug - The last part of the page's address
 * @returns The project, or undefined if there isn't one
 */
export function findProject(slug: string) {
	return projects.find((project) => project.slug === slug)
}

/** Every project, in the order the site shows them. The first four get a block on the home page. */
export const projects: readonly Project[] = [
	riscvProcessor,
	i2cController,
	operatingSystem,
	seniorDesign,
	petFeeder,
	noiseReduction,
	digitalLogicLabs,
	cPractice
]
