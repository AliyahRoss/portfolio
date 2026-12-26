// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { cats } from "./cats"
import type { Nook, Outfit, Perch, Wall, World } from "./catTypes"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
/** Where cats put their feet on a block: this much of its depth behind the front edge. */
const footing = 0.4

const largeCat = 150

const names: readonly string[] = cats.map(({ name }) => name)

const outfits: readonly Outfit[] = ["graduate", "hungry", "scholar"]

/** A sleeping cat takes up this much of the width of its picture. */
const napWidth = 0.4

const smallCat = 130
const smallScreen = 700

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Measures the page for the cats: where they can sit, and what they must not cover.
 * Anything with a data-perch attribute is the top of something to sit on, and data-nook marks a small place where one
 * cat can sleep. Around a perch, data-outfit says what cats wear there, and data-owner says whose place it is.
 *
 * @param layer - The layer the cats are in, which covers the whole page
 * @returns The measurements, from the top left of the page
 */
export function readPage(layer: HTMLElement): Pick<World, "nook" | "perches" | "size" | "view" | "walls" | "width"> {
	const page = layer.getBoundingClientRect()
	const size = page.width < smallScreen ? smallCat : largeCat
	const view = { bottom: Math.min(page.height, innerHeight - page.top), top: Math.max(0, -page.top) }
	const walls = findWalls(layer, page)
	return { nook: findNook(page), perches: findPerches(page), size, view, walls, width: page.width }
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Finds the small place where one cat can sleep.
 *
 * @param page - The position of the page
 * @returns The nook, if the page has one
 */
function findNook(page: DOMRect): Nook | null {
	const key = document.querySelector("[data-nook]")
	if (!key) return null
	const { left, top, width } = key.getBoundingClientRect()
	return { key, size: width / napWidth, x: left - page.left + width / 2, y: top - page.top }
}

/**
 * Finds every place a cat can sit. Hidden and very narrow ones don't count. The top of a block leans to the right, so
 * the line where cats put their feet starts a little further in and is shorter than the whole top.
 *
 * @param page - The position of the page
 * @returns The perches
 */
function findPerches(page: DOMRect): Perch[] {
	return [...document.querySelectorAll("[data-perch]")]
		.map((key) => {
			const { bottom, height, left, width } = key.getBoundingClientRect()
			const top = bottom - page.top - height * footing
			const order = names.indexOf(readAround(key, "data-owner") || "")
			const owner = order < 0 ? null : order
			return {
				key,
				left: left - page.left + height * footing,
				outfit: outfits.find((outfit) => outfit === readAround(key, "data-outfit")) || null,
				owner,
				top,
				width: width - height
			}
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
		if (!layer.contains(element) && !element.matches("[data-see-through]"))
			_add(element.getClientRects(), element.matches("canvas, img, [role='img']"))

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

/**
 * Reads an attribute from an element or from the closest one around it.
 *
 * @param element - The element
 * @param attribute - The name of the attribute
 * @returns Its value, or null if there is none
 */
function readAround(element: Element, attribute: string) {
	const holder = element.closest(`[${attribute}]`)
	return holder && holder.getAttribute(attribute)
}
