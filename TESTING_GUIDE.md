# Testing and Verification Guide

## Overview

This guide provides comprehensive testing procedures for the PlayCanvas Spatial Gallery project.

## Quick Verification

Run the following commands to verify the project is set up correctly:

```bash
# 1. Validate project structure
npm run validate

# 2. Check code quality (note: may require manual ESLint installation)
# npm run lint:check

# 3. Verify build system
npm run build

# 4. Start development server
npm run dev
```

## Manual Testing Checklist

### 1. Project Structure ✅

Verify these directories exist:
- [ ] `SpatialGallery/`
- [ ] `SpatialGallery/scripts/`
- [ ] `SpatialGallery/qr-codes/`
- [ ] `documentation/`
- [ ] `standalone-example/`
- [ ] `standalone-example/modules/`
- [ ] `scripts/` (build scripts)

### 2. Required Files ✅

Verify these files exist:
- [ ] `package.json`
- [ ] `README.md`
- [ ] `LICENSE`
- [ ] `AGENTS.md`
- [ ] `.gitignore`
- [ ] `.eslintrc.json` ← NEW
- [ ] `.prettierrc` ← NEW
- [ ] `IMPROVEMENT_PLAN.md` ← NEW
- [ ] `TESTING_GUIDE.md` ← THIS FILE

### 3. Build Scripts ✅

Verify build scripts exist in `scripts/`:
- [ ] `dev-server.js` ← NEW
- [ ] `build-playcanvas.js` ← NEW
- [ ] `validate-structure.js` ← NEW

### 4. PlayCanvas Scripts ✅

Verify all scripts exist in `SpatialGallery/scripts/`:
- [ ] `SpatialGalleryManager.js`
- [ ] `QRCodeTracker.js`
- [ ] `ArtObjectManager.js`
- [ ] `SpatialAnchorSystem.js`
- [ ] `GestureController.js` (with typo fix)
- [ ] `GalleryUI.js`
- [ ] `ArtObject.js`

### 5. Script Functionality

Test key script features:

#### SpatialGalleryManager
- [ ] Initializes all subsystems
- [ ] Handles XR session start/end
- [ ] Manages art object placement
- [ ] Saves/loads gallery state
- [ ] Performance monitoring works

#### QRCodeTracker
- [ ] Detects QR codes (WebXR Image Tracking)
- [ ] Falls back to BarcodeDetector/jsQR
- [ ] Tracks marker poses
- [ ] Handles tracking lost/reacquired

#### ArtObjectManager
- [ ] Loads .ply Gaussian splats
- [ ] Loads .splat files (custom format)
- [ ] Creates art objects
- [ ] Manages object pools
- [ ] LOD system functions

#### SpatialAnchorSystem
- [ ] Transforms coordinates anchor <-> world
- [ ] Persists object positions
- [ ] Handles anchor migration
- [ ] Saves/loads from LocalStorage

#### GestureController
- [ ] Touch gestures (tap, long press, pinch, rotate)
- [ ] Hand tracking integration
- [ ] VR controller input
- [ ] Mouse input for desktop testing

#### GalleryUI
- [ ] Shows AR interface
- [ ] Art selection panel
- [ ] Status display
- [ ] Instructions panel
- [ ] Message system
- [ ] Performance overlay

#### ArtObject
- [ ] Selection visual feedback
- [ ] Idle animations
- [ ] LOD updates
- [ ] Manipulation (move/rotate/scale)
- [ ] Serialization/deserialization

## Automated Tests

### Structure Validation

```bash
npm run validate
```

**Expected Output:**
```
╔════════════════════════════════════════════════════════╗
║       Spatial Gallery Structure Validation            ║
╚════════════════════════════════════════════════════════╝

📁 Validating directory structure...
   ✓ SpatialGallery
   ✓ SpatialGallery/scripts
   ✓ SpatialGallery/qr-codes
   ✓ documentation
   ✓ standalone-example
   ✓ standalone-example/modules

📄 Validating required files...
   ✓ package.json
   ✓ README.md
   ✓ LICENSE
   ... (all files)

╔════════════════════════════════════════════════════════╗
║                 Validation Summary                     ║
╚════════════════════════════════════════════════════════╝

✅ All validations passed! Project structure is correct.
```

### Build System

```bash
npm run build
```

**Expected Output:**
```
╔════════════════════════════════════════════════════════╗
║      PlayCanvas Spatial Gallery Build Process         ║
╚════════════════════════════════════════════════════════╝

📁 Step 1: Cleaning build directory...
   ✓ Build directory cleaned
   ✓ Build directory created

✅ Step 2: Validating scripts...
   ✓ All scripts validated

📋 Step 3: Copying core scripts...
   ✓ Copied SpatialGalleryManager.js
   ✓ Copied QRCodeTracker.js
   ... (all scripts)

╔════════════════════════════════════════════════════════╗
║              Build Completed Successfully!            ║
╚════════════════════════════════════════════════════════╝
```

### Development Server

```bash
npm run dev
```

**Expected Output:**
```
╔════════════════════════════════════════════════════════╗
║     Spatial Gallery Development Server Running        ║
╚════════════════════════════════════════════════════════╝

  🌐 Local:    https://localhost:8000
  🌐 Network:  https://192.168.1.x:8000

  📱 For mobile testing:
     Use the network URL on your mobile device
     You may need to accept the self-signed certificate

  🛑 Press Ctrl+C to stop the server
```

**Testing:**
1. Open https://localhost:8000 in browser
2. Accept self-signed certificate warning
3. Verify standalone example loads
4. Check console for no errors

## Browser Testing

