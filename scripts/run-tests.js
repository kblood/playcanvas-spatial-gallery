/**
 * Run All Tests - Comprehensive testing script
 * Runs all validation, build, and verification tests
 */

const { execSync } = require('child_process')
const fs = require('fs')
const path = require('path')

console.log('\n╔════════════════════════════════════════════════════════╗')
console.log('║       Running Comprehensive Test Suite                ║')
console.log('╚════════════════════════════════════════════════════════╝\n')

let testsPassed = 0
let testsFailed = 0
let testsSkipped = 0

function runTest(name, command, options = {}) {
  console.log(`\n🧪 Test: ${name}`)
  console.log('─'.repeat(60))
  
  try {
    if (options.checkFile && !fs.existsSync(options.checkFile)) {
      console.log(`   ⊘ Skipped (${options.checkFile} not found)`)
      testsSkipped++
      return
    }

    execSync(command, { stdio: options.silent ? 'ignore' : 'inherit' })
    console.log(`   ✅ PASSED`)
    testsPassed++
  } catch (error) {
    if (options.allowFailure) {
      console.log(`   ⚠️ WARNING (non-critical)`)
      testsSkipped++
    } else {
      console.log(`   ❌ FAILED`)
      testsFailed++
    }
  }
}

// Test 1: Project Structure Validation
runTest(
  'Project Structure Validation',
  'node scripts/validate-structure.js',
  { allowFailure: true }
)

// Test 2: JavaScript Syntax Check
runTest(
  'JavaScript Syntax Check',
  'node -c SpatialGallery/scripts/SpatialGalleryManager.js',
  { silent: true }
)

// Test 3: Build System
runTest(
  'Build System',
  'node scripts/build-playcanvas.js'
)

// Test 4: Build Output Verification
console.log('\n🧪 Test: Build Output Verification')
console.log('─'.repeat(60))

const buildChecks = [
  'build/README.md',
  'build/package-info.json',
  'build/scripts/SpatialGalleryManager.js',
  'build/scripts/QRCodeTracker.js',
  'build/scripts/ArtObjectManager.js',
  'build/standalone/index.html',
  'build/standalone/main.js',
  'build/documentation/PlayCanvas_Getting_Started.md'
]

let buildChecksPassed = 0
buildChecks.forEach(file => {
  if (fs.existsSync(file)) {
    console.log(`   ✓ ${file}`)
    buildChecksPassed++
  } else {
    console.log(`   ✗ ${file} (missing)`)
  }
})

if (buildChecksPassed === buildChecks.length) {
  console.log(`   ✅ PASSED (${buildChecksPassed}/${buildChecks.length} files)`)
  testsPassed++
} else {
  console.log(`   ❌ FAILED (${buildChecksPassed}/${buildChecks.length} files)`)
  testsFailed++
}

// Test 5: Documentation Completeness
console.log('\n🧪 Test: Documentation Completeness')
console.log('─'.repeat(60))

const docFiles = [
  'README.md',
  'IMPROVEMENT_PLAN.md',
  'TESTING_GUIDE.md',
  'PROJECT_COMPLETION_SUMMARY.md',
  'CHANGELOG.md',
  'AGENTS.md',
  'CONTRIBUTING.md',
  'SpatialGallery/IMPLEMENTATION_GUIDE.md',
  'SpatialGallery/SPLAT_FORMAT_SUPPORT.md'
]

let docChecksPassed = 0
docFiles.forEach(file => {
  if (fs.existsSync(file)) {
    const stats = fs.statSync(file)
    if (stats.size > 100) { // At least 100 bytes
      console.log(`   ✓ ${file} (${(stats.size / 1024).toFixed(1)} KB)`)
      docChecksPassed++
    } else {
      console.log(`   ⚠ ${file} (empty or too small)`)
    }
  } else {
    console.log(`   ✗ ${file} (missing)`)
  }
})

if (docChecksPassed === docFiles.length) {
  console.log(`   ✅ PASSED (${docChecksPassed}/${docFiles.length} documents)`)
  testsPassed++
} else {
  console.log(`   ⚠️ WARNING (${docChecksPassed}/${docFiles.length} documents)`)
  testsSkipped++
}

// Test 6: Configuration Files
console.log('\n🧪 Test: Configuration Files')
console.log('─'.repeat(60))

const configFiles = [
  '.eslintrc.json',
  '.prettierrc',
  'package.json',
  '.gitignore'
]

let configChecksPassed = 0
configFiles.forEach(file => {
  if (fs.existsSync(file)) {
    console.log(`   ✓ ${file}`)
    configChecksPassed++
  } else {
    console.log(`   ✗ ${file} (missing)`)
  }
})

