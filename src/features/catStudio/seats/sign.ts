// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace } from "three"
import type { CatName } from "@/shared/cats/catName"
import type { Spot } from "@/shared/models/voxels"
import { seatFonts } from "./seatFonts"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const drawing = { height: 192, outline: 16, width: 640 } // The size of the drawing with the name, in pixels.

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type Sign = {
	at: Spot
	color: string
	edge: string
	size: number // How large the letters are on the drawing, in pixels.
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Creates a sign with a cat's name. Only the letters show.
 *
 * @param name - The cat
 * @param sign - What the sign looks like
 * @returns The sign
 */
export function createSign(name: CatName, { at, color, edge, size }: Sign) {
	const { height, outline, width } = drawing
	const canvas = document.createElement("canvas")
	const paper = canvas.getContext("2d")
	canvas.height = height
	canvas.width = width
	if (paper) {
		paper.fillStyle = color
		paper.font = `400 ${size}px ${seatFonts[name]}`
		paper.lineJoin = "round"
		paper.lineWidth = outline
		paper.strokeStyle = edge
		paper.textAlign = "center"
		paper.textBaseline = "middle"
		paper.strokeText(name, width / 2, height / 2)
		paper.fillText(name, width / 2, height / 2)
	}
	const map = new CanvasTexture(canvas)
	map.anisotropy = 8
	map.colorSpace = SRGBColorSpace
	const sign = new Mesh(new PlaneGeometry(26, 7.8), new MeshBasicMaterial({ map, transparent: true }))
	sign.position.set(...at)
	return sign
}
