// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { useEffect, useState } from "react"
import { sharedSprites } from "@/features/cats/cat/cats"
import { pictureSize } from "@/features/cats/stage/catPicture"
import type { CatName } from "@/shared/cats/catName"
import { joinNames } from "@/shared/helpers/classNames"
import { Signal, listenFor, sendSignal } from "@/shared/site/signals"
import styles from "./CatFigure.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type CatFigureProps = {
	name: CatName
	onPet: () => void
	sound: string
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * One cat. Petting it makes hearts and a sound, and dragging picks it up. It starts hidden, and catStage.ts moves it
 * around.
 *
 * @param props - The cat's name, pictures and sound, and what else happens when it's petted
 * @returns The cat
 */
export function CatFigure({ name, onPet, sound }: CatFigureProps) {
	const [pets, setPets] = useState(0)
	const _answer = () => {
		setPets((count) => count + 1)
		onPet()
	}
	const _pet = () => {
		_answer()
		sendSignal(Signal.catPet, name)
	}

	useEffect(() => {
		const leaving = new AbortController()
		listenFor(Signal.catCall, _answer, leaving.signal)
		return () => leaving.abort()
	})

	return (
		<div className={styles.frame} data-cat={name} hidden>
			<canvas
				aria-hidden="true"
				className={styles.picture}
				data-picture
				height={pictureSize}
				width={pictureSize}
			/>
			<div aria-hidden="true" className={styles.mood}>
				<span className={styles.growl}>Grrrr</span>
				<span className={styles.hiss}>HSSSS!</span>
			</div>
			<i aria-hidden="true" className={styles.cap} style={{ backgroundImage: `url(${sharedSprites.cap})` }} />
			<i aria-hidden="true" className={joinNames(styles.heart, styles.love)} />
			<button aria-label={`Pet ${name}`} className={styles.button} onClick={_pet} type="button" />
			<div aria-live="polite">
				{pets > 0 && <p className={styles.sound} key={pets}>{sound}</p>}
			</div>
			{pets > 0 && (
				<div aria-hidden="true" key={pets}>
					<i className={styles.heart} />
					<i className={styles.heart} />
					<i className={styles.heart} />
				</div>
			)}
		</div>
	)
}
