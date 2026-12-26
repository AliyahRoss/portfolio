// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { cats } from "@/features/cats/cat/cats"
import { newNook, newPerch, type Perch, type Wall, type World } from "@/features/cats/world/world"
import { Outfit } from "@/shared/cats/outfit"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const footing = 0.4 // Where cats put their feet on a block: this much of its depth behind the front edge.
const leastWidth = 60 // Cats don't sit on anything narrower than this many pixels.
const wallMargin = 4 // Cats stay this many pixels away from the sides of a text.

// How large the picture of a cat is on small and on large screens, in pixels.
const catSizes = { large: 150, small: 130 }
const napWidth = 0.4 // A sleeping cat takes up this much of the width of its picture.
const smallScreen = 700 // Screens narrower than this many pixels are small.

const names: readonly string[] = cats.map(({ name }) => name)

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Measures the page for the cats: where they can sit, and what they must not cover.
 * Anything with a data-perch attribute is the top of something to sit on, and data-nook marks a small place where one
 * cat can sleep. Around a perch, data-outfit says what cats wear there, and data-owner says whose place it is.
 *
 * @param layer - The layer the cats are in, which covers the whole page
 * @param world - Where to write the measurements, from the top left of the page
 */
export function measurePage(layer: HTMLElement, world: World) {
	const page = layer.getBoundingClientRect()
	world.nook = findNook(page)
	world.perches = findPerches(page)
	world.size = page.width < smallScreen ? catSizes.small : catSizes.large
	world.view = { bottom: Math.min(page.height, innerHeight - page.top), top: Math.max(0, -page.top) }
	world.walls = findWalls(layer, page)
	world.width = page.width
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param page - The position of the page
 * @returns The nook, if the page has one
 */
function findNook(page: DOMRect) {
	const key = document.querySelector("[data-nook]")
	if (!key) return null
	const { left, top, width } = key.getBoundingClientRect()
	return newNook(key, width / napWidth, left - page.left + width / 2, top - page.top)
}

/**
 * Finds every place a cat can sit. Hidden and very narrow ones don't count. The top of a block leans to the right, so
 * the line where cats put their feet starts a little further in and is shorter than the whole top.
 *
 * @param page - The position of the page
 * @returns The perches
 */
function findPerches(page: DOMRect): Perch[] {
	const _read = (key: Element) => {
		const { bottom, height, left, width } = key.getBoundingClientRect()
		const depth = height * footing
		const perch = newPerch(key, left - page.left + depth, bottom - page.top - depth, width - height)
		const order = names.indexOf(readAround(key, "data-owner") || "")
		const outfit = readAround(key, "data-outfit")
		perch.outfit = Object.values(Outfit).find((name) => name === outfit) || Outfit.none
		perch.owner = order < 0 ? null : order
		return perch
	}

	return [...document.querySelectorAll("[data-perch]")].map(_read).filter(({ width }) => width > leastWidth)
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
		for (let i = 0, len = boxes.length; i < len; i++) {
			const { bottom, left, right, top, width } = boxes[i]
			if (width) walls.push({
				bottom: bottom - page.top,
				isPicture,
				left: left - page.left - wallMargin,
				right: right - page.left + wallMargin,
				top: top - page.top
			})
		}
	}

	const elements = document.querySelectorAll("a, button, canvas, img, input, textarea, [role='img']")
	for (let i = 0, len = elements.length; i < len; i++) {
		const element = elements[i]
		if (!layer.contains(element) && !element.matches("[data-see-through]"))
			_add(element.getClientRects(), element.matches("canvas, img, [role='img']"))
	}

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
 * @param element - The element
 * @param attribute - The name of the attribute
 * @returns Its value, or null if there is none
 */
function readAround(element: Element, attribute: string) {
	const holder = element.closest(`[${attribute}]`)
	return holder && holder.getAttribute(attribute)
}
