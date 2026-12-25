"use client"

// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import Image from "next/image"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { Heading } from "@/components/core/Heading/Heading"
import { Panel } from "@/components/custom/layout/Panel/Panel"
import styles from "./Board.module.css"
import { BoardKeys } from "./BoardKeys"
import { loadBoard } from "./loadBoard"
import { PartPopup } from "./PartPopup"
import type { BoardControls, PartNote, Spot } from "./startBoard"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type BoardProps = {
	children: ReactNode
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * A 3D model of the circuit board I wired for my operating system. It turns, zooms and explains its parts. It shows a
 * picture until the model is ready, and keeps the picture if the browser can't show 3D.
 *
 * @param props - A few words about the board
 * @returns The board, with buttons beside it
 */
export function Board({ children }: BoardProps) {
	const [buttonSpots, setButtonSpots] = useState<readonly Spot[] | null>(null)
	const [controls, setControls] = useState<BoardControls | null>(null)
	const [isUsed, setIsUsed] = useState(false)
	const [part, setPart] = useState<PartNote | null>(null)
	const stage = useRef<HTMLDivElement>(null)

	useEffect(() => {
		const stopping = new AbortController()
		const { signal } = stopping
		const events = { onPart: setPart, onUse: () => setIsUsed(true), onVisible: setButtonSpots, signal }
		// Without 3D, the picture simply stays.
		if (stage.current) loadBoard(stage.current, events).then(setControls).catch(() => {})
		return () => stopping.abort()
	}, [])

	const _close = () => {
		setPart(null)
		if (controls) controls.focus()
	}
	const isVisible = buttonSpots !== null
	const hints = isUsed || !buttonSpots ? [] : buttonSpots

	return (
		<Panel as="section" color="night">
			<div className={styles.board}>
				<div className={styles.text}>
					<Heading level={2} size="section">The board I wired</Heading>
					<p>{children}</p>
					<BoardKeys controls={controls} />
				</div>
				<div className={styles.stage} ref={stage}>
					<Image
						alt="A red LaunchPad on a blue board with four lights, six buttons and hand-laid wires"
						className={styles.picture}
						fill
						hidden={isVisible}
						sizes="(max-width: 800px) 100vw, 780px"
						src="/board.webp"
					/>
					{hints.map(({ x, y }) => (
						<span className={styles.hint} key={x} style={{ left: `${x * 100}%`, top: `${y * 100}%` }} />
					))}
					{hints.length > 0 && <p className={styles.tip}>Drag to turn. Click a part to see what it does.</p>}
					<div aria-live="polite">{part && <PartPopup onClose={_close} part={part} />}</div>
				</div>
			</div>
		</Panel>
	)
}
