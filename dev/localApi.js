// Runs /api/reply inside `npm run dev`, so one command starts the site and the server function.
// Vite only uses this on your own computer. It is never part of the build or the deployed site.
import { loadEnv } from 'vite'

export default function localApi() {
  return {
    name: 'kindreply-local-api',
    apply: 'serve',
    configureServer(server) {
      // Gives the function its keys through process.env, like Vercel does. They stay in this
      // process: the browser still only gets the ones that start with VITE_.
      const { root, mode } = server.config
      for (const [name, value] of Object.entries(loadEnv(mode, root, ''))) {
        process.env[name] ??= value
      }

      server.middlewares.use('/api/reply', async (req, res) => {
        try {
          // Loaded on every request, so changes to the function work without a restart.
          const { createHandler } = await server.ssrLoadModule('/api/reply.js')
          const response = await createHandler({ local: true })(await toRequest(req))
          res.writeHead(response.status, Object.fromEntries(response.headers))
          res.end(await response.text())
        } catch (error) {
          console.error('KindReply: the local /api/reply could not run.', error.message)
          res.writeHead(500, { 'Content-Type': 'application/json' })
          res.end('{"code":"unknown"}')
        }
      })
    },
  }
}

// Node's request, turned into the standard Request that Vercel gives the function.
async function toRequest(req) {
  const chunks = []
  for await (const chunk of req) chunks.push(chunk)
  const hasBody = !['GET', 'HEAD'].includes(req.method)
  return new Request(new URL(req.originalUrl, 'http://localhost'), {
    method: req.method,
    headers: new Headers(Object.entries(req.headers).filter(([, value]) => typeof value === 'string')),
    body: hasBody ? Buffer.concat(chunks) : undefined,
  })
}
