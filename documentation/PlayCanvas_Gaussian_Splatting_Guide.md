# PlayCanvas Gaussian Splatting Implementation Guide

## Table of Contents
1. [Introduction to Gaussian Splatting](#introduction-to-gaussian-splatting)
2. [PlayCanvas Gaussian Splatting Overview](#playcanvas-gaussian-splatting-overview)
3. [Setting Up Gaussian Splats](#setting-up-gaussian-splats)
4. [Advanced Implementation](#advanced-implementation)
5. [VR/WebXR Integration](#vrwebxr-integration)
6. [Performance Optimization](#performance-optimization)
7. [Tools and Workflow](#tools-and-workflow)
8. [Best Practices](#best-practices)

## Introduction to Gaussian Splatting

### What is Gaussian Splatting?
3D Gaussian Splatting is a revolutionary technique for capturing, representing, and rendering photorealistic 3D scenes. Unlike traditional polygonal meshes, Gaussian Splatting uses millions of small, semi-transparent elliptical splats to reconstruct detailed environments with exceptional visual fidelity.

### Key Advantages
- **Photorealistic Quality**: Captures real-world lighting and materials with unprecedented accuracy
- **Fast Rendering**: GPU-optimized rendering pipeline for real-time performance
- **Small File Sizes**: Efficient compression, especially with SOGS format (20x reduction)
- **Easy Capture**: Can be created from photos or videos using photogrammetry techniques
- **Web-Native**: Runs directly in browsers without plugins

### Use Cases
- Virtual museums and galleries
- Product visualization and e-commerce
- Architectural visualization
- Travel and tourism experiences
- Educational and training applications
- Automotive design reviews
- Real estate virtual tours

## PlayCanvas Gaussian Splatting Overview

### PlayCanvas Integration (2024-2025 Updates)
PlayCanvas has introduced comprehensive support for 3D Gaussian Splatting with:

- **Editor Integration**: Native support in PlayCanvas Editor (June 2024)
- **SuperSplat 2.0**: Advanced editing and optimization tools (February 2025)
- **SOGS Compression**: Self-Organizing Gaussians format for 20x size reduction
- **WebXR Support**: Full VR/AR integration for immersive experiences
- **React Integration**: Support for PlayCanvas React applications

### Supported Formats
- **PLY Files**: Standard Gaussian splat format (recommended)
- **SPLAT Files**: Binary splat format (also supported)
- **Compressed PLY**: Optimized format for web delivery
- **SOGS**: Latest compression format for maximum efficiency

## Setting Up Gaussian Splats

### Basic Workflow

#### 1. Asset Preparation

##### For .ply Files (Standard)
```javascript
// Load Gaussian splat asset (.ply)
var splatAsset = new pc.Asset('mySplat', 'gsplat', {
    url: 'path/to/splat.ply'
});

app.assets.add(splatAsset);
app.assets.load(splatAsset);

splatAsset.ready(function() {
    console.log('Gaussian splat (.ply) loaded');
});
```

##### For .splat Files (Binary)
```javascript
// Load .splat asset (requires custom handling)
var splatAsset = new pc.Asset('mySplat', 'binary', {
    url: 'path/to/splat.splat'
});

app.assets.add(splatAsset);
app.assets.load(splatAsset);

splatAsset.ready(function() {
    // .splat files require custom parsing
    // The ArtObjectManager handles this automatically
    console.log('Binary splat (.splat) loaded');
});
```

#### 2. Entity Setup
```javascript
// Create entity for Gaussian splat
var splatEntity = new pc.Entity('GaussianSplat');

// Add Gaussian splat component
splatEntity.addComponent('gsplat', {
    asset: splatAsset,
    material: customMaterial // Optional custom material
});

// Add to scene
app.root.addChild(splatEntity);
```

#### 3. Camera Configuration
```javascript
// Configure camera for optimal splat viewing
var camera = app.root.findByName('Camera');
camera.camera.nearClip = 0.1;
camera.camera.farClip = 1000;
camera.camera.fov = 45;

// Optional: Add orbit camera script for exploration
camera.addComponent('script');
camera.script.create('orbitCamera', {
    attributes: {
        inertiaFactor: 0.2,
        focusEntity: splatEntity,
        distanceMax: 50
    }
});
```

### Loading from External URLs
```javascript
// Dynamic loading from external source
var SplatLoader = pc.createScript('splatLoader');

SplatLoader.attributes.add('splatUrl', {
    type: 'string',
    title: 'Splat URL'
});

SplatLoader.prototype.initialize = function() {
    this.loadSplatFromUrl(this.splatUrl);
};

SplatLoader.prototype.loadSplatFromUrl = function(url) {
    var asset = new pc.Asset('dynamicSplat', 'gsplat', { url: url });

    this.app.assets.add(asset);
    this.app.assets.load(asset);

    asset.ready(function() {
        this.entity.addComponent('gsplat', {
            asset: asset
        });
    }.bind(this));

    asset.on('error', function(err) {
        console.error('Failed to load splat:', err);
    });
};
```

## Advanced Implementation

### Custom Shader Effects
```javascript
// Custom splat material with animation
var CustomSplatMaterial = pc.createScript('customSplatMaterial');

CustomSplatMaterial.prototype.initialize = function() {
    var device = this.app.graphicsDevice;

    // Custom vertex shader for splat animation
    var vertexShader = `
        attribute vec3 vertex_position;
        attribute vec4 vertex_color;
        attribute vec3 vertex_normal;

        uniform mat4 matrix_viewProjection;
        uniform mat4 matrix_model;
        uniform float time;
        uniform float animationStrength;

        varying vec4 vColor;

        void main(void) {
            vec3 pos = vertex_position;

            // Add time-based animation
            pos.y += sin(time + pos.x * 0.1) * animationStrength;

            vec4 worldPos = matrix_model * vec4(pos, 1.0);
            gl_Position = matrix_viewProjection * worldPos;

            vColor = vertex_color;
        }
    `;

    var fragmentShader = `
        precision mediump float;

        varying vec4 vColor;
        uniform float opacity;

        void main(void) {
            gl_FragColor = vec4(vColor.rgb, vColor.a * opacity);
        }
    `;

    this.material = new pc.Material();
    this.material.shader = new pc.Shader(device, {
        vertex: vertexShader,
        fragment: fragmentShader
    });

    // Set material parameters
    this.material.setParameter('time', 0);
    this.material.setParameter('animationStrength', 0.1);
    this.material.setParameter('opacity', 1.0);

    // Apply to splat entity
    this.entity.gsplat.material = this.material;
};

CustomSplatMaterial.prototype.update = function(dt) {
    // Update animation time
    var time = this.material.getParameter('time') + dt;
    this.material.setParameter('time', time);
};
```

### Splat Transitions and Animation
```javascript
var SplatTransition = pc.createScript('splatTransition');

SplatTransition.attributes.add('splats', {
    type: 'asset',
    assetType: 'gsplat',
    array: true,
    title: 'Splat Assets'
});

SplatTransition.attributes.add('transitionDuration', {
    type: 'number',
    default: 2.0,
    title: 'Transition Duration'
});

SplatTransition.prototype.initialize = function() {
    this.currentSplatIndex = 0;
    this.isTransitioning = false;
    this.transitionTimer = 0;

    if (this.splats.length > 0) {
        this.loadSplat(0);
    }
};

SplatTransition.prototype.loadSplat = function(index) {
    if (index >= 0 && index < this.splats.length) {
        var asset = this.splats[index];

        if (this.entity.gsplat) {
            this.entity.removeComponent('gsplat');
        }

        this.entity.addComponent('gsplat', {
            asset: asset
        });

        this.currentSplatIndex = index;
    }
};

SplatTransition.prototype.nextSplat = function() {
    if (!this.isTransitioning && this.splats.length > 1) {
        this.isTransitioning = true;
        this.transitionTimer = 0;

        var nextIndex = (this.currentSplatIndex + 1) % this.splats.length;

        // Start transition effect
        this.app.fire('splat:transitionStart');

        setTimeout(() => {
            this.loadSplat(nextIndex);
            this.isTransitioning = false;
            this.app.fire('splat:transitionEnd');
        }, this.transitionDuration * 1000);
    }
};

SplatTransition.prototype.update = function(dt) {
    if (this.isTransitioning) {
        this.transitionTimer += dt;
        var progress = this.transitionTimer / this.transitionDuration;

        // Update transition effects
        this.app.fire('splat:transitionProgress', progress);
    }
};
```

### Multiple Splat Management
```javascript
var SplatManager = pc.createScript('splatManager');

SplatManager.prototype.initialize = function() {
    this.splats = [];
    this.splatEntities = new Map();
    this.activeRadius = 50; // Only render splats within this radius
};

SplatManager.prototype.addSplat = function(asset, position, scale) {
    var entity = new pc.Entity(`splat_${this.splats.length}`);
    entity.setPosition(position);
    entity.setLocalScale(scale, scale, scale);

    entity.addComponent('gsplat', {
        asset: asset
    });

    this.app.root.addChild(entity);

    var splatData = {
        entity: entity,
        asset: asset,
        position: position,
        isVisible: true
    };

    this.splats.push(splatData);
    this.splatEntities.set(entity.getGuid(), splatData);

    return entity;
};

SplatManager.prototype.update = function(dt) {
    // Frustum culling and LOD for splats
    var camera = this.app.root.findByName('Camera');
    var cameraPos = camera.getPosition();

    for (var i = 0; i < this.splats.length; i++) {
        var splat = this.splats[i];
        var distance = splat.position.distance(cameraPos);

        // Enable/disable based on distance
        var shouldBeVisible = distance < this.activeRadius;

        if (splat.isVisible !== shouldBeVisible) {
            splat.entity.enabled = shouldBeVisible;
            splat.isVisible = shouldBeVisible;
        }
    }
};
```

## VR/WebXR Integration

### Basic VR Setup
```javascript
var VRSplatViewer = pc.createScript('vrSplatViewer');

VRSplatViewer.prototype.initialize = function() {
    this.camera = this.entity.camera;

    // Check WebXR support
    if (this.app.xr.supported) {
        this.setupVRControls();
    }
};

VRSplatViewer.prototype.setupVRControls = function() {
    // Enable VR
    var button = document.createElement('button');
    button.textContent = 'Enter VR';
    button.onclick = () => {
        if (this.app.xr.active) {
            this.app.xr.end();
        } else {
            this.app.xr.start(this.camera, pc.XRTYPE_VR, pc.XRSPACE_LOCAL);
        }
    };
    document.body.appendChild(button);

    // VR session events
    this.app.xr.on('start', () => {
        console.log('VR session started');
        this.onVRStart();
    });

    this.app.xr.on('end', () => {
        console.log('VR session ended');
        this.onVREnd();
    });

    // Controller input
    this.app.xr.input.on('select', this.onControllerSelect, this);
};

VRSplatViewer.prototype.onVRStart = function() {
    // Optimize settings for VR
    this.app.graphicsDevice.maxAnisotropy = 1;

    // Adjust splat rendering for VR
    var splats = this.app.root.find(function(entity) {
        return entity.gsplat;
    });

    splats.forEach(function(entity) {
        // Reduce splat complexity for VR performance
        if (entity.gsplat.material) {
            entity.gsplat.material.setParameter('lodBias', 0.5);
        }
    });
};

VRSplatViewer.prototype.onControllerSelect = function(inputSource) {
    // Raycast from controller
    var ray = inputSource.getOrigin();
    var direction = inputSource.getDirection();

    // Find splat intersections
    var result = this.app.systems.rigidbody.raycastFirst(
        ray,
        ray.clone().add(direction.clone().scale(100))
    );

    if (result && result.entity.gsplat) {
        // Interact with splat
        this.interactWithSplat(result.entity);
    }
};

VRSplatViewer.prototype.interactWithSplat = function(splatEntity) {
    // Example: Teleport to splat location
    var vrCamera = this.app.xr.camera.parent;
    var targetPos = splatEntity.getPosition();
    targetPos.y += 1.7; // Eye height

    vrCamera.setPosition(targetPos);

    // Haptic feedback
    var inputSources = this.app.xr.input.inputSources;
    for (var i = 0; i < inputSources.length; i++) {
        if (inputSources[i].gamepad && inputSources[i].gamepad.hapticActuators) {
            inputSources[i].gamepad.hapticActuators[0].pulse(0.5, 100);
        }
    }
};
```

### AR Integration
```javascript
var ARSplatViewer = pc.createScript('arSplatViewer');

ARSplatViewer.prototype.initialize = function() {
    this.camera = this.entity.camera;
    this.placedSplats = [];

    if (this.app.xr.isAvailable(pc.XRTYPE_AR)) {
        this.setupARControls();
    }
};

ARSplatViewer.prototype.setupARControls = function() {
    var arButton = document.createElement('button');
    arButton.textContent = 'Start AR';
    arButton.onclick = () => {
        this.app.xr.start(this.camera, pc.XRTYPE_AR, pc.XRSPACE_LOCAL);
    };
    document.body.appendChild(arButton);

    this.app.xr.on('start', () => {
        this.onARStart();
    });

    // Touch input for AR placement
    this.app.touch.on(pc.EVENT_TOUCHSTART, this.onTouchStart, this);
};

ARSplatViewer.prototype.onARStart = function() {
    // Enable hit testing for surface detection
    if (this.app.xr.hitTest.supported) {
        this.app.xr.hitTest.start();
    }
};

ARSplatViewer.prototype.onTouchStart = function(event) {
    if (!this.app.xr.active) return;

    var touch = event.touches[0];
    var hitTestResults = this.app.xr.hitTest.test(touch.x, touch.y);

    if (hitTestResults.length > 0) {
        var hitPose = hitTestResults[0].pose;
        this.placeSplatAtLocation(hitPose.position, hitPose.rotation);
    }
};

ARSplatViewer.prototype.placeSplatAtLocation = function(position, rotation) {
    // Create splat entity at real-world location
    var splatEntity = new pc.Entity('AR_Splat');
    splatEntity.setPosition(position);
    splatEntity.setRotation(rotation);

    // Load predefined splat
    if (this.splatAsset) {
        splatEntity.addComponent('gsplat', {
            asset: this.splatAsset
        });
    }

    this.app.root.addChild(splatEntity);
    this.placedSplats.push(splatEntity);
};
```

### VR Performance Optimizations
```javascript
var VRSplatOptimizer = pc.createScript('vrSplatOptimizer');

VRSplatOptimizer.prototype.initialize = function() {
    this.vrActive = false;

    this.app.xr.on('start', () => {
        this.vrActive = true;
        this.applyVROptimizations();
    });

    this.app.xr.on('end', () => {
        this.vrActive = false;
        this.removeVROptimizations();
    });
};

VRSplatOptimizer.prototype.applyVROptimizations = function() {
    // Reduce rendering quality for VR performance
    var splats = this.app.root.find(function(entity) {
        return entity.gsplat;
    });

    splats.forEach(function(entity) {
        var gsplat = entity.gsplat;

        // Store original settings
        entity._originalSplatSettings = {
            pointSize: gsplat.pointSize || 1.0,
            sortMode: gsplat.sortMode || pc.GSPLAT_SORT_DEPTH
        };

        // Apply VR optimizations
        gsplat.pointSize = 0.8; // Smaller splats
        gsplat.sortMode = pc.GSPLAT_SORT_NONE; // Disable sorting for performance

        // Enable instancing if available
        if (gsplat.enableInstancing !== undefined) {
            gsplat.enableInstancing = true;
        }
    });

    // Reduce overall rendering quality
    this.app.graphicsDevice.maxPixelRatio = 0.8;
};

VRSplatOptimizer.prototype.removeVROptimizations = function() {
    // Restore original settings
    var splats = this.app.root.find(function(entity) {
        return entity.gsplat && entity._originalSplatSettings;
    });

    splats.forEach(function(entity) {
        var gsplat = entity.gsplat;
        var original = entity._originalSplatSettings;

        gsplat.pointSize = original.pointSize;
        gsplat.sortMode = original.sortMode;

        delete entity._originalSplatSettings;
    });

    // Restore rendering quality
    this.app.graphicsDevice.maxPixelRatio = 1.0;
};
```

## Performance Optimization

### LOD System for Splats
```javascript
var SplatLOD = pc.createScript('splatLOD');

SplatLOD.attributes.add('distances', {
    type: 'number',
    array: true,
    default: [10, 25, 50],
    title: 'LOD Distances'
});

SplatLOD.prototype.initialize = function() {
    this.camera = this.app.root.findByName('Camera');
    this.originalPointSize = this.entity.gsplat.pointSize || 1.0;
};

SplatLOD.prototype.update = function(dt) {
    if (!this.camera || !this.entity.gsplat) return;

    var distance = this.entity.getPosition().distance(this.camera.getPosition());
    var lodLevel = this.calculateLOD(distance);

    this.applyLOD(lodLevel);
};

SplatLOD.prototype.calculateLOD = function(distance) {
    for (var i = 0; i < this.distances.length; i++) {
        if (distance < this.distances[i]) {
            return i;
        }
    }
    return this.distances.length; // Furthest LOD
};

SplatLOD.prototype.applyLOD = function(level) {
    var gsplat = this.entity.gsplat;

    switch (level) {
        case 0: // Close
            gsplat.pointSize = this.originalPointSize;
            gsplat.enabled = true;
            break;
        case 1: // Medium
            gsplat.pointSize = this.originalPointSize * 0.7;
            gsplat.enabled = true;
            break;
        case 2: // Far
            gsplat.pointSize = this.originalPointSize * 0.5;
            gsplat.enabled = true;
            break;
        default: // Very far
            gsplat.enabled = false;
            break;
    }
};
```

### Memory Management
```javascript
var SplatMemoryManager = pc.createScript('splatMemoryManager');

SplatMemoryManager.prototype.initialize = function() {
    this.loadedSplats = new Map();
    this.maxLoadedSplats = 5;
    this.memoryThreshold = 500 * 1024 * 1024; // 500MB
};

SplatMemoryManager.prototype.loadSplat = function(asset, entity) {
    // Check memory usage
    if (this.getMemoryUsage() > this.memoryThreshold) {
        this.unloadOldestSplat();
    }

    // Check splat count
    if (this.loadedSplats.size >= this.maxLoadedSplats) {
        this.unloadOldestSplat();
    }

    // Load splat
    entity.addComponent('gsplat', { asset: asset });

    this.loadedSplats.set(entity.getGuid(), {
        entity: entity,
        asset: asset,
        loadTime: Date.now()
    });
};

SplatMemoryManager.prototype.unloadOldestSplat = function() {
    var oldest = null;
    var oldestTime = Date.now();

    this.loadedSplats.forEach(function(splat, guid) {
        if (splat.loadTime < oldestTime) {
            oldestTime = splat.loadTime;
            oldest = { guid: guid, splat: splat };
        }
    });

    if (oldest) {
        oldest.splat.entity.removeComponent('gsplat');
        this.loadedSplats.delete(oldest.guid);
    }
};

SplatMemoryManager.prototype.getMemoryUsage = function() {
    // Estimate memory usage (simplified)
    var usage = 0;
    this.loadedSplats.forEach(function(splat) {
        if (splat.asset.resource) {
            usage += splat.asset.resource.byteLength || 50 * 1024 * 1024; // Estimate
        }
    });
    return usage;
};
```

## Tools and Workflow

### SuperSplat Integration
SuperSplat is the official PlayCanvas tool for editing and optimizing Gaussian splats:

1. **Access SuperSplat**: Visit https://superspl.at/editor
2. **Import PLY Files**: Drag and drop your splat files
3. **Edit and Optimize**: Clean up backgrounds, align origins, compress data
4. **Export**: Download optimized PLY files for PlayCanvas

### Capture Workflow
```bash
# Using Nerfstudio for splat generation
ns-train splatfacto --data path/to/images

# Export to PLY format
ns-export gaussian-splat --load-config outputs/my-scene/splatfacto/config.yml --output-dir exports/
```

### Integration Script
```javascript
// Automated workflow script
var SplatWorkflow = pc.createScript('splatWorkflow');

SplatWorkflow.prototype.processSplatFile = function(file) {
    // 1. Upload to SuperSplat API (if available)
    this.uploadToSuperSplat(file)
        .then(optimizedFile => {
            // 2. Create asset in PlayCanvas
            return this.createPlayCanvasAsset(optimizedFile);
        })
        .then(asset => {
            // 3. Add to scene
            return this.addToScene(asset);
        })
        .catch(error => {
            console.error('Workflow error:', error);
        });
};

SplatWorkflow.prototype.createPlayCanvasAsset = function(file) {
    return new Promise((resolve, reject) => {
        var asset = new pc.Asset(file.name, 'gsplat', {
            url: URL.createObjectURL(file)
        });

        this.app.assets.add(asset);
        this.app.assets.load(asset);

        asset.ready(() => resolve(asset));
        asset.on('error', reject);
    });
};
```

## Best Practices

### 1. File Optimization
- Always use SuperSplat to clean and optimize splats before importing
- Enable SOGS compression for maximum size reduction
- Remove background elements and unnecessary splats
- Align splats to world origin for consistent positioning

### 2. Performance Guidelines
- Implement LOD systems for large scenes
- Use frustum culling to disable off-screen splats
- Limit concurrent splat loading based on device capabilities
- Monitor memory usage and implement cleanup strategies

### 3. VR Considerations
- Reduce splat complexity for VR to maintain 90fps
- Implement distance-based culling more aggressively
- Use lower point sizes to reduce GPU load
- Test on target VR devices early and often

### 4. User Experience
- Provide loading indicators for large splat files
- Implement smooth transitions between splats
- Add interactive elements like teleportation points
- Consider accessibility features for VR navigation

### 5. Development Tips
- Start with small, optimized splats for prototyping
- Use the PlayCanvas profiler to monitor performance
- Test across different devices and browsers
- Keep splat files under 50MB when possible for web delivery

### Common Issues and Solutions

#### VR Rendering Problems
```javascript
// Fix for splats appearing too large in VR
VRSplatFix.prototype.initialize = function() {
    this.app.xr.on('start', () => {
        var splats = this.app.root.find(entity => entity.gsplat);
        splats.forEach(entity => {
            // Adjust scale for VR
            var currentScale = entity.getLocalScale();
            entity.setLocalScale(
                currentScale.x * 0.5,
                currentScale.y * 0.5,
                currentScale.z * 0.5
            );
        });
    });
};
```

#### Loading Optimization
```javascript
// Progressive loading for large splats
var ProgressiveLoader = pc.createScript('progressiveLoader');

ProgressiveLoader.prototype.loadSplatProgressively = function(asset) {
    // Load low-resolution version first
    var lowResAsset = this.createLowResVersion(asset);
    this.entity.addComponent('gsplat', { asset: lowResAsset });

    // Replace with high-resolution when loaded
    asset.ready(() => {
        this.entity.gsplat.asset = asset;
    });
};
```

This comprehensive guide provides everything needed to implement Gaussian Splatting in PlayCanvas applications, including advanced VR/WebXR integration and performance optimization techniques.