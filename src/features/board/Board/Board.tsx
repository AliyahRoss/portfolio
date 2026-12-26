"use client"

// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import Image from "next/image"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { Heading } from "@/components/core/Heading/Heading"
import { HeadingSize } from "@/components/core/Heading/headingSize"
import { Panel } from "@/components/custom/layout/Panel/Panel"
import { BoardKeys } from "@/features/board/BoardKeys/BoardKeys"
import { BoardNote } from "@/features/board/BoardNote/BoardNote"
import type { PartNote } from "@/features/board/parts/boardParts"
import type { BoardSpot, LiveBoard } from "@/features/board/view/liveBoard"
import { loadBoard } from "@/features/board/view/loadBoard"
import { Outfit } from "@/shared/cats/outfit"
import { PanelColor } from "@/shared/projects/projectKinds"
import styles from "./Board.module.css"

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
 * A 3D model of the board I built to prove that my operating system works. It turns, zooms and explains its parts. It
 * shows a picture until the model is ready, and keeps the picture if the browser can't show 3D.
 *
 * @param props - A few words about the board
 * @returns The board, with its buttons beside it
 */
export function Board({ children }: BoardProps) {
	const [buttonSpots, setButtonSpots] = useState<readonly BoardSpot[] | null>(null)
	const [board, setBoard] = useState<LiveBoard | null>(null)
	const [isUsed, setIsUsed] = useState(false)
	const [part, setPart] = useState<PartNote | null>(null)
	const stage = useRef<HTMLDivElement>(null)

	useEffect(() => {
		const stopping = new AbortController()
		const { signal } = stopping
		const events = { onPart: setPart, onUse: () => setIsUsed(true), onVisible: setButtonSpots, signal }
		// Without 3D, the picture simply stays.
		if (stage.current) loadBoard(stage.current, events).then(setBoard).catch(() => {})
		return () => stopping.abort()
	}, [])

	const isVisible = buttonSpots !== null
	const hints = isUsed || !buttonSpots ? [] : buttonSpots

	return (
		<Panel as="section" color={PanelColor.night} outfit={Outfit.scholar}>
			<div className={styles.board}>
				<div className={styles.show}>
					<div className={styles.stage} ref={stage}>
						<Image
							alt="A red LaunchPad on a blue board with lights, six buttons and hand-laid wires"
							className={styles.picture}
							fill
							hidden={isVisible}
							sizes="(max-width: 1000px) 100vw, 35vw"
							src="/board.webp"
						/>
						{hints.map(({ x, y }) => (
							<span className={styles.hint} key={x} style={{ left: `${x * 100}%`, top: `${y * 100}%` }} />
						))}
					</div>
					<BoardNote part={part} />
				</div>
				<div className={styles.text}>
					<Heading level={2} size={HeadingSize.section}>Proof of concept</Heading>
					<p>{children}</p>
					<BoardKeys board={board} />
				</div>
			</div>
		</Panel>
	)
}
