# Spatial Gallery Implementation Guide

## Table of Contents
1. [Project Overview](#project-overview)
2. [Prerequisites](#prerequisites)
3. [Setup Instructions](#setup-instructions)
4. [PlayCanvas Configuration](#playcanvas-configuration)
5. [Asset Preparation](#asset-preparation)
6. [Script Integration](#script-integration)
7. [Testing and Debugging](#testing-and-debugging)
8. [Deployment](#deployment)
9. [Troubleshooting](#troubleshooting)

## Project Overview

The Spatial Gallery is a Mixed Reality Art Installation that allows users to place Gaussian Splat art objects in physical space using QR code anchors. The system uses PlayCanvas WebXR capabilities to create an immersive AR experience where photorealistic 3D art can be positioned, manipulated, and persisted in real-world environments.

### Key Features
- **QR Code Spatial Anchoring**: Physical QR codes establish coordinate systems
- **Gaussian Splat Art Objects**: High-fidelity 3D art rendered using cutting-edge splat technology
- **Spatial Persistence**: Object positions saved relative to anchor points
- **Multi-Device Support**: Works on smartphones, tablets, and AR headsets
- **Gesture Controls**: Touch and hand tracking for object manipulation
- **Performance Optimization**: LOD systems and adaptive quality settings

## Prerequisites

### Technical Requirements
- **PlayCanvas Account**: Free account at playcanvas.com
- **WebXR-Compatible Browser**:
  - Chrome 90+ (Android/Windows)
  - Safari 15+ (iOS 15.4+)
  - Edge 90+ (Windows/Android)
- **AR-Capable Device**:
  - Smartphone with ARCore (Android) or ARKit (iOS)
  - AR headset (HoloLens, Magic Leap, etc.)
  - Desktop with webcam (limited functionality)

### Development Tools
- Code editor (VS Code recommended)
- Image editing software (for QR code generation)
- 3D modeling software (Blender, Maya) for custom splats
- Git for version control (optional)

### Knowledge Requirements
- Basic JavaScript programming
- Understanding of 3D coordinate systems
- Familiarity with PlayCanvas Editor
- Basic knowledge of WebXR concepts

## Setup Instructions

### 1. Create PlayCanvas Project
```bash
# Clone or download the Spatial Gallery scripts
git clone https://your-repo/spatial-gallery.git
cd spatial-gallery
```

1. Go to [playcanvas.com](https://playcanvas.com) and create a new project
2. Choose "Empty Project" template
3. Name your project "Spatial Gallery"

### 2. Project Structure Setup
Create the following folder structure in your PlayCanvas project:
```
Assets/
├── Scripts/
│   ├── SpatialGalleryManager.js
│   ├── QRCodeTracker.js
│   ├── ArtObjectManager.js
│   ├── SpatialAnchorSystem.js
│   ├── GestureController.js
│   ├── GalleryUI.js
│   └── ArtObject.js
├── Splats/
│   ├── art_sculpture_01.ply
│   ├── art_painting_01.ply
│   ├── modern_art_01.splat
│   ├── abstract_piece_02.splat
│   └── (your Gaussian splat files - both .ply and .splat)
├── QR_Markers/
│   ├── anchor_primary.png
│   ├── anchor_secondary.png
│   └── (QR code marker images)
└── UI/
    ├── textures/
    └── fonts/
```

### 3. Upload Project Files
1. Upload all script files from the `scripts/` folder to your PlayCanvas Scripts folder
2. Upload your Gaussian splat (.ply) files to the Splats folder
3. Upload QR code marker images to the QR_Markers folder

## PlayCanvas Configuration

### 1. Scene Setup
Create the basic scene hierarchy:

```
Root
├── Camera (Entity)
│   └── Camera Component
│   └── Script Component (attach all main scripts here)
├── Directional Light (Entity)
│   └── Light Component
├── UI Canvas (Entity)
│   └── Screen Component
│   └── Element Component (Group)
└── (Art objects will be created dynamically)
```

### 2. Camera Configuration
Configure the camera for AR:
```javascript
// Camera component settings
Near Clip: 0.1
Far Clip: 1000
FOV: 45
Clear Color: [0, 0, 0, 0] // Transparent for AR
```

### 3. Script Attachment
Attach scripts to the Camera entity in this order:
1. `SpatialGalleryManager` (main controller)
2. `QRCodeTracker`
3. `ArtObjectManager`
4. `SpatialAnchorSystem`
5. `GestureController`
6. `GalleryUI`

### 4. Script Attributes Configuration

#### SpatialGalleryManager
```javascript
Art Assets: [Select your .ply files]
Splat Assets: [Select your .splat files]
QR Marker Images: [Select your QR marker images]
Max Art Objects: 5
Placement Distance: 1.5
```

#### QRCodeTracker
```javascript
Marker Images: [Same QR marker images]
Tracking Radius: 5.0
Min Confidence: 0.7
```

#### ArtObjectManager
```javascript
Art Assets: [Same .ply files as above]
Splat Assets: [Same .splat files as above]
Max Objects: 5
LOD Distances: [2, 5, 10]
Default Scale: 1.0
```

## Asset Preparation

### 1. Gaussian Splat Assets
Prepare your splat files in either supported format:

#### .ply Files (Recommended)
- **File format**: .ply (Gaussian splat format)
- **Size limit**: Under 50MB per file for web delivery
- **Optimization**: Use SuperSplat.ai to clean and optimize
- **Naming**: Use descriptive names (e.g., `classical_statue_david.ply`)
- **Performance**: Optimized rendering with PlayCanvas native gsplat component

#### .splat Files (Also Supported)
- **File format**: .splat (Binary splat format)
- **Size limit**: Under 100MB per file (typically more compact than .ply)
- **Processing**: Custom parser converts to renderable format
- **Naming**: Use descriptive names (e.g., `modern_sculpture_abstract.splat`)
- **Performance**: Point-based rendering with custom shaders

#### Using SuperSplat for Optimization
1. Visit [supersplat.ai](https://supersplat.ai)
2. Upload your raw splat file
3. Clean background and unwanted elements
4. Align to origin point
5. Export optimized .ply file
6. Download and upload to PlayCanvas

### 2. QR Code Generation
Create QR codes with the following data:

#### Primary Anchor
```
ANCHOR:PRIMARY:GALLERY_001
```

#### Secondary Anchors
```
ANCHOR:SECONDARY:GALLERY_001_N
ANCHOR:SECONDARY:GALLERY_001_E
ANCHOR:SECONDARY:GALLERY_001_S
ANCHOR:SECONDARY:GALLERY_001_W
```

#### Gallery Commands
```
GALLERY:EXHIBITION_MODE
GALLERY:CLEAR_ALL
GALLERY:SAVE_STATE
```

#### QR Code Specifications
- **Size**: 512x512 pixels minimum
- **Format**: PNG with transparent background
- **Error correction**: Medium (M) level
- **Quiet zone**: 4 modules minimum

### 3. Print and Install QR Codes
1. **Print size**: 15cm x 15cm (6" x 6") recommended
2. **Material**: Matte paper or laminated for durability
3. **Placement**: Eye level (1.2m - 1.8m from floor)
4. **Lighting**: Even, non-reflective lighting
5. **Mounting**: Flat against wall, no warping

## Script Integration

### 1. Main Controller Integration
The `SpatialGalleryManager` coordinates all systems:

```javascript
// In your main scene setup
var camera = app.root.findByName('Camera');

// Attach the main script
camera.addComponent('script');
camera.script.create('spatialGalleryManager', {
    attributes: {
        artAssets: [/* your splat assets */],
        qrMarkerImages: [/* your QR marker images */],
        maxArtObjects: 5,
        placementDistance: 1.5
    }
});
```

### 2. Event System Setup
The scripts communicate via events:

```javascript
// Example event listeners (handled automatically by scripts)
app.on('qr:detected', function(qrData) {
    console.log('QR detected:', qrData.id);
});

app.on('art:placed', function(artObject) {
    console.log('Art placed:', artObject.name);
});

app.on('gesture:tap', function(gestureData) {
    console.log('Tap at:', gestureData.worldPosition);
});
```

### 3. WebXR Configuration
Enable WebXR features in project settings:
1. Go to Project Settings → Rendering
2. Enable WebXR support
3. Configure supported XR types: AR, VR (optional)
4. Enable image tracking features

## Testing and Debugging

### 1. Desktop Testing
Test basic functionality without AR:
```javascript
// Add to your test scene
if (!app.xr.supported) {
    console.log('WebXR not supported, using fallback mode');
    // Test with mouse/keyboard controls
}
```

### 2. Mobile Testing
Test on AR-capable devices:
1. Build and publish your project
2. Access via HTTPS URL on mobile device
3. Grant camera permissions
4. Test QR code detection and tracking

### 3. Debug Tools
Enable debugging features:
```javascript
// In SpatialGalleryManager initialize method
this.debugMode = true; // Enable debug logging
this.showPerformanceInfo = true; // Show FPS and performance
```

### 4. Common Debug Checks
- [ ] QR codes are detected (check console for 'QR detected' messages)
- [ ] Spatial anchors are established (check for 'Anchor activated' messages)
- [ ] Art objects can be placed (check gesture system logs)
- [ ] Performance is acceptable (>30 FPS on mobile)
- [ ] Memory usage is reasonable (<500MB)

## Deployment

### 1. Build Configuration
Configure build settings:
```javascript
// In PlayCanvas build settings
Concatenate Scripts: true
Minify Scripts: true
Generate Source Maps: false (for production)
Preload: true
Bundle Assets: false (for streaming)
```

### 2. Publishing Options

#### Option A: PlayCanvas Hosting
1. Click "Publish" in PlayCanvas Editor
2. Choose "Web Download" or "PlayCanvas Hosting"
3. Configure domain and access settings
4. Share the generated URL

#### Option B: Self-Hosting
1. Download the build files
2. Upload to your web server
3. Ensure HTTPS is enabled (required for WebXR)
4. Configure proper MIME types for .ply files

### 3. Performance Optimization
For production deployment:
```javascript
// Optimize asset loading
app.assets.loadFromCache = true;

// Enable asset streaming
app.assets.prefix = 'https://your-cdn.com/assets/';

// Configure compression
app.configure({
    assetPrefix: 'https://your-cdn.com/',
    scriptPrefix: 'https://your-cdn.com/scripts/'
});
```

### 4. Browser Compatibility
Test on target browsers:
- Chrome on Android (ARCore devices)
- Safari on iOS (ARKit devices)
- Edge on Windows (limited AR support)
- Desktop browsers (fallback mode)

## Troubleshooting

### Common Issues and Solutions

#### QR Codes Not Detected
**Problem**: Camera doesn't detect QR codes
**Solutions**:
- Check camera permissions are granted
- Ensure adequate lighting
- Verify QR code size (minimum 10cm)
- Clean camera lens
- Check QR code data format

```javascript
// Debug QR detection
console.log('Camera stream active:', !!videoElement.srcObject);
console.log('QR detector available:', !!qrDetector);
```

#### Poor Tracking Performance
**Problem**: Spatial tracking is unstable
**Solutions**:
- Reduce maximum art objects
- Lower splat quality settings
- Improve lighting conditions
- Use more anchor points

```javascript
// Adjust performance settings
artManager.setLODLevel(2); // Lower quality
spatialGallery.maxArtObjects = 3; // Fewer objects
```

#### Memory Issues
**Problem**: App crashes or runs slowly
**Solutions**:
- Optimize splat file sizes
- Implement aggressive cleanup
- Reduce texture resolutions
- Monitor memory usage

```javascript
// Memory monitoring
setInterval(() => {
    if (performance.memory) {
        console.log('Memory usage:', performance.memory.usedJSHeapSize / 1024 / 1024, 'MB');
    }
}, 5000);
```

#### Gesture Recognition Problems
**Problem**: Touch gestures not working correctly
**Solutions**:
- Calibrate touch thresholds
- Check for conflicting event handlers
- Test on different device sizes
- Verify touch event propagation

```javascript
// Debug gesture system
gestureController.debugMode = true;
console.log('Active touches:', gestureController.touches.size);
```

### Browser-Specific Issues

#### iOS Safari
- Ensure iOS 15.4+ for WebXR support
- Camera permissions may need multiple attempts
- Performance may be limited on older devices

#### Android Chrome
- ARCore required for full functionality
- Some devices may have camera access issues
- Performance varies significantly by device

#### Desktop Browsers
- Limited AR functionality
- Use for development and testing
- Implement fallback interactions

### Performance Guidelines

#### Target Specifications
- **Mobile phones**: 30+ FPS, <300MB RAM
- **Tablets**: 45+ FPS, <500MB RAM
- **AR headsets**: 60+ FPS, <1GB RAM

#### Optimization Strategies
1. **LOD Systems**: Reduce quality based on distance
2. **Culling**: Hide objects outside view frustum
3. **Streaming**: Load assets on-demand
4. **Compression**: Use SOGS format for splats
5. **Batching**: Combine similar rendering operations

### Support Resources
- **PlayCanvas Forum**: [forum.playcanvas.com](https://forum.playcanvas.com)
- **WebXR Specification**: [immersive-web.github.io](https://immersive-web.github.io/)
- **Gaussian Splatting Resources**: [repo-sam.inria.fr/fungraph/3d-gaussian-splatting/](https://repo-sam.inria.fr/fungraph/3d-gaussian-splatting/)
- **SuperSplat Documentation**: [playcanvas.com/supersplat](https://playcanvas.com/supersplat)

## Next Steps

After successful implementation:
1. **User Testing**: Gather feedback from real users
2. **Content Expansion**: Add more art objects and exhibitions
3. **Social Features**: Enable sharing and collaboration
4. **Analytics**: Track usage patterns and performance
5. **Advanced Features**: Implement hand tracking, voice commands, etc.

Remember to iterate based on user feedback and performance metrics to create the best possible Mixed Reality art experience!