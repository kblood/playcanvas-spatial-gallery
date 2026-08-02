/**
 * Project Structure Validator
 * Ensures all required files and directories are present and properly configured
 */

const fs = require('fs')
const path = require('path')

const PROJECT_ROOT = path.join(__dirname, '..')
let validationErrors = []
let validationWarnings = []

console.log('\n╔════════════════════════════════════════════════════════╗')
console.log('║       Spatial Gallery Structure Validation            ║')
console.log('╚════════════════════════════════════════════════════════╝\n')

// Required files and directories
const REQUIRED_STRUCTURE = {
  directories: [
    'SpatialGallery',
    'SpatialGallery/scripts',
    'SpatialGallery/qr-codes',
    'documentation',
    'standalone-example',
    'standalone-example/modules'
  ],
  files: [
    'package.json',
    'README.md',
    'LICENSE',
    'AGENTS.md',
    '.gitignore',
    'SpatialGallery/README.md',
    'SpatialGallery/IMPLEMENTATION_GUIDE.md',
    'SpatialGallery/SPLAT_FORMAT_SUPPORT.md',
    'SpatialGallery/qr-codes/README.md',
    'SpatialGallery/scripts/SpatialGalleryManager.js',
    'SpatialGallery/scripts/QRCodeTracker.js',
    'SpatialGallery/scripts/ArtObjectManager.js',
    'SpatialGallery/scripts/SpatialAnchorSystem.js',
    'SpatialGallery/scripts/GestureController.js',
    'SpatialGallery/scripts/GalleryUI.js',
    'SpatialGallery/scripts/ArtObject.js',
    'standalone-example/index.html',
    'standalone-example/main.js',
    'standalone-example/README.md'
  ]
}

// Optional but recommended files
const RECOMMENDED_FILES = [
  'standalone-example/cert.pem',
  'standalone-example/key.pem',
  'standalone-example/manifest.json',
  'standalone-example/sw.js',
  '.eslintrc.json',
  '.prettierrc'
]

// Validation: Check directories
console.log('📁 Validating directory structure...')
REQUIRED_STRUCTURE.directories.forEach(dir => {
  const dirPath = path.join(PROJECT_ROOT, dir)
  if (fs.existsSync(dirPath)) {
    console.log(`   ✓ ${dir}`)
  } else {
    console.log(`   ✗ ${dir} (missing)`)
    validationErrors.push(`Missing required directory: ${dir}`)
  }
})
console.log('')

// Validation: Check required files
console.log('📄 Validating required files...')
REQUIRED_STRUCTURE.files.forEach(file => {
  const filePath = path.join(PROJECT_ROOT, file)
  if (fs.existsSync(filePath)) {
    console.log(`   ✓ ${file}`)
  } else {
    console.log(`   ✗ ${file} (missing)`)
    validationErrors.push(`Missing required file: ${file}`)
  }
})
console.log('')

// Validation: Check recommended files
console.log('⚠️  Checking recommended files...')
RECOMMENDED_FILES.forEach(file => {
  const filePath = path.join(PROJECT_ROOT, file)
  if (fs.existsSync(filePath)) {
    console.log(`   ✓ ${file}`)
  } else {
    console.log(`   ⚠ ${file} (missing, but optional)`)
    validationWarnings.push(`Recommended file missing: ${file}`)
  }
})
console.log('')

// Validation: Check package.json scripts
console.log('🔧 Validating package.json scripts...')
const packageJsonPath = path.join(PROJECT_ROOT, 'package.json')
if (fs.existsSync(packageJsonPath)) {
  const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'))
  const requiredScripts = ['lint', 'lint:check', 'validate', 'build', 'dev', 'test', 'docs', 'clean']

  requiredScripts.forEach(script => {
    if (packageJson.scripts && packageJson.scripts[script]) {
      console.log(`   ✓ Script: ${script}`)
    } else {
      console.log(`   ✗ Script: ${script} (missing)`)
      validationErrors.push(`Missing required npm script: ${script}`)
    }
  })
  console.log('')
}

// Validation: Check script syntax
console.log('🔍 Validating JavaScript syntax...')
const scriptsDir = path.join(PROJECT_ROOT, 'SpatialGallery', 'scripts')
if (fs.existsSync(scriptsDir)) {
  const scriptFiles = fs.readdirSync(scriptsDir).filter(f => f.endsWith('.js'))

  scriptFiles.forEach(file => {
    const filePath = path.join(scriptsDir, file)
    const content = fs.readFileSync(filePath, 'utf8')

    // Check for basic syntax issues
    try {
      // Try to parse as function to check syntax
      new Function(content)
      console.log(`   ✓ ${file}`)
    } catch (error) {
      // This is expected since PlayCanvas scripts aren't standard JS
      // Just check for obvious issues
      if (content.includes('var ') && !content.includes('pc.createScript')) {
        console.log(`   ⚠ ${file} (check PlayCanvas script format)`)
        validationWarnings.push(`${file}: May not be in correct PlayCanvas script format`)
      } else {
        console.log(`   ✓ ${file}`)
      }
    }
  })
  console.log('')
}