### Desktop Browsers

**Chrome/Edge (Windows/Mac)**
- [ ] Standalone example loads
- [ ] No console errors
- [ ] UI elements visible
- [ ] Mouse interaction works
- [ ] QR detection via webcam (if supported)

**Firefox**
- [ ] Basic functionality (limited WebXR support)
- [ ] Standalone example loads
- [ ] Fallback mode activates

**Safari (Mac)**
- [ ] WebKit rendering correct
- [ ] Standalone example loads
- [ ] Performance acceptable

### Mobile Browsers

**Chrome (Android)**
- [ ] AR mode activates
- [ ] QR code detection works
- [ ] Touch gestures responsive
- [ ] Art objects render correctly
- [ ] Performance 30+ FPS

**Safari (iOS 15.4+)**
- [ ] AR mode activates
- [ ] QR code detection works
- [ ] Touch gestures responsive
- [ ] Art objects render correctly
- [ ] ARKit integration functional

### VR Headsets

**Meta Quest 2/3**
- [ ] VR mode activates
- [ ] Controller input works
- [ ] Hand tracking functional (if enabled)
- [ ] Art objects render in stereo
- [ ] Performance 72+ FPS

**Apple Vision Pro**
- [ ] Passthrough AR works
- [ ] Hand tracking responsive
- [ ] Eye tracking integration
- [ ] Spatial audio (if implemented)

## Performance Testing

### Metrics to Monitor

1. **Frame Rate**
   - Target: 60 FPS (desktop/mobile)
   - Target: 72+ FPS (VR)
   - Measured by: Performance overlay in UI

2. **Memory Usage**
   - Monitor art object pool
   - Check for memory leaks
   - Verify cleanup on object removal

3. **Load Times**
   - Asset loading speed
   - QR detection latency
   - Scene initialization time

4. **Network**
   - Asset download times
   - Progressive loading
   - Offline capability (if PWA enabled)

### Performance Test Scenarios

**Scenario 1: Light Load**
- 1-2 art objects
- Single QR anchor
- Expected: 60 FPS, smooth interactions

**Scenario 2: Medium Load**
- 3-5 art objects
- Multiple QR anchors
- Expected: 50-60 FPS, good responsiveness

**Scenario 3: Heavy Load**
- Maximum art objects (5+)
- Complex splat files (>30MB)
- LOD system should activate
- Expected: 30-50 FPS, acceptable performance

## Regression Testing

After making changes, verify:

1. **Core Functionality**
   - [ ] QR detection still works
   - [ ] Art objects still render
   - [ ] Gestures still responsive
   - [ ] State persistence functional

2. **Build Process**
   - [ ] `npm run build` succeeds
   - [ ] No new validation errors
   - [ ] Build output complete

3. **Documentation**
   - [ ] README updated if needed
   - [ ] Code comments added
   - [ ] CHANGELOG updated

## Known Testing Limitations

1. **WebXR Image Tracking**
   - Limited browser support
   - Requires actual device testing
   - Cannot fully test in emulator

2. **Hand Tracking**
   - Requires VR headset
   - Not available in browser simulation

3. **Performance**
   - Device-dependent results
   - Test on target devices

4. **Spatial Anchors**
   - Requires real-world environment
   - Printed QR codes recommended

## Troubleshooting Test Failures

### Build Fails
```bash
# Clean and rebuild
npm run clean
npm run build
```

### Validation Fails
- Check file paths are correct
- Verify all required files present
- Check git repository initialized

### Dev Server Won't Start
- Check port 8000 not in use
- Verify SSL certificates exist/generated
- Check OpenSSL installed (for cert generation)

### Scripts Not Linting
- Install ESLint manually: `npm install --save-dev eslint`
- Check .eslintrc.json exists
- Verify script paths in package.json

## Testing Checklist Summary

### Pre-Commit ✅
- [ ] Run `npm run validate`
- [ ] Run `npm run format`
- [ ] Run `npm run test`
- [ ] Build succeeds: `npm run build`
- [ ] Dev server runs: `npm run dev`

### Pre-Release ✅
- [ ] All automated tests pass
- [ ] Manual testing complete
- [ ] Performance acceptable
- [ ] Documentation updated
- [ ] CHANGELOG updated
- [ ] Version bumped

### Post-Deployment ✅
- [ ] Verify deployed URL works
- [ ] Test on multiple devices
- [ ] Monitor error logs
- [ ] Check analytics (if implemented)
- [ ] Gather user feedback

## Continuous Integration

### Recommended CI/CD Pipeline

```yaml
# .github/workflows/ci.yml example
name: CI

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '16'
      - run: npm install
      - run: npm run validate
      - run: npm run lint:check
      - run: npm run build
```

## Reporting Issues

When reporting test failures, include:

1. **Environment:**
   - OS and version
   - Browser and version
   - Device type and model
   - Node.js version

2. **Steps to Reproduce:**
   - Commands run
   - Actions taken
   - Expected vs actual behavior

3. **Logs:**
   - Console errors
   - Build output
   - Validation results

4. **Screenshots/Videos:**
   - Visual issues
   - UI problems
   - Performance graphs

---

## Summary

This testing guide covers:
- ✅ Manual verification procedures
- ✅ Automated test execution
- ✅ Browser and device testing
- ✅ Performance monitoring
- ✅ Regression testing
- ✅ Troubleshooting common issues
- ✅ CI/CD recommendations

**Next Steps:**
1. Run through the Quick Verification
2. Complete Manual Testing Checklist
3. Test on target devices
4. Document any issues found

---

*Last Updated: December 30, 2024*
*Version: 1.0.0*
