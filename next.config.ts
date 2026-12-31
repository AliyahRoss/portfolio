import { networkInterfaces } from "node:os"
import createMDX from "@next/mdx"
import type { NextConfig } from "next"

// The addresses of this computer, so a phone on the same network can open the site during development
const ownAddresses = Object.values(networkInterfaces()).flat().map((network) => String(network && network.address))

// React needs eval for its error messages during development, but never on the finished site
const evalRule = process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""

// What a page may load, and from where. Everything comes from my own site.
// Inline scripts are allowed because the pages are built ahead of time, so they can't get a new password per visit.
const contentRules = [
	"default-src 'self'",
	"base-uri 'self'",
	"form-action 'self'",
	"frame-ancestors 'none'",
	"img-src 'self' blob: data:",
	"object-src 'none'",
	`script-src 'self' 'unsafe-inline'${evalRule}`,
	"style-src 'self' 'unsafe-inline'"
]

const securityHeaders = [
	{ key: "Content-Security-Policy", value: contentRules.join("; ") },
	{ key: "Permissions-Policy", value: "camera=(), geolocation=(), microphone=()" },
	{ key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
	{ key: "X-Content-Type-Options", value: "nosniff" }
]

const nextConfig: NextConfig = {
	allowedDevOrigins: ownAddresses,
	cacheComponents: true,
	headers: async () => [{ headers: securityHeaders, source: "/(.*)" }],
	images: { qualities: [75, 90] },
	partialPrefetching: true,
	poweredByHeader: false
}

export default createMDX()(nextConfig)
