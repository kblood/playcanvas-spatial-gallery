/**
 * Development Server for Spatial Gallery
 * Serves the project locally with HTTPS for WebXR testing
 */

const https = require('https')
const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')

const PORT = 8000
const HOST = '0.0.0.0'

// MIME type mappings
const MIME_TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.md': 'text/markdown',
  '.ply': 'application/octet-stream',
  '.splat': 'application/octet-stream',
  '.gltf': 'model/gltf+json',
  '.glb': 'model/gltf-binary'
}

// Check for SSL certificates
const certPath = path.join(__dirname, '..', 'standalone-example', 'cert.pem')
const keyPath = path.join(__dirname, '..', 'standalone-example', 'key.pem')

let sslOptions = null

if (fs.existsSync(certPath) && fs.existsSync(keyPath)) {
  sslOptions = {
    key: fs.readFileSync(keyPath),
    cert: fs.readFileSync(certPath)
  }
  console.log('✓ SSL certificates found')
} else {
  console.log('⚠ SSL certificates not found, generating self-signed certificates...')
  generateSelfSignedCertificates()
  sslOptions = {
    key: fs.readFileSync(keyPath),
    cert: fs.readFileSync(certPath)
  }
}

function generateSelfSignedCertificates () {
  const certDir = path.join(__dirname, '..', 'standalone-example')

  try {
    // Generate self-signed certificate using OpenSSL
    execSync(
      `openssl req -x509 -newkey rsa:2048 -keyout "${keyPath}" -out "${certPath}" -days 365 -nodes -subj "/CN=localhost"`,
      { stdio: 'ignore' }
    )
    console.log('✓ Self-signed certificates generated')
  } catch (error) {
    console.error('✗ Failed to generate certificates. Please install OpenSSL or provide cert.pem and key.pem manually.')
    console.error('  You can create certificates using:')
    console.error('  openssl req -x509 -newkey rsa:2048 -keyout key.pem -out cert.pem -days 365 -nodes -subj "/CN=localhost"')
    process.exit(1)
  }
}

// Create HTTP server
const server = https.createServer(sslOptions, (req, res) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`)

  // Parse URL
  let filePath = req.url === '/' ? '/standalone-example/index.html' : req.url

  // Security: prevent directory traversal
  filePath = path.normalize(filePath).replace(/^(\.\.[\/\\])+/, '')
  filePath = path.join(__dirname, '..', filePath)

  // Check if file exists
  fs.access(filePath, fs.constants.F_OK, (err) => {
    if (err) {
      // File not found
      res.writeHead(404, { 'Content-Type': 'text/plain' })
      res.end('404 Not Found')
      return
    }

    // Check if it's a directory
    fs.stat(filePath, (err, stats) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain' })
        res.end('500 Internal Server Error')
        return
      }

      if (stats.isDirectory()) {
        // Try to serve index.html from directory
        filePath = path.join(filePath, 'index.html')
      }

      // Read and serve file
      fs.readFile(filePath, (err, data) => {
        if (err) {
          res.writeHead(500, { 'Content-Type': 'text/plain' })
          res.end('500 Internal Server Error')
          return
        }

        // Determine content type
        const ext = path.extname(filePath)
        const contentType = MIME_TYPES[ext] || 'application/octet-stream'

        // Set headers
        res.writeHead(200, {
          'Content-Type': contentType,
          'Access-Control-Allow-Origin': '*',
          'Cross-Origin-Embedder-Policy': 'require-corp',
          'Cross-Origin-Opener-Policy': 'same-origin'
        })

        res.end(data)
      })
    })
  })
})

// Start server
server.listen(PORT, HOST, () => {
  console.log('\n╔════════════════════════════════════════════════════════╗')
  console.log('║     Spatial Gallery Development Server Running        ║')
  console.log('╚════════════════════════════════════════════════════════╝\n')
  console.log(`  🌐 Local:    https://localhost:${PORT}`)
  console.log(`  🌐 Network:  https://${getLocalIP()}:${PORT}`)
  console.log('\n  📱 For mobile testing:')
  console.log(`     Use the network URL on your mobile device`)
  console.log(`     You may need to accept the self-signed certificate\n`)
  console.log('  🛑 Press Ctrl+C to stop the server\n')
})

// Handle server errors
server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`\n✗ Port ${PORT} is already in use. Please close the other application or use a different port.\n`)
  } else {
    console.error('\n✗ Server error:', error.message, '\n')
  }
  process.exit(1)
})

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n\n  🛑 Shutting down server...\n')
  server.close(() => {
    console.log('  ✓ Server stopped\n')
    process.exit(0)
  })
})

// Utility: Get local IP address
function getLocalIP () {
  const { networkInterfaces } = require('os')
  const nets = networkInterfaces()

  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      // Skip internal and non-IPv4 addresses
      if (net.family === 'IPv4' && !net.internal) {
        return net.address
      }
    }
  }

  return 'localhost'
}

// Watch for file changes (optional)
if (process.argv.includes('--watch')) {
  const chokidar = require('chokidar')

  console.log('  👁️  Watching for file changes...\n')

  const watcher = chokidar.watch([
    'SpatialGallery/scripts/**/*.js',
    'standalone-example/**/*.{html,js,css}'
  ], {
    ignored: /(^|[\/\\])\../, // ignore dotfiles
    persistent: true
  })

  watcher.on('change', (path) => {
    console.log(`  🔄 File changed: ${path}`)
  })
}
