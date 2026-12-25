// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import type { Perch, Wall, World } from "./catTypes"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const largeCat = 190
const smallCat = 150
const smallScreen = 700

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Measures the page for the cats: where they can sit, and what they must not cover.
 * Anything with a data-perch attribute is a place to sit.
 *
 * @param layer - The layer the cats are in, which covers the whole page
 * @returns The measurements, from the top left of the page
 */
export function readPage(layer: HTMLElement): Pick<World, "perches" | "size" | "view" | "walls"> {
	const page = layer.getBoundingClientRect()
	const size = page.width < smallScreen ? smallCat : largeCat
	const view = { bottom: Math.min(page.height, innerHeight - page.top), top: Math.max(0, -page.top) }
	return { perches: findPerches(page), size, view, walls: findWalls(layer, page) }
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Finds every place a cat can sit. Hidden and very narrow ones don't count.
 *
 * @param page - The position of the page
 * @returns The perches
 */
function findPerches(page: DOMRect): Perch[] {
	return [...document.querySelectorAll("[data-perch]")]
		.map((key) => {
			const { left, top, width } = key.getBoundingClientRect()
			return { key, left: left - page.left, top: top - page.top, width }
		})
		.filter(({ width }) => width > 60)
}

/**
 * Finds everything a cat must not cover: each line of text, and every button, link, field, photo and diagram. Pictures
 * with a data-see-through attribute have empty space around them, so cats can sit inside those.
 *
 * @param layer - The layer the cats are in, which doesn't count
 * @param page - The position of the page
 * @returns The boxes to stay out of
 */
function findWalls(layer: HTMLElement, page: DOMRect) {
	const walls: Wall[] = []
	const _add = (boxes: DOMRectList, isPicture: boolean) => {
		for (const { bottom, left, right, top, width } of boxes)
			if (width) walls.push({
				bottom: bottom - page.top,
				isPicture,
				left: left - page.left - 4,
				right: right - page.left + 4,
				top: top - page.top
			})
	}

	for (const element of document.querySelectorAll("a, button, canvas, img, input, textarea, [role='img']"))
		if (!layer.contains(element) && !element.matches("[data-see-through]")) _add(element.getClientRects(), element.matches("canvas, img, [role='img']"))

	const range = document.createRange()
	const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
	while (texts.nextNode()) {
		const { currentNode } = texts
		const isBlank = !currentNode.nodeValue || !currentNode.nodeValue.trim()
		if (isBlank || layer.contains(currentNode)) continue
		range.selectNodeContents(currentNode)
		_add(range.getClientRects(), false)
	}
	return walls
}
