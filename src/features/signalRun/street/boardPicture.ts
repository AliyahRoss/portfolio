// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { createPicture } from "@/features/signalRun/models/surfaces"
import type { Dice } from "@/shared/helpers/dice"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const size = 1024 // In pixels.
const counts = { labels: 18, traces: 30, vias: 90 }
const letters = ["C", "J", "L", "Q", "R", "U"] as const
const traceGap = size / counts.traces

// The toes of a paw print: how far across and how far down, in pixels.
const toes = [[-14, -12], [-5, -19], [6, -19], [15, -12]] as const

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Draws the board: thin copper lines, holes and printed outlines. It repeats without a seam.
 *
 * @param dice - The dice
 * @returns The picture. Lighter parts also stand out a little.
 */
export function createBoardPicture(dice: Dice) {
	return createPicture(size, (pen) => {
		pen.fillStyle = "#9c9c9c"
		pen.fillRect(0, 0, size, size)
		pen.lineCap = "round"
		pen.lineJoin = "round"
		for (let i = 0; i < counts.traces; i++) drawTrace(pen, i)
		for (let i = 0; i < counts.vias; i++) drawVia(pen, dice.between(20, size - 20), dice.between(20, size - 20))
		for (let i = 0; i < counts.labels; i++) drawLabel(pen, dice)
		// Somebody walked here before it dried.
		for (let i = 0; i < 5; i++) drawPaw(pen, 560 + i % 2 * 44, 120 + i * 80)
	})
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param pen - Draws on the picture
 * @param dice - The dice
 */
function drawLabel(pen: CanvasRenderingContext2D, dice: Dice) {
	const x = dice.between(30, size - 170)
	const y = dice.between(40, size - 90)
	const width = dice.between(50, 120)
	pen.fillStyle = "#ffffff"
	pen.font = "700 24px Arial"
	pen.fillText(`${dice.pick(letters)}${Math.ceil(dice.between(0, 99))}`, x, y - 8)
	pen.lineWidth = 3
	pen.strokeStyle = "#ffffff"
	pen.strokeRect(x, y, width, 40)
	pen.fillStyle = "#e2e2e2"
	pen.fillRect(x + 7, y + 8, 14, 24)
	pen.fillRect(x + width - 21, y + 8, 14, 24)
}

/**
 * @param pen - Draws on the picture
 * @param x - The middle of the paw
 * @param y - The middle of the paw
 */
function drawPaw(pen: CanvasRenderingContext2D, x: number, y: number) {
	pen.fillStyle = "#6b6b6b"
	pen.beginPath()
	pen.ellipse(x, y, 13, 11, 0, 0, Math.PI * 2)
	pen.fill()
	for (let i = 0, len = toes.length; i < len; i++) drawSpot(pen, x + toes[i][0], y + toes[i][1], 5)
}

/**
 * @param pen - Draws on the picture
 * @param x - Its middle
 * @param y - Its middle
 * @param radius - How large it is
 */
function drawSpot(pen: CanvasRenderingContext2D, x: number, y: number, radius: number) {
	pen.beginPath()
	pen.arc(x, y, radius, 0, Math.PI * 2)
	pen.fill()
}

/**
 * @param pen - Draws on the picture
 * @param index - Which line it is
 */
function drawTrace(pen: CanvasRenderingContext2D, index: number) {
	const x = traceGap * (index + 0.5)
	const way = index % 4 < 2 ? 1 : -1
	const jog = way * traceGap * (index % 3)
	const bend = 200 + index % 5 * 50
	pen.beginPath()
	pen.moveTo(x, -10)
	pen.lineTo(x, bend)
	pen.lineTo(x + jog, bend + Math.abs(jog))
	pen.lineTo(x + jog, bend + 330)
	pen.lineTo(x, bend + 330 + Math.abs(jog))
	pen.lineTo(x, size + 10)
	pen.lineWidth = index % 5 ? 8 : 15
	pen.strokeStyle = "#5e5e5e"
	pen.stroke()
	pen.lineWidth = index % 5 ? 5 : 11
	pen.strokeStyle = index % 3 ? "#cfcfcf" : "#e2e2e2"
	pen.stroke()
}

/**
 * @param pen - Draws on the picture
 * @param x - Its middle
 * @param y - Its middle
 */
function drawVia(pen: CanvasRenderingContext2D, x: number, y: number) {
	pen.fillStyle = "#5e5e5e"
	drawSpot(pen, x, y, 11)
	pen.fillStyle = "#f4f4f4"
	drawSpot(pen, x, y, 9)
	pen.fillStyle = "#1c1c1c"
	drawSpot(pen, x, y, 4)
}
