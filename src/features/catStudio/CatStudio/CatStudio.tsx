"use client"

// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { useEffect, useRef, useState, type ReactNode } from "react"
import { FilterBar } from "@/components/core/FilterBar/FilterBar"
import { MotionName, findMotion } from "@/features/catStudio/motions/catMotions"
import type { LiveStudio } from "@/features/catStudio/studio/liveStudio"
import { loadStudio } from "@/features/catStudio/studio/loadStudio"
import { CatName } from "@/shared/cats/catName"
import { catSounds } from "@/shared/cats/catSounds"
import styles from "./CatStudio.module.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const firstPoses: Readonly<Record<CatName, MotionName>> = {
	[CatName.kaneki]: MotionName.sit,
	[CatName.lady]: MotionName.sit,
	[CatName.muffin]: MotionName.sit
}
const problem = "This browser can’t show 3D, so the kitties stayed in their box."
const waiting = "Waking the kitties up…"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type CatStudioProps = {
	children: ReactNode
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * My cats in live 3D, one at a time. They turn, zoom, take poses and like to be petted. Everything fits on one screen.
 *
 * @param props - The title of the page, which goes beside the cat
 * @returns The cat, with its buttons
 */
export function CatStudio({ children }: CatStudioProps) {
	const [choice, setChoice] = useState(CatName.kaneki)
	const [studio, setStudio] = useState<LiveStudio | null>(null)
	const [note, setNote] = useState(waiting)
	const [poses, setPoses] = useState(firstPoses)
	const stage = useRef<HTMLDivElement>(null)

	useEffect(() => {
		const leaving = new AbortController()
		const { signal } = leaving
		const _onPet = (name: CatName) => setNote(`${name}: ${catSounds[name]}`)
		const _onReady = (ready: LiveStudio | null) => {
			if (!ready) return
			setStudio(ready)
			setNote(findMotion(MotionName.sit).note)
		}
		if (stage.current)
			loadStudio(stage.current, { onPet: _onPet, signal }).then(_onReady, () => setNote(problem))
		return () => leaving.abort()
	}, [])

	const _choose = (name: CatName) => {
		if (!studio) return
		studio.show(name)
		setChoice(name)
		setNote(findMotion(poses[name]).note)
	}
	const _play = (motion: MotionName) => {
		if (!studio) return
		studio.play(motion)
		setNote(findMotion(motion).note)
		setPoses({ ...poses, [choice]: motion })
	}

	return (
		<div className={styles.studio}>
			{children}
			<div className={styles.show}>
				<FilterBar label="Which kitty" onChange={_choose} options={Object.values(CatName)} selected={choice} />
				<div className={styles.stage} ref={stage} />
				<p aria-live="polite" className={styles.note}>{note}</p>
			</div>
			<div className={styles.poses}>
				<FilterBar label="Pose" onChange={_play} options={Object.values(MotionName)} selected={poses[choice]} />
			</div>
		</div>
	)
}
