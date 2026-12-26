// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { CanvasTexture, SRGBColorSpace } from "three"

// *********************************************************************************************************************
// Enums ***************************************************************************************************************
// *********************************************************************************************************************

// Everything that's printed on something. The values are the words themselves.
export enum Print {
	belly = "BELLY = TRAP",
	bus = "SNACK BUS",
	lap = "LAP SENSOR",
	lunch = "TREATS 2 GB",
	meow = "MEOW 16-BIT",
	nap = "NAP CTRL",
	pet = "DO NOT PET",
	purr = "PURR-555",
	whisker = "WHISKER I/O",
	zoomies = "ZOOMIES 9000",

	capacitor = "470 µF",
	cool = "KEEP COOL",
	crystal = "16.000 MHz",
	memory = "DDR-MEOW",
	voltage = "HIGH VOLTAGE",

	fanRoom = "FAN ROOM",
	mainBoard = "MAIN BOARD",
	memoryLane = "MEMORY LANE",
	powerSupply = "POWER SUPPLY",

	empty = "TOTALLY EMPTY",
	fragile = "FRAGILE",
	fits = "IF IT FITS, I SITS",
	kaneki = "KANEKI’S BOX",
	lady = "LADY’S BOX",
	muffin = "MUFFIN’S BOX",
	paw = "PAW",
	perishable = "PURRISHABLE",
	up = "↑ THIS WAY UP ↑",
	yarn = "NOT YARN"
}

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const columns = 2
const cell = { height: 64, width: 512 } // One print, in pixels.
const rows = 16
const font = { largest: 50, room: 480 }

// The beans of the paw: how far across, how far down, and how large, in pixels.
const beans = [
	[0, 11, 15],
	[-20, -5, 7],
	[-7, -15, 7],
	[7, -15, 7],
	[20, -5, 7]
] as const

export const printShape = cell.width / cell.height // How many times wider than tall a print is.

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @returns One picture with every print on it, in white
 */
export function createPrintPicture() {
	const canvas = document.createElement("canvas")
	canvas.width = columns * cell.width
	canvas.height = rows * cell.height
	const pen = canvas.getContext("2d")
	if (pen) drawPrints(pen)
	const picture = new CanvasTexture(canvas)
	picture.anisotropy = 8
	picture.colorSpace = SRGBColorSpace
	return picture
}

/**
 * @param print - The print
 * @returns Where it starts in the picture, and how large it is there, from 0 to 1
 */
export function findPrint(print: Print) {
	const index = Object.values(Print).indexOf(print)
	const row = Math.floor(index / columns)
	return { height: 1 / rows, left: index % columns / columns, low: 1 - (row + 1) / rows, width: 1 / columns }
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param pen - Draws on the picture
 * @param x - The middle of the paw
 * @param y - The middle of the paw
 */
function drawPaw(pen: CanvasRenderingContext2D, x: number, y: number) {
	for (let i = 0, len = beans.length; i < len; i++) {
		const [across, down, size] = beans[i]
		pen.beginPath()
		pen.arc(x + across, y + down, size, 0, Math.PI * 2)
		pen.fill()
	}
}

/**
 * @param pen - Draws on the picture
 */
function drawPrints(pen: CanvasRenderingContext2D) {
	const prints = Object.values(Print)
	pen.fillStyle = "#fff"
	pen.textAlign = "center"
	pen.textBaseline = "middle"
	for (let i = 0, len = prints.length; i < len; i++) {
		const x = (i % columns + 0.5) * cell.width
		const y = (Math.floor(i / columns) + 0.5) * cell.height
		if (prints[i] === Print.paw) drawPaw(pen, x, y)
		else drawWords(pen, prints[i], x, y)
	}
}

/**
 * Writes with the font of the site, as large as it fits.
 *
 * @param pen - Draws on the picture
 * @param words - What it says
 * @param x - The middle of the words
 * @param y - The middle of the words
 */
function drawWords(pen: CanvasRenderingContext2D, words: string, x: number, y: number) {
	const { fontFamily } = getComputedStyle(document.body)
	pen.font = `800 ${font.largest}px ${fontFamily}`
	const size = font.largest * Math.min(1, font.room / pen.measureText(words).width)
	pen.font = `800 ${size}px ${fontFamily}`
	pen.fillText(words, x, y + 3)
}
