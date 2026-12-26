// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import {
	CanvasTexture,
	MeshBasicMaterial,
	MeshStandardMaterial,
	RepeatWrapping,
	SRGBColorSpace,
	type Material
} from "three"
import type { Dice } from "@/shared/helpers/dice"
import { createPrintPicture } from "./prints"

// *********************************************************************************************************************
// Enums ***************************************************************************************************************
// *********************************************************************************************************************

// What something is made of.
export enum Surface {
	cardboard = "cardboard",
	glow = "glow",
	metal = "metal",
	plastic = "plastic",
	print = "print",
	shade = "shade", // The soft dark spot under something that stands on the board.
	track = "track" // The copper of the road. It shines less than other metal, so it never blinds anyone.
}

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const pictureSize = 512 // In pixels.
const cardboardMarks = { fibers: 2600, ridges: 64 }
const plasticMarks = { grains: 26000, scratches: 70 }

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

export type Surfaces = Readonly<Record<Surface, Material>>

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param size - How wide and tall it is, in pixels
 * @param draw - Draws the picture
 * @returns A picture that repeats
 */
export function createPicture(size: number, draw: (pen: CanvasRenderingContext2D) => void) {
	const canvas = document.createElement("canvas")
	canvas.width = size
	canvas.height = size
	const pen = canvas.getContext("2d")
	if (pen) draw(pen)
	const picture = new CanvasTexture(canvas)
	picture.anisotropy = 8
	picture.colorSpace = SRGBColorSpace
	picture.wrapS = RepeatWrapping
	picture.wrapT = RepeatWrapping
	return picture
}

/**
 * @param dice - The dice, for scratches and fibers
 * @returns Every surface. All shapes share them, which keeps the game fast.
 */
export function createSurfaces(dice: Dice): Surfaces {
	const cardboard = createPicture(pictureSize, (pen) => drawCardboard(pen, dice))
	const plastic = createPicture(pictureSize, (pen) => drawPlastic(pen, dice))
	const brushed = createPicture(pictureSize, (pen) => drawBrushed(pen, dice))
	return {
		...createFlatSurfaces(),
		[Surface.cardboard]: new MeshStandardMaterial({
			bumpMap: cardboard,
			bumpScale: 1.6,
			map: cardboard,
			roughness: 0.92,
			vertexColors: true
		}),
		[Surface.metal]: new MeshStandardMaterial({
			map: brushed,
			metalness: 0.9,
			roughness: 0.42,
			roughnessMap: brushed,
			vertexColors: true
		}),
		[Surface.plastic]: new MeshStandardMaterial({
			bumpMap: plastic,
			bumpScale: 0.9,
			map: plastic,
			metalness: 0.05,
			roughness: 0.62,
			roughnessMap: plastic,
			vertexColors: true
		}),
		[Surface.track]: new MeshStandardMaterial({
			map: brushed,
			metalness: 0.35,
			roughness: 0.85,
			vertexColors: true
		})
	}
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @returns The surfaces that light and shadow don't change
 */
function createFlatSurfaces() {
	return {
		[Surface.glow]: new MeshBasicMaterial({ toneMapped: false, vertexColors: true }),
		[Surface.print]: new MeshBasicMaterial({
			depthWrite: false,
			map: createPrintPicture(),
			polygonOffset: true,
			polygonOffsetFactor: -2,
			transparent: true,
			vertexColors: true
		}),
		[Surface.shade]: new MeshBasicMaterial({
			color: "#05060f",
			depthWrite: false,
			map: createPicture(128, drawShade),
			opacity: 0.62,
			polygonOffset: true,
			polygonOffsetFactor: -1,
			transparent: true
		})
	}
}

/**
 * @param pen - Draws on the picture
 * @param dice - The dice
 */
function drawBrushed(pen: CanvasRenderingContext2D, dice: Dice) {
	fill(pen, "#e6e6e6")
	for (let i = 0; i < 900; i++) {
		pen.fillStyle = dice.isLucky(0.5) ? "rgba(255,255,255,.28)" : "rgba(120,120,120,.16)"
		pen.fillRect(dice.between(-200, pictureSize), dice.between(0, pictureSize), dice.between(60, 420), 1)
	}
}

/**
 * @param pen - Draws on the picture
 * @param dice - The dice
 */
function drawCardboard(pen: CanvasRenderingContext2D, dice: Dice) {
	fill(pen, "#ececec")
	const ridge = pictureSize / cardboardMarks.ridges
	for (let i = 0; i < cardboardMarks.ridges; i++) {
		pen.fillStyle = "rgba(90,60,30,.13)"
		pen.fillRect(i * ridge, 0, ridge * 0.42, pictureSize)
	}
	for (let i = 0; i < cardboardMarks.fibers; i++) {
		pen.fillStyle = dice.isLucky(0.5) ? "rgba(255,255,255,.3)" : "rgba(80,50,20,.16)"
		pen.fillRect(dice.between(0, pictureSize), dice.between(0, pictureSize), dice.between(2, 12), 1.4)
	}
}

/**
 * @param pen - Draws on the picture
 * @param dice - The dice
 */
function drawPlastic(pen: CanvasRenderingContext2D, dice: Dice) {
	fill(pen, "#e4e4e4")
	for (let i = 0; i < plasticMarks.grains; i++) {
		pen.fillStyle = dice.isLucky(0.5) ? "rgba(255,255,255,.24)" : "rgba(60,60,60,.15)"
		pen.fillRect(dice.between(0, pictureSize), dice.between(0, pictureSize), 2, 2)
	}
	pen.lineWidth = 1
	for (let i = 0; i < plasticMarks.scratches; i++) {
		const x = dice.between(0, pictureSize)
		const y = dice.between(0, pictureSize)
		pen.strokeStyle = "rgba(255,255,255,.3)"
		pen.beginPath()
		pen.moveTo(x, y)
		pen.lineTo(x + dice.between(-50, 50), y + dice.between(-18, 18))
		pen.stroke()
	}
}

/**
 * @param pen - Draws on the picture
 */
function drawShade(pen: CanvasRenderingContext2D) {
	const { height, width } = pen.canvas
	pen.filter = `blur(${width * 0.09}px)`
	pen.fillStyle = "#fff"
	pen.fillRect(width * 0.2, height * 0.2, width * 0.6, height * 0.6)
}

/**
 * @param pen - Draws on the picture
 * @param color - The color of the whole picture
 */
function fill(pen: CanvasRenderingContext2D, color: string) {
	pen.fillStyle = color
	pen.fillRect(0, 0, pen.canvas.width, pen.canvas.height)
}
