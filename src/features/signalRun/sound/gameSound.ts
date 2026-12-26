// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { Place } from "@/features/signalRun/road/places"
import { CatName } from "@/shared/cats/catName"
import { effects, type Effect } from "./effects"
import { newSong } from "./song"
import { newSpeaker } from "./speaker"
import { findPitch } from "./tones"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const climb = [12, 14, 16, 19, 21, 24, 26, 28] as const // The melody that goes up while bits are collected.
const meowDelay = 0.13 // The second half of a meow starts this much later, in seconds.
const voices: Readonly<Record<CatName, number>> = { // In hertz.
	[CatName.kaneki]: 330,
	[CatName.lady]: 420,
	[CatName.muffin]: 620
}

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Everything there is to hear.
export class GameSound {
	private readonly speaker = newSpeaker()
	private readonly song = newSong(this.speaker)

	close() {
		this.speaker.close()
	}

	/**
	 * @param name - The kitty that meows
	 */
	meow(name: CatName) {
		const { speaker } = this
		const low = voices[name]
		const high = low * 1.7
		speaker.play({ from: low, length: 0.14, to: high, volume: 0.035, wave: "sawtooth" }, 0)
		speaker.play({ from: high, length: 0.3, to: low * 0.9, volume: 0.035, wave: "sawtooth" }, meowDelay)
	}

	/**
	 * @param effect - The sound
	 */
	play(effect: Effect) {
		const { gap, tones } = effects[effect]
		for (let i = 0, len = tones.length; i < len; i++) this.speaker.play(tones[i], i * gap)
	}

	/**
	 * @param count - How many bits there are now. Each one sounds a little higher.
	 */
	playBit(count: number) {
		const pitch = findPitch(climb[count % climb.length]) * 2
		this.speaker.play({ from: pitch, length: 0.09, to: pitch, volume: 0.022, wave: "square" }, 0)
	}

	// Has to be called for every picture while the song plays.
	playSong() {
		this.song.play()
	}

	/**
	 * @param place - Whose melody to play
	 */
	setPlace(place: Place) {
		this.song.place = place
	}

	/**
	 * @returns Whether it's on now
	 */
	toggle() {
		return this.speaker.toggle()
	}
}

/**
 * @returns The sound, turned off
 */
export function newGameSound() {
	return new GameSound()
}
