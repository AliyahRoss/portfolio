// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { existsSync, globSync, readFileSync, statSync } from "node:fs"
import { describe, expect, test } from "vitest"
import { photos } from "@/content/photos"
import { areas } from "@/content/projects/projectType"
import { findNextProject, findProject, mainProjects, projects, projectsWithPages } from "@/content/projects/projects"
import { resumeFile } from "@/shared/resumeFile"
import { findHiddenData } from "../scripts/cleanPhoto.ts"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const images = globSync("{public,src}/**/*.{avif,gif,jpeg,jpg,png,webp}")
const largestFile = 700 * 1024

// *********************************************************************************************************************
// Tests ***************************************************************************************************************
// *********************************************************************************************************************
describe("projects", () => {
	test("each have their own address", () => {
		expect(new Set(projects.map((project) => project.slug)).size).toBe(projects.length)
	})

	test.each(projects)("$name is complete", (project) => {
		expect(project.slug).toMatch(/^[a-z\d]+(-[a-z\d]+)*$/)
		expect(project.areas).not.toHaveLength(0)
		expect(project.tools).not.toHaveLength(0)
		expect(project.summary).not.toBe("")
		expect(findProject(project.slug)).toBe(project)
	})

	test("the ones on the home page have a drawing and their own page", () => {
		for (const project of mainProjects) {
			expect(project.details, project.name).toBeDefined()
			expect(project.diagram, project.name).toBeDefined()
		}
	})

	test.each(areas)("the %s filter always finds something", (area) => {
		expect(projects.filter((project) => project.areas.includes(area))).not.toHaveLength(0)
	})

	test("following the next project visits every page once", () => {
		const visited: string[] = []
		let slug = String(projectsWithPages[0] && projectsWithPages[0].slug)
		while (!visited.includes(slug)) {
			visited.push(slug)
			const next = findNextProject(slug)
			slug = String(next && next.slug)
		}
		expect(visited).toHaveLength(projectsWithPages.length)
	})

	test("an unknown address finds nothing", () => {
		expect(findProject("lady")).toBeUndefined()
	})
})

describe("photos", () => {
	test.each(allPhotos())("$src exists and is described", ({ alt, src }) => {
		expect(existsSync(`public${src}`)).toBe(true)
		expect(alt).not.toBe("")
	})

	test.each(images)("%s has no hidden data and isn't too big", async (path) => {
		expect(await findHiddenData(readFileSync(path))).toEqual([])
		expect(statSync(path).size).toBeLessThan(largestFile)
	})
})

test("the resume to download is one page and doesn't say which computer made it", () => {
	const pdf = readFileSync(`public${resumeFile}`, "latin1")
	expect(pdf.match(/\/Type \/Page\b/g)).toHaveLength(1)
	expect(pdf).not.toContain("Mozilla")
})

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Collects every photo the content uses.
 *
 * @returns My photos and the photos of each project
 */
function allPhotos() {
	const found = [...Object.values(photos)].map(({ alt, src }) => ({ alt: String(alt), src: String(src) }))
	for (const { details } of projects)
		if (details) found.push(...details.photos)
	return found
}
