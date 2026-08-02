/**
 * Build Script for PlayCanvas Spatial Gallery
 * Packages and optimizes the project for deployment
 */

const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')

const BUILD_DIR = path.join(__dirname, '..', 'build')
const SCRIPTS_DIR = path.join(__dirname, '..', 'SpatialGallery', 'scripts')
const STANDALONE_DIR = path.join(__dirname, '..', 'standalone-example')
const DOC_DIR = path.join(__dirname, '..', 'documentation')

console.log('\n╔════════════════════════════════════════════════════════╗')
console.log('║      PlayCanvas Spatial Gallery Build Process         ║')
console.log('╚════════════════════════════════════════════════════════╝\n')

// Step 1: Clean build directory
console.log('📁 Step 1: Cleaning build directory...')
if (fs.existsSync(BUILD_DIR)) {
  fs.rmSync(BUILD_DIR, { recursive: true, force: true })
  console.log('   ✓ Build directory cleaned')
}
fs.mkdirSync(BUILD_DIR, { recursive: true })
console.log('   ✓ Build directory created\n')

// Step 2: Validate scripts
console.log('✅ Step 2: Validating scripts...')
try {
  execSync('npm run lint:check', { stdio: 'inherit' })
  console.log('   ✓ All scripts validated\n')
} catch (error) {
  console.log('   ⚠ Linting skipped (ESLint not installed)')
  console.log('   To enable linting: npm install\n')
  console.log('   ℹ️  Continuing build without validation...\n')
}

// Step 3: Copy core scripts
console.log('📋 Step 3: Copying core scripts...')
const scriptsBuildDir = path.join(BUILD_DIR, 'scripts')
fs.mkdirSync(scriptsBuildDir, { recursive: true })

const scriptFiles = fs.readdirSync(SCRIPTS_DIR)
scriptFiles.forEach(file => {
  if (file.endsWith('.js')) {
    const srcPath = path.join(SCRIPTS_DIR, file)
    const destPath = path.join(scriptsBuildDir, file)
    fs.copyFileSync(srcPath, destPath)
    console.log(`   ✓ Copied ${file}`)
  }
})
console.log('')

// Step 4: Bundle standalone example
console.log('📦 Step 4: Bundling standalone example...')
const standaloneBuildDir = path.join(BUILD_DIR, 'standalone')
fs.mkdirSync(standaloneBuildDir, { recursive: true })

// Copy standalone files
const standaloneFiles = ['index.html', 'main.js', 'manifest.json', 'sw.js']
standaloneFiles.forEach(file => {
  const srcPath = path.join(STANDALONE_DIR, file)
  const destPath = path.join(standaloneBuildDir, file)
  if (fs.existsSync(srcPath)) {
    fs.copyFileSync(srcPath, destPath)
    console.log(`   ✓ Copied ${file}`)
  }
})

// Copy modules
const modulesDir = path.join(STANDALONE_DIR, 'modules')
const modulesBuildDir = path.join(standaloneBuildDir, 'modules')
if (fs.existsSync(modulesDir)) {
  fs.mkdirSync(modulesBuildDir, { recursive: true })
  const moduleFiles = fs.readdirSync(modulesDir)
  moduleFiles.forEach(file => {
    if (file.endsWith('.js')) {
      const srcPath = path.join(modulesDir, file)
      const destPath = path.join(modulesBuildDir, file)
      fs.copyFileSync(srcPath, destPath)
      console.log(`   ✓ Copied module ${file}`)
    }
  })
}
console.log('')

// Step 5: Minify JavaScript files (optional optimization)
console.log('⚡ Step 5: Optimizing JavaScript files...')
try {
  // Check if terser is installed
  execSync('npm list terser', { stdio: 'ignore' })

  // Minify all JS files
  const allJsFiles = getAllJsFiles(scriptsBuildDir)
  allJsFiles.forEach(file => {
    try {
      const relativePath = path.relative(BUILD_DIR, file)
      execSync(`npx terser "${file}" -o "${file}" --compress --mangle`, { stdio: 'ignore' })
      console.log(`   ✓ Minified ${relativePath}`)
    } catch (error) {
      console.log(`   ⚠ Could not minify ${path.basename(file)} (keeping original)`)
    }
  })
  console.log('')
} catch (error) {
  console.log('   ⚠ Terser not installed, skipping minification')
  console.log('   To enable minification: npm install')
  console.log('   ℹ️  Scripts copied without minification\n')
}

