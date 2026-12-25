"use client"

// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import Image from "next/image"
import { useEffect, useRef, useState } from "react"
import styles from "./Board.module.css"
import { partNotes } from "./boardProgram"
import { loadBoard } from "./loadBoard"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * A 3D model of the circuit board I wired for my operating system. It shows a picture until the model is ready,
 * and keeps the picture if the browser can't show 3D.
 *
 * @returns The board, with a line of text below it
 */
export function Board() {
	const [isVisible, setIsVisible] = useState(false)
	const [note, setNote] = useState<string>(partNotes.whole)
	const stage = useRef<HTMLDivElement>(null)

	useEffect(() => {
		const stopping = new AbortController()
		const events = { onNote: setNote, onVisible: setIsVisible, signal: stopping.signal }
		// Without 3D, the picture simply stays.
		if (stage.current) loadBoard(stage.current, events).catch(() => {})
		return () => stopping.abort()
	}, [])

	const text = isVisible ? note : "The board I wired for my operating system."

	return (
		<div className={styles.board}>
			<div className={styles.stage} ref={stage}>
				<Image
					alt="A red LaunchPad on a blue board with four lights, six buttons and hand-laid wires"
					className={styles.picture}
					fill
					hidden={isVisible}
					sizes="(max-width: 1239px) 620px, 424px"
					src="/board.webp"
				/>
			</div>
			<p aria-live="polite" className={styles.note}>{text}</p>
		</div>
	)
}
