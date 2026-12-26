// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { CanvasTexture, Group, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace, Vector3 } from "three"
import { addVoxel, fillBox, scatter, type Spot, type Voxels } from "@/shared/voxels"
import type { CatName } from "./catLooks"
import type { MotionName } from "./catMotions"
import { choose, createBlock, createCatMesh } from "./catShapes"
import { bedColors, chairColors, throneColors } from "./seatColors"
import { createFire } from "./seatFire"
import { seatFonts } from "./seatFonts"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const builders: Record<CatName, () => Seat> = { Kaneki: createChair, Lady: createThrone, Muffin: createBed }

/** The bed: its middle, how far it reaches, and where the front is cut off. */
const bed = { front: 20, middle: 2, reach: [28, 30, 27] } as const

/** The opening of the bed. */
const door = { height: 15, middle: 8, width: 18 }

/** Where the floor is. The cats always sit at 0. */
const floor = -24

const signSize = { height: 192, width: 640 }

const sides = [-1, 1] as const

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
/** What a cat sits on. */
export type Seat = {
	/** Moves the parts that move. */
	animate?: (time: number) => void
	/** How far in front of the cat its hearts and letters rise. */
	front: number
	group: Group
	/**
	 * Picks how far to turn for a motion: the cat with its seat, and the seat under the cat.
	 */
	pickTurns: (motion: MotionName, yaw: number) => { seat: number, yaw: number }
}

