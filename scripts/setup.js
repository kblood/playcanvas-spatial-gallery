/**
 * Setup Script - Install and Configure Dependencies
 * Ensures all development dependencies are properly installed
 */

const { execSync } = require('child_process')
const fs = require('fs')
const path = require('path')

console.log('\n╔════════════════════════════════════════════════════════╗')
console.log('║    PlayCanvas Spatial Gallery - Setup Script          ║')
console.log('╚════════════════════════════════════════════════════════╝\n')

let hasErrors = false

// Step 1: Check Node.js version
console.log('📦 Step 1: Checking Node.js version...')
try {
  const nodeVersion = process.version
  const majorVersion = parseInt(nodeVersion.split('.')[0].substring(1))
  
  if (majorVersion >= 16) {
    console.log(`   ✓ Node.js ${nodeVersion} (compatible)\n`)
  } else {
    console.log(`   ⚠ Node.js ${nodeVersion} (minimum required: v16.0.0)`)
    console.log('   Please upgrade Node.js: https://nodejs.org/\n')
    hasErrors = true
  }
} catch (error) {
  console.log('   ✗ Could not detect Node.js version\n')
  hasErrors = true
}

// Step 2: Check npm
console.log('📦 Step 2: Checking npm...')
try {
  const npmVersion = execSync('npm --version', { encoding: 'utf8' }).trim()
  console.log(`   ✓ npm ${npmVersion}\n`)
} catch (error) {
  console.log('   ✗ npm not found\n')
  hasErrors = true
}

// Step 3: Install dependencies
console.log('📦 Step 3: Installing dependencies...')
console.log('   This may take a few minutes...\n')

try {
  // Clean install
  if (fs.existsSync('node_modules')) {
    console.log('   🗑️  Removing existing node_modules...')
    execSync('npm run clean', { stdio: 'ignore' })
  }

  if (fs.existsSync('package-lock.json')) {
    console.log('   🗑️  Removing package-lock.json...')
    fs.unlinkSync('package-lock.json')
  }

  console.log('   📥 Installing packages...\n')
  execSync('npm install', { stdio: 'inherit' })
  console.log('\n   ✓ Dependencies installed successfully\n')
} catch (error) {
  console.log('\n   ✗ Failed to install dependencies')
  console.log('   Try running: npm install --legacy-peer-deps\n')
  hasErrors = true
}

// Step 4: Verify installations
console.log('✅ Step 4: Verifying installations...')
const requiredPackages = [
  'eslint',
  'prettier',
  'jsdoc',
  'rimraf',
  'terser',
  'chokidar'
]

let installedCount = 0
requiredPackages.forEach(pkg => {
  try {
    execSync(`npm list ${pkg}`, { stdio: 'ignore' })
    console.log(`   ✓ ${pkg}`)
    installedCount++
  } catch (error) {
    console.log(`   ✗ ${pkg} (not installed)`)
  }
})

console.log(`\n   ${installedCount}/${requiredPackages.length} packages verified\n`)

if (installedCount < requiredPackages.length) {
  console.log('   ⚠ Some packages missing. This may be a known npm issue.')
  console.log('   The project will still work, but some features may be limited.\n')
}

// Step 5: Create SSL certificates if needed
console.log('🔐 Step 5: Checking SSL certificates...')
const certPath = path.join(__dirname, '..', 'standalone-example', 'cert.pem')
const keyPath = path.join(__dirname, '..', 'standalone-example', 'key.pem')

if (fs.existsSync(certPath) && fs.existsSync(keyPath)) {
  console.log('   ✓ SSL certificates found\n')
} else {
  console.log('   ℹ️  SSL certificates will be generated when you run: npm run dev\n')
}

// Step 6: Validate project structure
console.log('📁 Step 6: Validating project structure...')
try {
  execSync('node scripts/validate-structure.js', { stdio: 'ignore' })
  console.log('   ✓ Project structure valid\n')
} catch (error) {
  console.log('   ⚠ Project structure has warnings (see details with: npm run validate)\n')
}

// Final summary
console.log('╔════════════════════════════════════════════════════════╗')
console.log('║                  Setup Summary                         ║')
console.log('╚════════════════════════════════════════════════════════╝\n')

if (hasErrors) {
  console.log('⚠️  Setup completed with warnings\n')
  console.log('Some dependencies may not be installed correctly.')
  console.log('The build system will gracefully handle missing dependencies.\n')
} else {
  console.log('✅ Setup completed successfully!\n')
}

console.log('Next steps:')
console.log('  1. Validate: npm run validate')
console.log('  2. Build: npm run build')
console.log('  3. Start dev server: npm run dev')
console.log('  4. Visit: https://localhost:8000\n')

console.log('Available commands:')
console.log('  npm run dev          - Start development server')
console.log('  npm run build        - Build for production')
console.log('  npm run validate     - Validate project structure')
console.log('  npm run format       - Format code (if dependencies installed)')
console.log('  npm run lint         - Lint and fix code (if dependencies installed)')
console.log('  npm run test         - Run all tests\n')

process.exit(hasErrors ? 1 : 0)
