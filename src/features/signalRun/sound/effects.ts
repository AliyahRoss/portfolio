// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { Tone } from "./tones"

// *********************************************************************************************************************
// Enums ***************************************************************************************************************
// *********************************************************************************************************************

export enum Effect {
	bad = "bad",
	dash = "dash",
	duck = "duck",
	end = "end",
	goal = "goal",
	good = "good",
	jump = "jump",
	step = "step",
	thud = "thud",
	yarn = "yarn"
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type EffectSound = {
	gap: number // The time from one tone to the next, in seconds.
	tones: readonly Tone[]
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

export const effects: Readonly<Record<Effect, EffectSound>> = {
	[Effect.bad]: createSlide({ from: 320, length: 0.35, to: 60, volume: 0.08, wave: "sawtooth" }),
	[Effect.dash]: createSlide({ from: 180, length: 0.4, to: 1400, volume: 0.05, wave: "sawtooth" }),
	[Effect.duck]: createSlide({ from: 420, length: 0.12, to: 200, volume: 0.07, wave: "triangle" }),
	[Effect.end]: createTune([440, 370, 294, 220], 0.17, 0.24),
	[Effect.goal]: createTune([523, 659, 784, 1047], 0.08, 0.16),
	[Effect.good]: createTune([660, 990], 0.07, 0.1),
	[Effect.jump]: createSlide({ from: 260, length: 0.16, to: 620, volume: 0.08, wave: "triangle" }),
	[Effect.step]: createSlide({ from: 420, length: 0.05, to: 500, volume: 0.04, wave: "triangle" }),
	[Effect.thud]: createSlide({ from: 120, length: 0.25, to: 34, volume: 0.2, wave: "sine" }),
	[Effect.yarn]: createSlide({ from: 500, length: 0.3, to: 1100, volume: 0.07, wave: "triangle" })
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param tone - A tone that goes up or down
 * @returns A sound that's only that tone
 */
function createSlide(tone: Tone): EffectSound {
	return { gap: 0, tones: [tone] }
}

/**
 * @param pitches - The notes, in hertz
 * @param gap - The time from one note to the next, in seconds
 * @param length - How long each one is, in seconds
 * @returns The notes, one after the other
 */
function createTune(pitches: readonly number[], gap: number, length: number): EffectSound {
	return { gap, tones: pitches.map((pitch) => ({ from: pitch, length, to: pitch, volume: 0.09, wave: "triangle" })) }
}