type Sign = {
	at: Spot
	color: string
	edge: string
	/** How large the letters are on the drawing of the sign. */
	size: number
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Creates the seat of a cat. Its top is at 0, and there's room for every motion.
 *
 * @param name - The cat
 * @returns The seat
 */
export function createSeat(name: CatName) {
	return builders[name]()
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Creates a round bar from one place to another.
 *
 * @param from - One end
 * @param to - The other end
 * @param thickness - How thick it is
 * @param color - The color
 * @returns The bar
 */
function createBar(from: Spot, to: Spot, thickness: number, color: string) {
	const start = new Vector3(...from)
	const end = new Vector3(...to)
	const bar = createBlock([thickness, thickness, start.distanceTo(end) + thickness * 0.6], [0, 0, 0], color)
	bar.position.copy(start).add(end).multiplyScalar(0.5)
	bar.lookAt(end)
	return bar
}

/**
 * Creates Muffin's seat: a soft green bed with a hood, a round opening and a pink cushion.
 *
 * @returns The seat
 */
function createBed(): Seat {
	const cushion: Voxels = new Map()
	const shell: Voxels = new Map()
	const [across, up, forward] = bed.reach
	for (let x = -across; x <= across; x++)
		for (let y = floor; y <= bed.middle + up; y++)
			for (let z = -forward; z < bed.front; z++) {
				if (measureBed(x, y, z, 0) > 1) continue
				const isInside = measureBed(x, y, z, 2) <= 1 && z < bed.front - 2
				const gap = Math.hypot(x / door.width, (y - door.middle) / door.height)
				const isDoor = z > 0 && gap < 1
				if ((isInside || isDoor) && y < 0 && y > -7) {
					const isPiping = y === -4 || (y === -1 && measureBed(x, y, z, 4) > 1)
					addVoxel(cushion, [x, y, z], choose(isPiping, bedColors.cushionDark, bedColors.cushion))
				}
				if (isInside || isDoor) continue
				addVoxel(shell, [x, y, z], paintBed(x, y, z, gap))
			}
	const group = new Group()
	const hood = createCatMesh(shell).mesh
	// The hood would make it too dark to see Muffin
	hood.castShadow = false
	group.add(hood, createCatMesh(cushion).mesh, createSign("Muffin", {
		at: [0, -13.5, bed.front - 0.2],
		color: bedColors.cushion,
		edge: bedColors.outline,
		size: 150
	}))
	return {
		front: 24,
		group,
		// The opening stays on the visitor's side, except when Muffin jumps through it
		pickTurns: (motion, yaw) => {
			if (motion === "Jump up") return { seat: Math.PI, yaw: 2.35 }
			if (motion === "Jump down") return { seat: 0, yaw: 0.8 }
			if (motion === "Knock it off") return { seat: 0, yaw: 0.45 }
			return { seat: -yaw * 0.85, yaw }
		}
	}
}

/**
 * Creates Kaneki's seat: a simple black folding chair, with a folded blanket as the cushion.
 *
 * @returns The seat
 */
function createChair(): Seat {
	const { frame, pad, rubber } = chairColors
	const blanket: Voxels = new Map()
	const group = new Group()
	fillBox(blanket, [-13, -6, -19], [13, -1, 19], paintBlanket)
	// Round corners, and a small step where the layers end
	for (const { spot: [x, y, z] } of [...blanket.values()]) {
		const isCorner = Math.abs(x) + Math.abs(z) > 30
		const isShort = y % 2 === 0 && (Math.abs(x) === 13 || z === -19)
		if (isCorner || isShort) blanket.delete([x, y, z].join())
	}
	group.add(
		createCatMesh(blanket).mesh,
		createBlock([28, 2, 38], [0, -7, 0], pad),
		createBlock([28, 7, 1.6], [0, -10.5, 19], pad),
		createBlock([28, 13, 1.6], [0, 23, -25.6], pad),
		createBar([-13, -20, 9.5], [13, -20, 9.5], 1.4, frame),
		createBar([-13, -20, -14.5], [13, -20, -14.5], 1.4, frame),
		createSign("Kaneki", { at: [0, -10.6, 20.1], color: chairColors.name, edge: pad, size: 118 })
	)
	for (const side of sides) {
		const x = side * 14.6
		group.add(
			createBar([x, 29, -27], [x, -6, -20], 1.8, frame),
			createBar([x, -6, -20], [x, floor + 1, 18], 1.8, frame),
			createBar([x - side * 1.6, -8, 15], [x - side * 1.6, floor + 1, -21], 1.8, frame),
			createBlock([2.6, 2, 3.4], [x, floor + 1, 18.4], rubber),
			createBlock([2.6, 2, 3.4], [x - side * 1.6, floor + 1, -21.4], rubber)
		)
	}
	group.add(createBar([-14.6, 29, -27], [14.6, 29, -27], 1.8, frame))
	return { front: 0, group, pickTurns: turnForJump }
}

/**
 * Creates a sign with a cat's name. Only the letters show.
 *
 * @param name - The cat
 * @param sign - What the sign looks like
 * @returns The sign
 */
function createSign(name: CatName, { at, color, edge, size }: Sign) {
	const { height, width } = signSize
	const canvas = document.createElement("canvas")
	const paper = canvas.getContext("2d")
	canvas.height = height
	canvas.width = width
	if (paper) {
		paper.fillStyle = color
		paper.font = `400 ${size}px ${seatFonts[name]}`
		paper.lineJoin = "round"
		paper.lineWidth = 16
		paper.strokeStyle = edge
		paper.textAlign = "center"
		paper.textBaseline = "middle"
		paper.strokeText(name, width / 2, height / 2)
		paper.fillText(name, width / 2, height / 2)
	}
	const map = new CanvasTexture(canvas)
	map.anisotropy = 8
	map.colorSpace = SRGBColorSpace
	const sign = new Mesh(new PlaneGeometry(26, 7.8), new MeshBasicMaterial({ map, transparent: true }))
	sign.position.set(...at)
	return sign
}

/**
 * Creates Lady's seat: a throne of dark stone, gold and velvet, surrounded by fire.
 *
 * @returns The seat
 */
function createThrone(): Seat {
	const { gold, goldDark, jewel, name, nameEdge } = throneColors
	const group = new Group()
	const throne: Voxels = new Map()
	fillBox(throne, [-13, floor, -19], [13, -1, 19], paintThrone)
	// Wider steps at the bottom
	fillBox(throne, [-15, floor, -21], [15, floor + 2, 21], (x, y) => choose(y === floor + 2, gold, goldDark))
	for (let x = -15; x <= 15; x++) {
		const top = 27 + Math.round(6 * Math.cos(x / 15 * Math.PI / 2))
		fillBox(throne, [x, floor + 3, -24], [x, top, -21], (_x, y) => paintThroneBack(x, y, top))
	}
	// The points of the crown
	for (const [x, height] of [[-15, 5], [-8, 4], [0, 6], [8, 4], [15, 5]] as const) {
		const top = 27 + Math.round(6 * Math.cos(x / 15 * Math.PI / 2))
		fillBox(throne, [x - 1, top + 1, -23], [x + 1, top + height - 2, -22], gold)
		addVoxel(throne, [x, top + height - 1, -22], gold)
		addVoxel(throne, [x, top + height, -22], jewel)
	}
	for (const side of sides) {
		const x = side * 15
		// Slim armrests, so they don't hide the paws
		fillBox(throne, [x, 0, 16], [x, 5, 17], gold)
		fillBox(throne, [x - 1, floor + 3, 15], [x + 1, -1, 18], goldDark)
		fillBox(throne, [x, 6, -20], [x, 6, 17], gold)
		fillBox(throne, [x - 1, 6, 16], [x + 1, 8, 18], gold)
		addVoxel(throne, [x, 7, 19], jewel)
	}
	const { burn, fire } = createFire()
	group.add(
		createCatMesh(throne).mesh,
		fire,
		createSign("Lady", { at: [0, -9.5, 20], color: name, edge: nameEdge, size: 176 })
	)
	return { animate: burn, front: 0, group, pickTurns: turnForJump }
}

/**
 * Measures how far a place is from the middle of the bed. The hood bulges between its seams, like a melon.
 *
 * @param x - How far across
 * @param y - How far up
 * @param z - How far forward
 * @param wall - How much smaller to make the bed, to find its inside
 * @returns The distance. The surface is at 1.
 */
function measureBed(x: number, y: number, z: number, wall: number) {
	const [across, up, forward] = bed.reach
	const bulge = 0.93 + 0.07 * Math.sqrt(Math.abs(Math.sin(Math.atan2(x, z) * 3)))
	return (Math.abs(x) / (across * bulge - wall)) ** 2.3
		+ (Math.abs(y - bed.middle) / (up - wall)) ** 2.3
		+ (Math.abs(z) / (forward * bulge - wall)) ** 2.3
}

/**
 * Picks the color of a cube of the bed.
 *
 * @param x - How far across
 * @param y - How far up
 * @param z - How far forward
 * @param gap - How far from the middle of the opening. The edge of the opening is at 1.
 * @returns The color
 */
function paintBed(x: number, y: number, z: number, gap: number) {
	const { inside, rim, seam, shell, stitch } = bedColors
	const angle = Math.atan2(x, z)
	const isRim = z > 10 && gap < 1.14
	const isPlus = z > 0 && y > 25 && (x === 0 || (Math.abs(x) < 4 && y === 28))
	if (isPlus) return stitch
	if (isRim) return rim
	if (z < bed.front - 2 && measureBed(x, y, z, 1) < 1) return inside
	// The hood is sewn together from six pieces
	return choose(Math.abs(Math.sin(angle * 3)) < 0.09, seam, shell)
}

/**
 * Picks the color of a cube of the blanket.
 *
 * @param x - How far across
 * @param y - How far up
 * @param z - How far forward
 * @returns The color
 */
function paintBlanket(x: number, y: number, z: number) {
	const { blanket, blanketFold, blanketStripe } = chairColors
	if (y % 2 === 0 && y < -1) return blanketFold
	if (Math.abs(Math.abs(x) - 8) < 1) return blanketStripe
	return choose(scatter(x, y, z) < 0.15, blanketFold, blanket)
}

/**
 * Picks the color of a cube of the throne's seat.
 *
 * @param x - How far across
 * @param y - How far up
 * @param z - How far forward
 * @returns The color
 */
function paintThrone(x: number, y: number, z: number) {
	const { gold, stone, stoneDark, velvet, velvetDark } = throneColors
	const isCorner = Math.abs(x) === 13 && Math.abs(z) === 19
	if (y > -4) return choose(Math.abs(x) % 6 === 3 && Math.abs(z) % 6 === 3, velvetDark, velvet)
	if (y === -4 || isCorner) return gold
	return choose(scatter(x, y, z) < 0.3, stoneDark, stone)
}

/**
 * Picks the color of a cube of the throne's back.
 *
 * @param x - How far across
 * @param y - How far up
 * @param top - How high the back is there
 * @returns The color
 */
function paintThroneBack(x: number, y: number, top: number) {
	const { gold, goldDark, velvet, velvetDark } = throneColors
	const isFrame = Math.abs(x) > 12 || y > top - 3
	const isButton = Math.abs(x) % 8 === 0 && (y + Math.abs(x) / 2) % 8 === 0
	if (isFrame) return choose(Math.abs(x) === 13 || y === top - 2, goldDark, gold)
	return choose(isButton, gold, choose((x + y) % 8 === 0 || (x - y) % 8 === 0, velvetDark, velvet))
}

/**
 * Turns a seat around when the cat jumps onto it, so the cat doesn't jump through the back.
 *
 * @param motion - What the cat does
 * @param yaw - How far the cat turns
 * @returns How far both turn
 */
function turnForJump(motion: MotionName, yaw: number) {
	const seat = motion === "Jump up" ? Math.PI : 0
	return { seat, yaw }
}
