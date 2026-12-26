"use client"

// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { useEffect, useRef, useState, type ReactNode } from "react"
import { FilterBar } from "@/components/core/FilterBar/FilterBar"
import { catSounds } from "@/shared/catSounds"
import { catLooks, type CatName } from "./catLooks"
import { findMotion, motions, type MotionName } from "./catMotions"
import styles from "./CatStudio.module.css"
import { loadStudio } from "./loadStudio"
import type { StudioControls } from "./startStudio"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const names = catLooks.map(({ name }) => name)
const motionNames = Object.keys(motions) as MotionName[]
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
	const [choice, setChoice] = useState<CatName>("Kaneki")
	const [controls, setControls] = useState<StudioControls | null>(null)
	const [note, setNote] = useState(waiting)
	const [poses, setPoses] = useState<Record<CatName, MotionName>>({ Kaneki: "Sit", Lady: "Sit", Muffin: "Sit" })
	const stage = useRef<HTMLDivElement>(null)

	useEffect(() => {
		const leaving = new AbortController()
		const { signal } = leaving
		const _onPet = (name: CatName) => setNote(`${name}: ${catSounds[name]}`)
		const _onReady = (ready: StudioControls | null) => {
			if (!ready) return
			setControls(ready)
			setNote(findMotion("Sit").note)
		}
		if (stage.current)
			loadStudio(stage.current, { onPet: _onPet, signal }).then(_onReady, () => setNote(problem))
		return () => leaving.abort()
	}, [])

	const _choose = (name: CatName) => {
		if (!controls) return
		controls.show(name)
		setChoice(name)
		setNote(findMotion(poses[name]).note)
	}
	const _play = (motion: MotionName) => {
		if (!controls) return
		controls.play(motion)
		setNote(findMotion(motion).note)
		setPoses({ ...poses, [choice]: motion })
	}

	return (
		<div className={styles.studio}>
			{children}
			<div className={styles.show}>
				<FilterBar label="Which kitty" onChange={_choose} options={names} selected={choice} />
				<div className={styles.stage} ref={stage} />
				<p aria-live="polite" className={styles.note}>{note}</p>
			</div>
			<div className={styles.poses}>
				<FilterBar label="Pose" onChange={_play} options={motionNames} selected={poses[choice]} />
			</div>
		</div>
	)
}
