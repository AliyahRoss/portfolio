// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Place, findPlace, places } from "@/features/signalRun/road/places"
import type { Backstage } from "@/features/signalRun/scene/backstage"
import { blockLength, createBlock, type Block } from "./placeBlocks"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const firstBlock = 0.1 // Where the first piece starts, compared to its length.
const passed = 100 // A piece moves to the far end once it's this far behind the spark.
const shownBlocks = 5
const spareBlocks = 5 // How many pieces of each place there are, so the road doesn't repeat right away.

const buildEvery = { ready: 3, running: 45 } // How many pictures there are between two new pieces.
const fanSpin = 7 // In radians per second.

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// The circuit board on both sides of the road, in pieces.
export class Street {
	private built = 0
	private frames = 0
	private readonly spots: readonly BlockSpot[]
	private readonly unused = new Map<Place, Block[]>()

	constructor(
		private readonly backstage: Backstage
	) {
		this.spots = Array.from({ length: shownBlocks }, (_, index) => {
			return { at: findStart(index), block: this.takeBlock(Place.mainBoard), place: Place.mainBoard }
		})
	}

	/**
	 * Builds one more piece every now and then. Building them all at once would freeze the page.
	 *
	 * @param isRunning - Whether the player is busy, so building has to be rare
	 */
	buildAhead(isRunning: boolean) {
		const wait = isRunning ? buildEvery.running : buildEvery.ready
		this.frames++
		if (this.frames % wait || this.built >= places.length * spareBlocks) return
		const place = places[this.built % places.length]
		this.listUnused(place).push(this.createBlock(place))
		this.built++
	}

	/**
	 * @param far - How far the spark has run
	 * @param now - The time, in seconds
	 */
	draw(far: number, now: number) {
		const { spots } = this
		for (let i = 0, len = spots.length; i < len; i++) {
			this.moveSpot(spots[i], far)
			drawSpot(spots[i], far, now)
		}
	}

	// Goes back to where a run begins.
	reset() {
		const { spots } = this
		for (let i = 0, len = spots.length; i < len; i++) spots[i].at = findStart(i)
	}

	/**
	 * @param place - The place
	 * @returns A new piece of it, which doesn't show yet
	 */
	private createBlock(place: Place) {
		const { dice, surfaces, world } = this.backstage
		const block = createBlock(place, surfaces, dice)
		block.group.visible = false
		world.add(block.group)
		return block
	}

	/**
	 * @param place - The place
	 * @returns The pieces of it that aren't on the road
	 */
	private listUnused(place: Place) {
		const { unused } = this
		const blocks = unused.get(place) || []
		unused.set(place, blocks)
		return blocks
	}

	/**
	 * Moves a piece to the far end once the spark is past it.
	 *
	 * @param spot - The piece
	 * @param far - How far the spark has run
	 */
	private moveSpot(spot: BlockSpot, far: number) {
		while (far - spot.at > blockLength / 2 + passed) spot.at += shownBlocks * blockLength
		const place = findPlace(spot.at - blockLength / 2)
		if (place !== spot.place) this.swapBlock(spot, place)
	}

	/**
	 * @param spot - A piece of the road
	 * @param place - What it has to be now
	 */
	private swapBlock(spot: BlockSpot, place: Place) {
		spot.block.group.visible = false
		this.listUnused(spot.place).push(spot.block)
		spot.block = this.takeBlock(place)
		spot.place = place
	}

	/**
	 * @param place - The place
	 * @returns A piece of it that shows
	 */
	private takeBlock(place: Place) {
		const block = this.listUnused(place).shift() || this.createBlock(place)
		block.group.visible = true
		return block
	}
}

/**
 * @param backstage - What's needed to put pieces into the scene
 * @returns The street, at the start of a run
 */
export function newStreet(backstage: Backstage) {
	return new Street(backstage)
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type BlockSpot = {
	at: number // How far along the road its middle is.
	block: Block
	place: Place
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param spot - A piece of the road
 * @param far - How far the spark has run
 * @param now - The time, in seconds
 */
function drawSpot({ at, block: { fans, group } }: BlockSpot, far: number, now: number) {
	group.position.z = far - at
	for (let i = 0, len = fans.length; i < len; i++) fans[i].rotation.z = now * fanSpin
}

/**
 * @param index - Which piece it is
 * @returns Where it is when a run begins
 */
function findStart(index: number) {
	return (index + firstBlock) * blockLength
}
