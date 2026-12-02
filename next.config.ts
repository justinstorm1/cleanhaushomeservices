import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // Dev server only: let phones/tablets on the local network load the dev
  // scripts (e.g. http://10.x.x.x:3000). Without this, the page renders but
  // nothing interactive (menu, estimator, form) works. Has no effect in production.
  // Also allows the ngrok tunnel used for testing on a physical phone; update it if the tunnel URL changes.
  allowedDevOrigins: [
    "10.*.*.*",
    "192.168.*.*",
    "172.*.*.*",
    "*.local",
    "pretender-unstamped-manger.ngrok-free.dev",
  ],
}

export default nextConfig