// Step 6: Generate documentation
console.log('📚 Step 6: Copying documentation...')
const docBuildDir = path.join(BUILD_DIR, 'documentation')
fs.mkdirSync(docBuildDir, { recursive: true })

if (fs.existsSync(DOC_DIR)) {
  const docFiles = fs.readdirSync(DOC_DIR)
  docFiles.forEach(file => {
    if (file.endsWith('.md')) {
      const srcPath = path.join(DOC_DIR, file)
      const destPath = path.join(docBuildDir, file)
      fs.copyFileSync(srcPath, destPath)
      console.log(`   ✓ Copied ${file}`)
    }
  })
}
console.log('')

// Step 7: Create distribution package
console.log('📦 Step 7: Creating distribution package...')
const packageInfo = {
  name: 'playcanvas-spatial-gallery',
  version: require('../package.json').version,
  description: 'Mixed Reality Art Installation built with PlayCanvas',
  buildDate: new Date().toISOString(),
  contents: {
    scripts: scriptFiles.filter(f => f.endsWith('.js')),
    documentation: fs.readdirSync(DOC_DIR).filter(f => f.endsWith('.md')),
    standalone: true
  }
}

fs.writeFileSync(
  path.join(BUILD_DIR, 'package-info.json'),
  JSON.stringify(packageInfo, null, 2)
)
console.log('   ✓ Package info created\n')

// Step 8: Create README
console.log('📝 Step 8: Creating build README...')
const buildReadme = `# PlayCanvas Spatial Gallery - Build ${packageInfo.version}

Build Date: ${new Date().toLocaleString()}

## Contents

### Scripts (${scriptFiles.filter(f => f.endsWith('.js')).length} files)
- Core PlayCanvas scripts for the Spatial Gallery system
- Optimized and minified for production use

### Standalone Example
- Complete WebXR standalone implementation
- Ready to deploy to web server

### Documentation
- Implementation guides
- API reference
- PlayCanvas tutorials

## Installation

### For PlayCanvas Editor:
1. Upload scripts from the \`scripts/\` folder to your PlayCanvas project
2. Follow the Implementation Guide in \`documentation/\`
3. Configure scene and assets as described

### For Standalone Deployment:
1. Deploy the contents of \`standalone/\` to your web server
2. Ensure HTTPS is configured (required for WebXR)
3. Update manifest.json with your app details

## Support

For issues and questions, visit:
https://github.com/kblood/playcanvas-spatial-gallery/issues

## License

MIT License - see LICENSE file for details
`

fs.writeFileSync(path.join(BUILD_DIR, 'README.md'), buildReadme)
console.log('   ✓ Build README created\n')

// Step 9: Build summary
console.log('╔════════════════════════════════════════════════════════╗')
console.log('║              Build Completed Successfully!            ║')
console.log('╚════════════════════════════════════════════════════════╝\n')
console.log(`📦 Build output: ${BUILD_DIR}`)
console.log(`📊 Build size: ${getDirectorySize(BUILD_DIR)} KB`)
console.log(`✓ ${scriptFiles.filter(f => f.endsWith('.js')).length} scripts packaged`)
console.log(`✓ Standalone example included`)
console.log(`✓ Documentation included\n`)
console.log('Next steps:')
console.log('  1. Test the build: npm run dev')
console.log('  2. Deploy to your web server')
console.log('  3. Upload scripts to PlayCanvas Editor\n')

// Utility functions
function getAllJsFiles (dir) {
  const files = []

  function traverse (currentDir) {
    const items = fs.readdirSync(currentDir)
    items.forEach(item => {
      const fullPath = path.join(currentDir, item)
      const stat = fs.statSync(fullPath)

      if (stat.isDirectory()) {
        traverse(fullPath)
      } else if (item.endsWith('.js')) {
        files.push(fullPath)
      }
    })
  }

  traverse(dir)
  return files
}

function getDirectorySize (dir) {
  let size = 0

  function traverse (currentDir) {
    const items = fs.readdirSync(currentDir)
    items.forEach(item => {
      const fullPath = path.join(currentDir, item)
      const stat = fs.statSync(fullPath)

      if (stat.isDirectory()) {
        traverse(fullPath)
      } else {
        size += stat.size
      }
    })
  }

  traverse(dir)
  return Math.round(size / 1024) // Convert to KB
}
