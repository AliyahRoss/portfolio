"use client"

// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { usePathname } from "next/navigation"
import { cats, sharedSprites } from "@/features/cats/cat/cats"
import { CatFigure } from "@/features/cats/CatFigure/CatFigure"
import { createThings } from "@/features/cats/things/catThings"
import { createToys } from "@/features/cats/things/catToys"
import styles from "./CatLayer.module.css"
import { useCatStage } from "./useCatStage"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const ownPage = "/kitties" // Where the cats can be seen up close.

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
 * The cats that walk around. The pages don't know about them: the cats find places to sit by themselves, and they bring
 * their own bowls and toys.
 *
 * @returns The layer, which is empty until the cats arrive
 */
function WalkingCats() {
	const { layer, pet, toss } = useCatStage()

	return (
		<div aria-label="My kitties" className={styles.layer} ref={layer} role="region">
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
				<CatFigure key={name} name={name} onPet={() => pet(order)} sound={sound} />
			))}
			{createToys().map(({ name }, order) => (
				<button
					aria-label={`Toss the ${name}`}
					className={styles.toy}
					data-toy={name}
					hidden
					key={name}
					onClick={() => toss(order)}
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
