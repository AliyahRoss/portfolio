// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { AdditiveBlending, CanvasTexture, Sprite, SpriteMaterial } from "three"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const size = 128 // In pixels.
let picture: CanvasTexture | null = null // Every glow uses the same picture.

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param color - Its color
 * @param width - How wide it is
 * @param strength - How bright it is, from 0 to 1
 * @returns A soft glow
 */
export function createHalo(color: string, width: number, strength: number) {
	if (!picture) picture = drawGlow()
	const halo = new Sprite(new SpriteMaterial({
		blending: AdditiveBlending,
		color,
		depthWrite: false,
		map: picture,
		opacity: strength,
		toneMapped: false,
		transparent: true
	}))
	halo.scale.setScalar(width)
	return halo
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @returns A white spot that fades out
 */
function drawGlow() {
	const canvas = document.createElement("canvas")
	canvas.width = size
	canvas.height = size
	const pen = canvas.getContext("2d")
	if (!pen) return new CanvasTexture(canvas)
	const glow = pen.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
	glow.addColorStop(0, "rgba(255,255,255,1)")
	glow.addColorStop(0.25, "rgba(255,255,255,.45)")
	glow.addColorStop(1, "rgba(255,255,255,0)")
	pen.fillStyle = glow
	pen.fillRect(0, 0, size, size)
	return new CanvasTexture(canvas)
}