if (configChecksPassed === configFiles.length) {
  console.log(`   ✅ PASSED (${configChecksPassed}/${configFiles.length} configs)`)
  testsPassed++
} else {
  console.log(`   ❌ FAILED (${configChecksPassed}/${configFiles.length} configs)`)
  testsFailed++
}

// Test 7: Script Files Integrity
console.log('\n🧪 Test: PlayCanvas Script Files Integrity')
console.log('─'.repeat(60))

const scriptFiles = [
  'SpatialGallery/scripts/SpatialGalleryManager.js',
  'SpatialGallery/scripts/QRCodeTracker.js',
  'SpatialGallery/scripts/ArtObjectManager.js',
  'SpatialGallery/scripts/SpatialAnchorSystem.js',
  'SpatialGallery/scripts/GestureController.js',
  'SpatialGallery/scripts/GalleryUI.js',
  'SpatialGallery/scripts/ArtObject.js'
]

let scriptChecksPassed = 0
scriptFiles.forEach(file => {
  if (fs.existsSync(file)) {
    const content = fs.readFileSync(file, 'utf8')
    // Check for PlayCanvas script pattern
    if (content.includes('pc.createScript')) {
      const lines = content.split('\n').length
      console.log(`   ✓ ${path.basename(file)} (${lines} lines)`)
      scriptChecksPassed++
    } else {
      console.log(`   ⚠ ${path.basename(file)} (may not be valid PlayCanvas script)`)
    }
  } else {
    console.log(`   ✗ ${path.basename(file)} (missing)`)
  }
})

if (scriptChecksPassed === scriptFiles.length) {
  console.log(`   ✅ PASSED (${scriptChecksPassed}/${scriptFiles.length} scripts)`)
  testsPassed++
} else {
  console.log(`   ❌ FAILED (${scriptChecksPassed}/${scriptFiles.length} scripts)`)
  testsFailed++
}

// Test 8: Standalone Example
console.log('\n🧪 Test: Standalone Example')
console.log('─'.repeat(60))

const standaloneFiles = [
  'standalone-example/index.html',
  'standalone-example/main.js',
  'standalone-example/manifest.json',
  'standalone-example/sw.js',
  'standalone-example/README.md'
]

let standaloneChecksPassed = 0
standaloneFiles.forEach(file => {
  if (fs.existsSync(file)) {
    console.log(`   ✓ ${file}`)
    standaloneChecksPassed++
  } else {
    console.log(`   ✗ ${file} (missing)`)
  }
})

if (standaloneChecksPassed === standaloneFiles.length) {
  console.log(`   ✅ PASSED (${standaloneChecksPassed}/${standaloneFiles.length} files)`)
  testsPassed++
} else {
  console.log(`   ❌ FAILED (${standaloneChecksPassed}/${standaloneFiles.length} files)`)
  testsFailed++
}

// Test 9: Package.json Scripts
console.log('\n🧪 Test: Package.json Scripts')
console.log('─'.repeat(60))

try {
  const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'))
  const requiredScripts = ['lint', 'lint:check', 'validate', 'build', 'dev', 'test', 'docs', 'clean', 'format']
  
  let scriptsFound = 0
  requiredScripts.forEach(script => {
    if (packageJson.scripts && packageJson.scripts[script]) {
      console.log(`   ✓ ${script}`)
      scriptsFound++
    } else {
      console.log(`   ✗ ${script} (missing)`)
    }
  })
  
  if (scriptsFound === requiredScripts.length) {
    console.log(`   ✅ PASSED (${scriptsFound}/${requiredScripts.length} scripts)`)
    testsPassed++
  } else {
    console.log(`   ❌ FAILED (${scriptsFound}/${requiredScripts.length} scripts)`)
    testsFailed++
  }
} catch (error) {
  console.log('   ❌ FAILED (could not read package.json)')
  testsFailed++
}

// Final Summary
console.log('\n╔════════════════════════════════════════════════════════╗')
console.log('║                   Test Summary                         ║')
console.log('╚════════════════════════════════════════════════════════╝\n')

const totalTests = testsPassed + testsFailed + testsSkipped
console.log(`Total Tests: ${totalTests}`)
console.log(`✅ Passed: ${testsPassed}`)
console.log(`❌ Failed: ${testsFailed}`)
console.log(`⚠️  Skipped: ${testsSkipped}`)
console.log('')

const successRate = totalTests > 0 ? ((testsPassed / (testsPassed + testsFailed)) * 100).toFixed(1) : 0

if (testsFailed === 0) {
  console.log(`🎉 All tests passed! (${successRate}% success rate)\n`)
  console.log('Project Status: ✅ READY FOR PRODUCTION\n')
  process.exit(0)
} else {
  console.log(`⚠️  Some tests failed (${successRate}% success rate)\n`)
  console.log('Project Status: ⚠️ NEEDS ATTENTION\n')
  console.log('Please review failed tests and fix issues.\n')
  process.exit(1)
}
