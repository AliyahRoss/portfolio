"use client"

// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { usePathname } from "next/navigation"
import { useEffect, useRef } from "react"
import { CatFigure } from "./CatFigure"
import styles from "./CatLayer.module.css"
import { cats, sharedSprites } from "./cats"
import { loadPictures } from "./loadPictures"
import { createThings } from "./catThings"
import { createToys } from "./catToys"
import { startCats, type CatControls, type CatElements, type LayerElements } from "./startCats"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
/** Where the cats can be seen up close. */
const ownPage = "/kitties"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * My cats, on top of every page but their own, where they already are.
 *
 * @returns The cats, or nothing
 */
export function CatLayer() {
	const pathname = usePathname()
	if (pathname === ownPage) return null
	return <WalkingCats />
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Finds the elements that startCats moves around.
 *
 * @param layer - The layer the cats are in
 * @returns The elements, or null if something is missing
 */
function findElements(layer: HTMLElement): LayerElements | null {
	const cloud = layer.querySelector<HTMLElement>("[data-cloud]")
	const found: CatElements[] = []
	for (const { name, outfits, sprites, traits } of cats) {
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

/**
 * The cats that walk around. The pages don't know about them: the cats find places to sit by themselves, and they bring
 * their own bowls and toys.
 *
 * @returns The layer, which is empty until the cats arrive
 */
function WalkingCats() {
	const controls = useRef<CatControls>(null)
	const layer = useRef<HTMLDivElement>(null)

	useEffect(() => {
		let hasLeft = false
		const _start = () => {
			const elements = layer.current && findElements(layer.current)
			if (hasLeft || !layer.current || !elements) return
			controls.current = startCats(layer.current, elements)
		}
		// If the pictures can't load, the page is simply without cats.
		const own = cats.map(({ outfits, sprites }) => [sprites, ...Object.values(outfits)]).flat()
		loadPictures(own, Object.values(sharedSprites)).then(_start, () => {})
		return () => {
			hasLeft = true
			if (controls.current) controls.current.stop()
			controls.current = null
		}
	}, [])

	const _pet = (order: number) => {
		if (controls.current) controls.current.pet(order)
	}

	const _toss = (order: number) => {
		if (controls.current) controls.current.toss(order)
	}

	return (
		<div aria-label="My kitties" className={styles.layer} ref={layer} role="group">
			{createThings().map(({ name }) => (
				<div
					aria-hidden="true"
					className={styles.thing}
					data-thing={name}
					hidden
					key={name}
					style={{ backgroundImage: `url(${sharedSprites.things})` }}
				/>
			))}
			{cats.map(({ name, sound }, order) => (
				<CatFigure key={name} name={name} onPet={() => _pet(order)} sound={sound} />
			))}
			{createToys().map(({ name }, order) => (
				<button
					aria-label={`Toss the ${name}`}
					className={styles.toy}
					data-toy={name}
					hidden
					key={name}
					onClick={() => _toss(order)}
					style={{ backgroundImage: `url(${sharedSprites.toys})` }}
					type="button"
				/>
			))}
			<div
				aria-hidden="true"
				className={styles.cloud}
				data-cloud
				hidden
				style={{ backgroundImage: `url(${sharedSprites.fight})` }}
			/>
		</div>
	)
}
