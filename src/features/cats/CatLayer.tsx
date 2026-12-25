"use client"

// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { useEffect, useRef } from "react"
import { CatFigure } from "./CatFigure"
import styles from "./CatLayer.module.css"
import { cats } from "./cats"
import { loadPictures } from "./loadPictures"
import { startCats, type CatControls, type CatElements } from "./startCats"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * My cats, on top of every page. The pages don't know about them: the cats find places to sit by themselves.
 *
 * @returns The layer, which is empty until the cats arrive
 */
export function CatLayer() {
	const controls = useRef<CatControls>(null)
	const layer = useRef<HTMLDivElement>(null)

	useEffect(() => {
		let hasLeft = false
		const _start = () => {
			if (hasLeft || !layer.current) return
			controls.current = startCats(layer.current, findElements(layer.current))
		}
		// If the pictures can't load, the page is simply without cats.
		loadPictures(cats.map((cat) => cat.sprites)).then(_start, () => {})
		return () => {
			hasLeft = true
			if (controls.current) controls.current.stop()
			controls.current = null
		}
	}, [])

	const _pet = (order: number) => {
		if (controls.current) controls.current.pet(order)
	}

	return (
		<div aria-label="My cats" className={styles.layer} ref={layer} role="group">
			{cats.map(({ name, sound, sprites }, order) => (
				<CatFigure key={name} name={name} onPet={() => _pet(order)} sound={sound} sprites={sprites} />
			))}
		</div>
	)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Finds the elements that make up each cat.
 *
 * @param layer - The layer the cats are in
 * @returns The elements for each cat, in order
 */
function findElements(layer: HTMLElement): CatElements[] {
	const elements: CatElements[] = []
	for (const { hasLongTail, name } of cats) {
		const frame = layer.querySelector<HTMLElement>(`[data-cat="${name}"]`)
		if (!frame) continue
		const button = frame.querySelector("button")
		const picture = frame.querySelector<HTMLElement>("[data-picture]")
		if (button && picture) elements.push({ button, frame, hasLongTail, picture })
	}
	return elements
}
