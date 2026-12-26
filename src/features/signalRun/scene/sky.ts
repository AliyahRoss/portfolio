// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { BackSide, Color, Mesh, ShaderMaterial, SphereGeometry } from "three"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const radius = 2000

const shader = {
	fragment: `
uniform vec3 high;
uniform vec3 low;
uniform float time;
varying vec3 way;

float roll(vec2 spot) {
	return fract(sin(dot(spot, vec2(12.9, 78.2))) * 43758.5);
}

void main() {
	vec3 color = mix(low, high, smoothstep(0., .42, way.y));
	vec2 grid = vec2(atan(way.x, -way.z) * 34., way.y * 42.);
	float luck = roll(floor(grid));
	vec2 inside = abs(fract(grid) - .5);
	float star = step(.965, luck) * step(max(inside.x, inside.y), .09 + .07 * luck);
	float twinkle = .5 + .5 * sin(time * 2. + luck * 90.);
	color += star * smoothstep(.12, .4, way.y) * twinkle * .75;
	gl_FragColor = vec4(color, 1.);
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,
	vertex: `
varying vec3 way;

void main() {
	way = normalize(position);
	gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
}`
}

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// The sky, with a few square stars that twinkle.
export class Sky {
	readonly mesh: Mesh

	private readonly high = { value: new Color() }
	private readonly low = { value: new Color() }
	private readonly time = { value: 0 }

	constructor() {
		const { high, low, time } = this
		this.mesh = new Mesh(new SphereGeometry(radius, 32, 20), new ShaderMaterial({
			depthWrite: false,
			fog: false,
			fragmentShader: shader.fragment,
			side: BackSide,
			uniforms: { high, low, time },
			vertexShader: shader.vertex
		}))
	}

	/**
	 * @param high - The color above
	 * @param low - The color where the sky meets the board
	 * @param share - How far the colors change now, from 0 to 1
	 */
	paint(high: Color, low: Color, share: number) {
		this.high.value.lerp(high, share)
		this.low.value.lerp(low, share)
	}

	/**
	 * @param now - The time, in seconds
	 */
	twinkle(now: number) {
		this.time.value = now
	}
}

/**
 * @returns The sky, before it has any colors
 */
export function newSky() {
	return new Sky()
}
