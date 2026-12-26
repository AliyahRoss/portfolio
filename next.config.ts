import { networkInterfaces } from "node:os"
import createMDX from "@next/mdx"
import type { NextConfig } from "next"

// The addresses of this computer, so a phone on the same network can open the site during development
const ownAddresses = Object.values(networkInterfaces()).flat().map((network) => String(network && network.address))

const nextConfig: NextConfig = {
	allowedDevOrigins: ownAddresses,
	cacheComponents: true,
	images: { qualities: [75, 90] },
	partialPrefetching: true,
	poweredByHeader: false
}

export default createMDX()(nextConfig)
