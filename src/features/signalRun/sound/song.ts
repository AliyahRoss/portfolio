// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Place } from "@/features/signalRun/road/places"
import type { Speaker } from "./speaker"
import { findPitch, type Tone } from "./tones"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const beatLength = 0.118 // In seconds.
const beatsPerBar = 16
const planAhead = 0.3 // The song is planned this far ahead, in seconds, so a slow picture doesn't interrupt it.
const startDelay = 0.05 // In seconds.

const melodyBeats: readonly number[] = [0, 3, 6, 8, 11, 14] // When a note of the melody plays, in each bar.
const melodies: Readonly<Record<Place, Melody>> = {
	[Place.fanRoom]: { chords: [5, 0, -3, -5], notes: [16, 19, 24, 21, 19, 16] },
	[Place.mainBoard]: { chords: [0, -4, 3, -2], notes: [12, 16, 19, 16, 19, 21] },
	[Place.memoryLane]: { chords: [0, 3, -4, -5], notes: [24, 19, 21, 16, 19, 12] },
	[Place.powerSupply]: { chords: [-3, -5, 0, 2], notes: [12, 15, 12, 19, 17, 12] }
}

const drum: Tone = { from: 110, length: 0.12, to: 40, volume: 0.16, wave: "sine" }
const tick: Tone = { from: 900, length: 0.05, to: 200, volume: 0.012, wave: "square" }

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// The music. Every place on the board has its own melody.
export class Song {
	place = Place.mainBoard

	private beat = 0
	private nextBeat = 0 // When it plays, in the time of the speaker.

	constructor(
		private readonly speaker: Speaker
	) {}

	// Plans the next few beats. This has to happen again and again while the song plays.
	play() {
		const now = this.speaker.getTime()
		if (now === null) return
		if (this.nextBeat < now) this.nextBeat = now + startDelay
		while (this.nextBeat < now + planAhead) {
			this.playBeat(this.nextBeat - now)
			this.beat++
			this.nextBeat += beatLength
		}
	}

	/**
	 * @param delay - When it starts, in seconds from now
	 */
	private playBeat(delay: number) {
		const { beat, place, speaker } = this
		const { chords, notes } = melodies[place]
		const chord = chords[Math.floor(beat / beatsPerBar) % chords.length]
		const step = beat % beatsPerBar
		const note = melodyBeats.indexOf(step)
		if (step % 4 === 0) speaker.play(drum, delay)
		if (step % 8 === 4) speaker.play(tick, delay)
		if (step % 2 === 0) speaker.play(createNote(chord - 12, 1.6, 0.085), delay)
		if (note >= 0) speaker.play(createNote(chord + notes[note], 2.2, 0.032), delay)
	}
}

/**
 * @param speaker - What it plays on
 * @returns The song, at its first beat
 */
export function newSong(speaker: Speaker) {
	return new Song(speaker)
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type Melody = {
	chords: readonly number[] // The low note of each bar, in half tones.
	notes: readonly number[] // One for each beat of the melody, in half tones above the low note.
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param steps - How high it is, in half tones
 * @param beats - How long it is
 * @param volume - How loud it is, from 0 to 1
 * @returns The note
 */
function createNote(steps: number, beats: number, volume: number): Tone {
	const pitch = findPitch(steps)
	return { from: pitch, length: beats * beatLength, to: pitch, volume, wave: "triangle" }
}
