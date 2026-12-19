import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// Runs the /api functions inside the Vite dev server, so `npm run dev` works
// without the Vercel CLI. In production Vercel serves /api itself.
const devApi = () => ({
  name: 'dev-api',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      const match = req.url?.match(/^\/api\/([a-z-]+)(\?.*)?$/)
      if (!match) return next()
      try {
        const mod = await server.ssrLoadModule(`/api/${match[1]}.js`)
        await mod.default(req, res)
      } catch (err) {
        console.error(err)
        res.statusCode = 500
        res.end(JSON.stringify({ error: 'dev api error' }))
      }
    })
  },
})

export default defineConfig(({ mode }) => {
  // Server-side secrets (no VITE_ prefix) for the dev API only; they are
  // never bundled into the browser code.
  Object.assign(process.env, loadEnv(mode, process.cwd(), ''))
  return {
    plugins: [react(), devApi()],
    base: process.env.VITE_BASE || '/',
  }
})
