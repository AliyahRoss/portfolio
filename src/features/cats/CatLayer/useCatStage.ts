// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { useEffect, useRef } from "react"
import { cats, sharedSprites } from "@/features/cats/cat/cats"
import { newCatStage, type CatElements, type CatStage, type LayerElements } from "@/features/cats/stage/catStage"
import { loadPictures } from "@/features/cats/stage/loadPictures"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Brings the cats to life once their pictures are loaded, and stops them when the layer goes away.
 *
 * @returns The layer to connect, and what to do when the visitor pets a cat or tosses a toy
 */
export function useCatStage() {
	const stage = useRef<CatStage>(null)
	const layer = useRef<HTMLDivElement>(null)

	useEffect(() => {
		let hasLeft = false
		const _start = () => {
			const elements = layer.current && findElements(layer.current)
			if (hasLeft || !layer.current || !elements) return
			stage.current = newCatStage(layer.current, elements)
			stage.current.start()
		}
		// If the pictures can't load, the page is simply without cats.
		const own = cats.map(({ outfits, sprites }) => [sprites, ...Object.values(outfits)]).flat()
		loadPictures(own, Object.values(sharedSprites)).then(_start, () => {})
		return () => {
			hasLeft = true
			if (stage.current) stage.current.stop()
			stage.current = null
		}
	}, [])

	const _pet = (order: number) => {
		if (stage.current) stage.current.pet(order)
	}

	const _toss = (order: number) => {
		if (stage.current) stage.current.toss(order)
	}

	return { layer, pet: _pet, toss: _toss }
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param layer - The layer the cats are in
 * @returns The elements, or null if something is missing
 */
function findElements(layer: HTMLElement): LayerElements | null {
	const cloud = layer.querySelector<HTMLElement>("[data-cloud]")
	const found: CatElements[] = []
	for (let i = 0, len = cats.length; i < len; i++) {
		const { name, outfits, sprites, traits } = cats[i]
		const frame = layer.querySelector<HTMLElement>(`[data-cat="${name}"]`)
		if (!frame) continue
		const button = frame.querySelector("button")
		const picture = frame.querySelector("canvas")
		if (button && picture) found.push({ button, frame, outfits, picture, sprites, traits })
	}
	if (!cloud) return null
	return {
		cats: found,
		cloud,
		things: [...layer.querySelectorAll<HTMLElement>("[data-thing]")],
		toys: [...layer.querySelectorAll<HTMLElement>("[data-toy]")]
	}
}
