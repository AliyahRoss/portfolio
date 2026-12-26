// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Act, Direction, type Cat } from "@/features/cats/cat/cat"
import { choosePose } from "@/features/cats/cat/catPoses"
import { feet, findPerch } from "@/features/cats/mind/catRules"
import { toyScale } from "@/features/cats/things/catToys"
import { ThingName, type Thing } from "@/features/cats/things/thing"
import { ToyState, type Toy } from "@/features/cats/things/toy"
import type { Fight, World } from "@/features/cats/world/world"
import { Outfit } from "@/shared/cats/outfit"
import { limit } from "@/shared/helpers/numbers"
import type { CatPicture } from "./catPicture"
import type { CatElements } from "./catStage"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

// The picture of a fight: how large it is compared to a cat's picture, and where the ground is in it.
const cloud = { frames: 8, framesPerSecond: 11, ground: 0.69, scale: 1.55 }
// How much the cloud shakes: its size, and its angle in degrees.
const cloudShake = { angle: 3, anglePace: 17, growth: 0.04, growthPace: 24 }
// The cloud pops up from this size and fades away, in seconds.
const cloudTiming = { fade: 0.25, pop: 0.18, smallest: 0.3 }

const emptyBowl = 3 // The last picture of the things.
const lastToy = 2 // The last picture of the toys.

const mirrored = "-1 1"
const mostLean = 50 // A climbing cat leans this many degrees at most.

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param cat - The cat
 * @param elements - Its page elements
 * @param drawing - Draws it
 * @param world - The page
 */
export function drawCat(cat: Cat, elements: CatElements, drawing: CatPicture, world: World) {
	const { button, frame } = elements
	const isDrawn = drawPicture(cat, elements, drawing, world)
	const isFighting = cat.act === Act.fight
	const isHeld = cat.act === Act.held
	const isMoving = Boolean(cat.jump) || cat.goal !== null || isFighting
	const isStanding = !cat.jump && !isHeld && !cat.isInNook
	const facing = cat.direction === Direction.left ? "left" : "right"
	const layer = isHeld ? "1" : "auto"
	const opacity = isFighting ? "0" : "1"
	const pointerEvents = isMoving ? "none" : "auto"
	const size = world.size * cat.scale
	frame.hidden = cat.isHidden || !isDrawn
	frame.dataset.facing = facing
	frame.dataset.mood = cat.act
	frame.dataset.wears = cat.outfit
	frame.toggleAttribute("data-held", isHeld)
	frame.toggleAttribute("data-standing", isStanding)
	frame.style.opacity = opacity
	frame.style.zIndex = layer
	placeElement(frame, cat.x - size / 2, cat.y - size * feet, size)
	// A moving cat lets clicks through to the page behind it.
	button.style.pointerEvents = pointerEvents
}

/**
 * Shows the cloud of dust around two fighting cats. It pops up, shakes and fades away.
 *
 * @param fight - The fight, if there is one
 * @param element - The cloud
 * @param world - The page
 */
export function drawFight(fight: Fight | null, element: HTMLElement, { now, size }: World) {
	element.hidden = !fight
	if (!fight) return
	const { cats: [first, second], end, start } = fight
	const column = Math.floor((now - start) * cloud.framesPerSecond) % cloud.frames
	const growth = limit((now - start) / cloudTiming.pop, cloudTiming.smallest, 1)
	const shake = 1 + Math.sin(now * cloudShake.growthPace) * cloudShake.growth
	const width = size * cloud.scale
	const x = (first.x + second.x) / 2 - width / 2
	const y = (first.y + second.y) / 2 - width * cloud.ground
	element.style.backgroundPosition = `${column / (cloud.frames - 1) * 100}% 0`
	element.style.opacity = String(limit((end - now) / cloudTiming.fade, 0, 1))
	element.style.rotate = `${Math.sin(now * cloudShake.anglePace) * cloudShake.angle}deg`
	element.style.scale = String(growth * shake)
	placeElement(element, x, y, width)
}

/**
 * Shows a bowl or the litter box in its place. Where the cats are hungry, the food is gone.
 *
 * @param thing - The thing
 * @param element - Its page element
 * @param column - Which picture it is
 * @param world - The page
 */
export function drawThing(thing: Thing, element: HTMLElement, column: number, world: World) {
	const perch = world.perches.find(({ key }) => key === thing.perch)
	element.hidden = !perch
	if (!perch) return
	const isEmpty = thing.name === ThingName.food && perch.outfit === Outfit.hungry
	const picture = isEmpty ? emptyBowl : column
	const width = world.size * thing.scale
	const x = perch.left + thing.share * perch.width - width / 2
	const y = perch.top - width * thing.ground
	element.style.backgroundPosition = `${picture / emptyBowl * 100}% 0`
	placeElement(element, x, y, width)
}

/**
 * @param toy - The toy
 * @param element - Its button
 * @param column - Which picture it is
 * @param world - The page
 */
export function drawToy(toy: Toy, element: HTMLElement, column: number, { size }: World) {
	const isMoving = toy.state === ToyState.flying || Math.abs(toy.vx) > 0
	const mirror = !toy.rolls && toy.vx < 0 ? mirrored : "none"
	const pointerEvents = isMoving && toy.state !== ToyState.held ? "none" : "auto"
	const width = size * toyScale
	element.hidden = toy.state === ToyState.away || toy.state === ToyState.lost
	element.style.backgroundPosition = `${column / lastToy * 100}% 0`
	element.style.pointerEvents = pointerEvents
	element.style.rotate = `${toy.angle.toFixed(1)}deg`
	placeElement(element, toy.x - width / 2, toy.y - toy.lift * size - width / 2, width)
	// A toy that stopped keeps facing the way it went
	if (toy.vx) element.style.scale = mirror
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param cat - The cat
 * @param elements - Its page elements
 * @param drawing - Draws it
 * @param world - The page
 * @returns Whether there's anything to see yet
 */
function drawPicture(cat: Cat, { outfits, picture, sprites }: CatElements, drawing: CatPicture, world: World) {
	const perch = findPerch(cat, world.perches)
	const clothes = outfits[cat.outfit] || sprites
	const nextClothes = (perch && outfits[perch.outfit]) || sprites
	const pose = choosePose(cat, world)
	const isDrawn = drawing.show(clothes, pose)
	const mirror = pose.isFlipped ? mirrored : "none"
	drawing.prepare(nextClothes)
	picture.dataset.picture = clothes
	picture.style.rotate = `${findLean(cat).toFixed(1)}deg`
	picture.style.scale = mirror
	return isDrawn
}

/**
 * Finds how far a climbing cat leans. Its head points up on the way down too, because cats climb down backward.
 *
 * @param cat - The cat
 * @returns The angle in degrees
 */
function findLean({ act, jump, x, y }: Cat) {
	if (act !== Act.climb || !jump) return 0
	const across = x - jump.from.x
	const down = y - jump.from.y
	if (!down) return 0
	return limit(Math.atan(-across / down) * 180 / Math.PI, -mostLean, mostLean)
}

/**
 * @param element - The element
 * @param x - Its left side
 * @param y - Its top
 * @param size - Its width and height
 */
function placeElement(element: HTMLElement, x: number, y: number, size: number) {
	element.style.height = `${size}px`
	element.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`
	element.style.width = `${size}px`
}