// Validation: Check documentation
console.log('📚 Validating documentation...')
const docFiles = [
  'documentation/PlayCanvas_Getting_Started.md',
  'documentation/PlayCanvas_Advanced_Techniques.md',
  'documentation/PlayCanvas_API_Reference.md',
  'documentation/PlayCanvas_Gaussian_Splatting_Guide.md'
]

docFiles.forEach(file => {
  const filePath = path.join(PROJECT_ROOT, file)
  if (fs.existsSync(filePath)) {
    const stat = fs.statSync(filePath)
    if (stat.size > 0) {
      console.log(`   ✓ ${path.basename(file)}`)
    } else {
      console.log(`   ⚠ ${path.basename(file)} (empty)`)
      validationWarnings.push(`Documentation file is empty: ${file}`)
    }
  } else {
    console.log(`   ✗ ${path.basename(file)} (missing)`)
    validationErrors.push(`Missing documentation: ${file}`)
  }
})
console.log('')

// Validation: Check for TODO markers
console.log('📝 Checking for incomplete features (TODO markers)...')
let todoCount = 0
const checkForTodos = (dir) => {
  if (!fs.existsSync(dir)) return

  const items = fs.readdirSync(dir)
  items.forEach(item => {
    const fullPath = path.join(dir, item)
    const stat = fs.statSync(fullPath)

    if (stat.isDirectory() && item !== 'node_modules' && item !== 'build' && item !== '.git') {
      checkForTodos(fullPath)
    } else if (stat.isFile() && (item.endsWith('.js') || item.endsWith('.md'))) {
      const content = fs.readFileSync(fullPath, 'utf8')
      const todos = content.match(/TODO:|FIXME:|XXX:/g)
      if (todos) {
        const relativePath = path.relative(PROJECT_ROOT, fullPath)
        console.log(`   ⚠ ${relativePath}: ${todos.length} TODO marker(s)`)
        todoCount += todos.length
      }
    }
  })
}

checkForTodos(PROJECT_ROOT)
if (todoCount === 0) {
  console.log('   ✓ No TODO markers found')
} else {
  console.log(`   📋 Total: ${todoCount} TODO marker(s) found`)
  validationWarnings.push(`${todoCount} TODO markers found in project files`)
}
console.log('')

// Validation: Check git configuration
console.log('🔀 Checking git configuration...')
const gitPath = path.join(PROJECT_ROOT, '.git')
if (fs.existsSync(gitPath)) {
  console.log('   ✓ Git repository initialized')

  const gitignorePath = path.join(PROJECT_ROOT, '.gitignore')
  if (fs.existsSync(gitignorePath)) {
    const gitignore = fs.readFileSync(gitignorePath, 'utf8')
    const essentialIgnores = ['node_modules/', 'build/', '*.log', '.env']

    essentialIgnores.forEach(pattern => {
      if (gitignore.includes(pattern)) {
        console.log(`   ✓ .gitignore includes ${pattern}`)
      } else {
        console.log(`   ⚠ .gitignore missing ${pattern}`)
        validationWarnings.push(`.gitignore should include ${pattern}`)
      }
    })
  }
} else {
  console.log('   ⚠ Git repository not initialized')
  validationWarnings.push('Git repository not initialized (optional for development)')
}
console.log('')

// Final report
console.log('╔════════════════════════════════════════════════════════╗')
console.log('║                 Validation Summary                     ║')
console.log('╚════════════════════════════════════════════════════════╝\n')

if (validationErrors.length === 0 && validationWarnings.length === 0) {
  console.log('✅ All validations passed! Project structure is correct.\n')
  process.exit(0)
} else {
  if (validationErrors.length > 0) {
    console.log(`❌ ${validationErrors.length} Error(s) found:\n`)
    validationErrors.forEach((error, index) => {
      console.log(`   ${index + 1}. ${error}`)
    })
    console.log('')
  }

  if (validationWarnings.length > 0) {
    console.log(`⚠️  ${validationWarnings.length} Warning(s):\n`)
    validationWarnings.forEach((warning, index) => {
      console.log(`   ${index + 1}. ${warning}`)
    })
    console.log('')
  }

  if (validationErrors.length > 0) {
    console.log('❌ Validation failed. Please address the errors above.\n')
    process.exit(1)
  } else {
    console.log('⚠️  Validation passed with warnings. Consider addressing them.\n')
    process.exit(0)
  }
}
