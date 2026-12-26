// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { Tone } from "./tones"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const quiet = 0.0001 // The volume can't be exactly 0 while it fades.
const rise = 0.008 // How long a tone takes to get loud, in seconds.
const tail = 0.02 // How long it goes on once it's quiet, in seconds.

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Plays tones that the browser makes itself, so there are no sound files. It's silent until someone turns it on.
export class Speaker {
	private audio: AudioContext | null = null // Browsers only allow one after a click.
	private isOn = false

	close() {
		if (this.audio) void this.audio.close()
		this.audio = null
		this.isOn = false
	}

	/**
	 * @returns The time of the speaker, in seconds, or null while it's off
	 */
	getTime() {
		if (!this.audio || !this.isOn) return null
		return this.audio.currentTime
	}

	/**
	 * @param tone - The tone
	 * @param delay - When it starts, in seconds from now
	 */
	play({ from, length, to, volume, wave }: Tone, delay: number) {
		const { audio, isOn } = this
		if (!audio || !isOn) return
		const start = audio.currentTime + delay
		const end = start + length
		const level = audio.createGain()
		const source = audio.createOscillator()
		source.type = wave
		source.frequency.setValueAtTime(from, start)
		source.frequency.exponentialRampToValueAtTime(to, end)
		level.gain.setValueAtTime(quiet, start)
		level.gain.linearRampToValueAtTime(volume, start + rise)
		level.gain.exponentialRampToValueAtTime(quiet, end)
		source.connect(level).connect(audio.destination)
		source.start(start)
		source.stop(end + tail)
	}

	/**
	 * @returns Whether it's on now
	 */
	toggle() {
		const audio = this.audio || new AudioContext()
		this.audio = audio
		this.isOn = !this.isOn
		if (this.isOn) void audio.resume()
		else void audio.suspend()
		return this.isOn
	}
}

/**
 * @returns The speaker, turned off
 */
export function newSpeaker() {
	return new Speaker()
}
