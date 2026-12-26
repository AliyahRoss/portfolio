// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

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
 * @param slug - The last part of the page's address
 * @returns The project, or undefined if there isn't one
 */
export function findProject(slug: string) {
	return projects.find((project) => project.slug === slug)
}

/**
 * Finds the project to suggest at the end of a project's page. The last one leads back to the first.
 *
 * @param slug - The last part of the page's address
 * @returns The next project that has its own page
 */
export function findNextProject(slug: string) {
	const index = projectsWithPages.map((project) => project.slug).indexOf(slug)
	return projectsWithPages[(index + 1) % projectsWithPages.length]
}

/**
 * @param slug - The last part of the address
 * @returns The address on this site
 */
export function projectAddress(slug: string) {
	return `/projects/${slug}`
}

// Every project, in the order the site shows them.
export const projects: readonly Project[] = [
	riscvProcessor,
	i2cController,
	operatingSystem,
	seniorDesign,
	petFeeder,
	noiseReduction,
	digitalLogicLabs
]

// The ones that get a block on the home page.
export const mainProjects = projects.slice(0, 4)

// The projects with enough to fill their own page.
export const projectsWithPages = projects.filter((project) => project.details)
