// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { AttackKind, type Attack } from "@/features/signalRun/attacks/attack"
import { findPlace } from "@/features/signalRun/road/places"
import { Count, type Goal } from "@/features/signalRun/rules/goals"
import { News, type Message } from "@/features/signalRun/rules/news"
import type { Run } from "@/features/signalRun/rules/run"
import { Effect } from "@/features/signalRun/sound/effects"
import type { GameSound } from "@/features/signalRun/sound/gameSound"
import type { Thing } from "@/features/signalRun/things/thing"
import { ThingKind } from "@/features/signalRun/things/thingKind"
import type { Dice } from "@/shared/helpers/dice"
import { ShoutTone, type LiveState } from "./gameState"
import { describePrize, hints, listPraises, missingBits, missingYarn, warnOf, type Hint } from "./words"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const noteTime = 3 // In seconds.
const shoutTime = 1.1

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Puts everything that happens into words and sounds.
export class Announcer {
	private lastID = 0
	private noteLeft = 0 // In seconds.
	private readonly seenHints = new Set<Hint>()
	private shoutLeft = 0

	constructor(
		private readonly dice: Dice,
		private readonly isPhone: boolean,
		private readonly sound: GameSound,
		private readonly state: LiveState
	) {}

	/**
	 * @param goal - A goal that was just finished
	 */
	celebrate({ text }: Goal) {
		this.note(`Goal done: ${text}`)
		this.sound.play(Effect.goal)
	}

	/**
	 * @param message - What just happened
	 * @param run - The run
	 */
	hear({ attack, news, points = 0, thing }: Message, run: Run) {
		const { sound } = this
		switch (news) {
			case News.attackHeard: this.warn(attack); break
			case News.attackLanded: sound.play(Effect.thud); break
			case News.attackMissed: this.praise(attack, points); break
			case News.attackZoomed: this.cheer(`Zoom! +${points}`); break
			case News.bitTaken: sound.playBit(run.score.tally[Count.bits]); break
			case News.closeCall: this.cheer(`So close! +${points}`); break
			case News.dashed: this.shout("Dash!", ShoutTone.good); sound.play(Effect.dash); break
			case News.dashMissing: this.shout(missingBits, ShoutTone.small); break
			case News.dashReady: this.hint(hints.dash); break
			case News.ducked: sound.play(Effect.duck); break
			case News.gateSeen: this.warnOfGate(); break
			case News.hurt: sound.play(Effect.bad); break
			case News.jumped: sound.play(Effect.jump); break
			case News.moved: sound.play(Effect.step); break
			case News.placeReached: sound.setPlace(findPlace(run.far)); break
			case News.prizeTaken: this.showPrize(thing); break
			case News.saved: this.shout("Saved by the shield", ShoutTone.good); break
			case News.stopped: sound.play(Effect.end); break
			case News.streakGrew: this.shout(`×${points} streak`, ShoutTone.small); break
			case News.yarnMissing: this.shout(missingYarn, ShoutTone.small); break
			case News.yarnRolled: this.shout("Go get it!", ShoutTone.good); sound.play(Effect.yarn); break
		}
	}

	/**
	 * @param text - What to say at the top of the screen
	 * @param tone - How loud it is
	 */
	shout(text: string, tone: ShoutTone) {
		this.shoutLeft = shoutTime
		this.state.change({ shout: { id: this.createID(), text, tone } })
	}

	/**
	 * Takes old messages away.
	 *
	 * @param passed - The time since the last picture, in seconds
	 */
	step(passed: number) {
		this.noteLeft -= passed
		this.shoutLeft -= passed
		if (this.noteLeft <= 0) this.state.change({ note: null })
		if (this.shoutLeft <= 0) this.state.change({ shout: null })
	}

	/**
	 * @param text - Something nice
	 */
	private cheer(text: string) {
		this.shout(text, ShoutTone.good)
		this.sound.play(Effect.good)
	}

	/**
	 * @returns The number of a new message
	 */
	private createID() {
		this.lastID++
		return this.lastID
	}

	/**
	 * @param hint - How to use something. It's only said the first time.
	 */
	private hint(hint: Hint) {
		const text = this.isPhone ? hint.touch : hint.keys
		if (this.isNew(hint)) this.note(text)
	}

	/**
	 * @param hint - Something to explain
	 * @returns Whether it's the first time
	 */
	private isNew(hint: Hint) {
		const { seenHints } = this
		if (seenHints.has(hint)) return false
		seenHints.add(hint)
		return true
	}

	/**
	 * @param text - What to say at the bottom of the screen
	 */
	private note(text: string) {
		this.noteLeft = noteTime
		this.state.change({ note: { id: this.createID(), text } })
	}

	/**
	 * @param attack - The attack that missed
	 * @param points - What it was worth
	 */
	private praise(attack: Attack | undefined, points: number) {
		if (attack) this.cheer(`${this.dice.pick(listPraises(attack.kind))} +${points}`)
	}

	/**
	 * @param thing - The prize
	 */
	private showPrize(thing: Thing | undefined) {
		if (!thing) return
		this.cheer(describePrize(thing.kind))
		if (thing.kind === ThingKind.yarn) this.hint(hints.yarn)
	}

	/**
	 * @param attack - The attack that's coming
	 */
	private warn(attack: Attack | undefined) {
		if (!attack) return
		this.shout(warnOf(attack.kind), ShoutTone.warning)
		if (attack.kind !== AttackKind.push) this.sound.meow(attack.kitty)
	}

	private warnOfGate() {
		if (this.isNew(hints.gate)) this.shout(hints.gate.keys, ShoutTone.warning)
	}
}

/**
 * @param dice - The dice
 * @param isPhone - Whether to talk about fingers and not about keys
 * @param sound - What to play it on
 * @param state - Where to write it
 * @returns The announcer
 */
export function newAnnouncer(dice: Dice, isPhone: boolean, sound: GameSound, state: LiveState) {
	return new Announcer(dice, isPhone, sound, state)
}
