/**
 * Spatial Gallery Manager - Main application controller
 * Coordinates QR tracking, art placement, and user interaction
 */
var SpatialGalleryManager = pc.createScript('spatialGalleryManager');

SpatialGalleryManager.attributes.add('artAssets', {
    type: 'asset',
    assetType: 'gsplat',
    array: true,
    title: 'Art Splat Assets'
});

SpatialGalleryManager.attributes.add('qrMarkerImages', {
    type: 'asset',
    assetType: 'texture',
    array: true,
    title: 'QR Marker Images'
});

SpatialGalleryManager.attributes.add('maxArtObjects', {
    type: 'number',
    default: 5,
    title: 'Maximum Art Objects'
});

SpatialGalleryManager.attributes.add('placementDistance', {
    type: 'number',
    default: 1.5,
    title: 'Default Placement Distance'
});

SpatialGalleryManager.prototype.initialize = function() {
    // Core systems
    this.qrTracker = null;
    this.artManager = null;
    this.anchorSystem = null;
    this.gestureController = null;
    this.galleryUI = null;

    // State management
    this.isXRActive = false;
    this.currentAnchor = null;
    this.placedArtObjects = [];
    this.selectedArtObject = null;
    this.galleryMode = 'placement'; // 'placement', 'exhibition', 'edit'

    // Performance tracking
    this.frameCount = 0;
    this.lastFPSCheck = 0;
    this.currentFPS = 60;

    // Initialize subsystems
    this.initializeSubsystems();
    this.setupEventHandlers();
    this.setupXR();

    console.log('Spatial Gallery Manager initialized');
};

SpatialGalleryManager.prototype.initializeSubsystems = function() {
    // Initialize QR tracking system
    if (!this.entity.script.qrCodeTracker) {
        this.entity.addComponent('script');
        this.entity.script.create('qrCodeTracker', {
            attributes: {
                markerImages: this.qrMarkerImages
            }
        });
    }
    this.qrTracker = this.entity.script.qrCodeTracker;

    // Initialize art object manager
    if (!this.entity.script.artObjectManager) {
        this.entity.script.create('artObjectManager', {
            attributes: {
                artAssets: this.artAssets,
                maxObjects: this.maxArtObjects
            }
        });
    }
    this.artManager = this.entity.script.artObjectManager;

    // Initialize spatial anchor system
    if (!this.entity.script.spatialAnchorSystem) {
        this.entity.script.create('spatialAnchorSystem');
    }
    this.anchorSystem = this.entity.script.spatialAnchorSystem;

    // Initialize gesture controller
    if (!this.entity.script.gestureController) {
        this.entity.script.create('gestureController');
    }
    this.gestureController = this.entity.script.gestureController;

    // Initialize UI system
    if (!this.entity.script.galleryUI) {
        this.entity.script.create('galleryUI');
    }
    this.galleryUI = this.entity.script.galleryUI;
};

SpatialGalleryManager.prototype.setupEventHandlers = function() {
    // QR tracking events
    this.app.on('qr:detected', this.onQRDetected, this);
    this.app.on('qr:lost', this.onQRLost, this);
    this.app.on('qr:poseUpdated', this.onQRPoseUpdated, this);

    // Art object events
    this.app.on('art:placed', this.onArtPlaced, this);
    this.app.on('art:selected', this.onArtSelected, this);
    this.app.on('art:moved', this.onArtMoved, this);
    this.app.on('art:removed', this.onArtRemoved, this);

    // Gesture events
    this.app.on('gesture:tap', this.onGestureTap, this);
    this.app.on('gesture:pinch', this.onGesturePinch, this);
    this.app.on('gesture:rotate', this.onGestureRotate, this);
    this.app.on('gesture:longPress', this.onGestureLongPress, this);

    // UI events
    this.app.on('ui:modeChanged', this.onModeChanged, this);
    this.app.on('ui:artSelected', this.onUIArtSelected, this);
    this.app.on('ui:clearAll', this.onClearAll, this);

    // Application events
    this.app.on('update', this.onUpdate, this);
    window.addEventListener('beforeunload', this.onBeforeUnload.bind(this));
};

SpatialGalleryManager.prototype.setupXR = function() {
    if (!this.app.xr.supported) {
        console.warn('WebXR not supported on this device');
        this.showFallbackMode();
        return;
    }

    // Check for image tracking support
    if (!this.app.xr.imageTracking || !this.app.xr.imageTracking.supported) {
        console.warn('Image tracking not supported, using fallback tracking');
    }

    // XR session events
    this.app.xr.on('start', this.onXRStart, this);
    this.app.xr.on('end', this.onXREnd, this);
    this.app.xr.on('error', this.onXRError, this);

    // Auto-start AR when possible
    if (this.app.xr.isAvailable(pc.XRTYPE_AR)) {
        this.startARSession();
    }
};

SpatialGalleryManager.prototype.startARSession = function() {
    var camera = this.app.root.findByName('Camera');
    if (!camera) {
        console.error('Camera entity not found');
        return;
    }

    // Configure XR session with image tracking
    var sessionInit = {
        requiredFeatures: ['local'],
        optionalFeatures: ['hit-test', 'dom-overlay']
    };

    // Add image tracking if supported
    if (this.app.xr.imageTracking && this.app.xr.imageTracking.supported) {
        sessionInit.optionalFeatures.push('image-tracking');
    }

    this.app.xr.start(camera, pc.XRTYPE_AR, pc.XRSPACE_LOCAL, sessionInit);
};

SpatialGalleryManager.prototype.onXRStart = function() {
    console.log('XR session started');
    this.isXRActive = true;

    // Initialize image tracking with QR codes
    if (this.app.xr.imageTracking && this.app.xr.imageTracking.supported) {
        this.qrTracker.initializeImageTracking();
    }

    // Show AR UI
    this.galleryUI.showARInterface();

    // Enable performance monitoring
    this.enablePerformanceMonitoring();

    this.app.fire('spatialGallery:ready');
};

SpatialGalleryManager.prototype.onXREnd = function() {
    console.log('XR session ended');
    this.isXRActive = false;

    // Save current state
    this.saveGalleryState();

    // Hide AR UI
    this.galleryUI.hideARInterface();

    // Disable performance monitoring
    this.disablePerformanceMonitoring();
};

SpatialGalleryManager.prototype.onXRError = function(error) {
    console.error('XR Error:', error);
    this.showErrorMessage('AR session failed to start. Please check device compatibility.');
};

// QR Code Event Handlers
SpatialGalleryManager.prototype.onQRDetected = function(qrData) {
    console.log('QR detected:', qrData.id);

    // Set as current anchor if none exists
    if (!this.currentAnchor) {
        this.currentAnchor = qrData;
        this.anchorSystem.setActiveAnchor(qrData);

        // Load saved gallery state for this anchor
        this.loadGalleryStateForAnchor(qrData.id);

        // Show success feedback
        this.galleryUI.showAnchorEstablished(qrData.id);
    }

    // Handle special QR codes
    this.handleSpecialQRCode(qrData);
};

SpatialGalleryManager.prototype.onQRLost = function(qrData) {
    console.log('QR lost:', qrData.id);

    if (this.currentAnchor && this.currentAnchor.id === qrData.id) {
        // Switch to device-only tracking
        this.anchorSystem.fallbackToDeviceTracking();
        this.galleryUI.showTrackingLost();
    }
};

SpatialGalleryManager.prototype.onQRPoseUpdated = function(qrData) {
    if (this.currentAnchor && this.currentAnchor.id === qrData.id) {
        // Update anchor pose
        this.anchorSystem.updateAnchorPose(qrData);

        // Reposition all art objects relative to new anchor
        this.repositionArtObjects();
    }
};

SpatialGalleryManager.prototype.handleSpecialQRCode = function(qrData) {
    // Parse QR data for special commands
    if (qrData.data.startsWith('GALLERY:')) {
        var command = qrData.data.substring(8);

        switch (command) {
            case 'EXHIBITION_MODE':
                this.setGalleryMode('exhibition');
                this.loadCuratedExhibition();
                break;
            case 'CLEAR_ALL':
                this.clearAllArtObjects();
                break;
            case 'SAVE_STATE':
                this.saveGalleryState();
                this.galleryUI.showMessage('Gallery saved!');
                break;
        }
    }
};

// Art Object Event Handlers
SpatialGalleryManager.prototype.onArtPlaced = function(artObject) {
    console.log('Art placed:', artObject.name);

    this.placedArtObjects.push(artObject);

    // Save placement relative to current anchor
    if (this.currentAnchor) {
        this.anchorSystem.saveArtObjectRelativePosition(artObject, this.currentAnchor);
    }

    // Check performance limits
    if (this.placedArtObjects.length >= this.maxArtObjects) {
        this.galleryUI.showMessage('Maximum art objects reached');
    }

    // Update UI
    this.galleryUI.updateArtObjectCount(this.placedArtObjects.length);
};

SpatialGalleryManager.prototype.onArtSelected = function(artObject) {
    console.log('Art selected:', artObject.name);

    this.selectedArtObject = artObject;
    this.galleryUI.showArtObjectMenu(artObject);
    this.gestureController.enableManipulation(artObject);
};

SpatialGalleryManager.prototype.onArtMoved = function(artObject) {
    // Update saved position
    if (this.currentAnchor) {
        this.anchorSystem.saveArtObjectRelativePosition(artObject, this.currentAnchor);
    }
};

SpatialGalleryManager.prototype.onArtRemoved = function(artObject) {
    console.log('Art removed:', artObject.name);

    var index = this.placedArtObjects.indexOf(artObject);
    if (index > -1) {
        this.placedArtObjects.splice(index, 1);
    }

    // Remove from anchor system
    this.anchorSystem.removeArtObject(artObject);

    // Update UI
    this.galleryUI.updateArtObjectCount(this.placedArtObjects.length);
};

// Gesture Event Handlers
SpatialGalleryManager.prototype.onGestureTap = function(event) {
    if (this.galleryMode === 'placement') {
        // Place art object at tap location
        this.placeArtAtLocation(event.worldPosition);
    } else if (this.galleryMode === 'edit') {
        // Select art object at tap location
        var artObject = this.findArtObjectAtPosition(event.worldPosition);
        if (artObject) {
            this.app.fire('art:selected', artObject);
        }
    }
};

SpatialGalleryManager.prototype.onGesturePinch = function(event) {
    if (this.selectedArtObject) {
        // Scale selected art object
        var scale = this.selectedArtObject.getLocalScale();
        scale.mulScalar(event.scaleFactor);

        // Clamp scale limits
        var minScale = 0.1;
        var maxScale = 3.0;
        scale.x = pc.math.clamp(scale.x, minScale, maxScale);
        scale.y = pc.math.clamp(scale.y, minScale, maxScale);
        scale.z = pc.math.clamp(scale.z, minScale, maxScale);

        this.selectedArtObject.setLocalScale(scale);
        this.app.fire('art:moved', this.selectedArtObject);
    }
};

SpatialGalleryManager.prototype.onGestureRotate = function(event) {
    if (this.selectedArtObject) {
        // Rotate selected art object around Y axis
        var rotation = this.selectedArtObject.getLocalEulerAngles();
        rotation.y += event.rotationDelta * pc.math.RAD_TO_DEG;
        this.selectedArtObject.setLocalEulerAngles(rotation);
        this.app.fire('art:moved', this.selectedArtObject);
    }
};

SpatialGalleryManager.prototype.onGestureLongPress = function(event) {
    var artObject = this.findArtObjectAtPosition(event.worldPosition);
    if (artObject) {
        // Show context menu for art object
        this.galleryUI.showContextMenu(artObject, event.screenPosition);
    }
};

// UI Event Handlers
SpatialGalleryManager.prototype.onModeChanged = function(newMode) {
    console.log('Gallery mode changed to:', newMode);
    this.galleryMode = newMode;

    // Update gesture controller behavior
    this.gestureController.setMode(newMode);

    // Update UI state
    this.galleryUI.updateModeDisplay(newMode);
};

SpatialGalleryManager.prototype.onUIArtSelected = function(artAssetId) {
    // Set selected art for next placement
    this.artManager.setSelectedArt(artAssetId);
    this.galleryUI.showPlacementInstructions();
};

SpatialGalleryManager.prototype.onClearAll = function() {
    this.clearAllArtObjects();
};

// Core Methods
SpatialGalleryManager.prototype.placeArtAtLocation = function(worldPosition) {
    if (!this.artManager.hasSelectedArt()) {
        this.galleryUI.showMessage('Please select an art object first');
        return;
    }

    if (this.placedArtObjects.length >= this.maxArtObjects) {
        this.galleryUI.showMessage('Maximum art objects reached');
        return;
    }

    // Create art object at position
    var artObject = this.artManager.createArtObject(worldPosition);
    if (artObject) {
        this.app.fire('art:placed', artObject);
    }
};

SpatialGalleryManager.prototype.findArtObjectAtPosition = function(worldPosition) {
    var minDistance = Infinity;
    var closestArt = null;

    for (var i = 0; i < this.placedArtObjects.length; i++) {
        var art = this.placedArtObjects[i];
        var distance = art.getPosition().distance(worldPosition);

        if (distance < 0.5 && distance < minDistance) { // 0.5m selection radius
            minDistance = distance;
            closestArt = art;
        }
    }

    return closestArt;
};

SpatialGalleryManager.prototype.repositionArtObjects = function() {
    if (!this.currentAnchor) return;

    for (var i = 0; i < this.placedArtObjects.length; i++) {
        var artObject = this.placedArtObjects[i];
        this.anchorSystem.updateArtObjectPosition(artObject, this.currentAnchor);
    }
};

SpatialGalleryManager.prototype.clearAllArtObjects = function() {
    for (var i = this.placedArtObjects.length - 1; i >= 0; i--) {
        var artObject = this.placedArtObjects[i];
        this.artManager.removeArtObject(artObject);
        this.app.fire('art:removed', artObject);
    }

    this.selectedArtObject = null;
    this.galleryUI.hideArtObjectMenu();
};

SpatialGalleryManager.prototype.loadCuratedExhibition = function() {
    // Clear existing objects
    this.clearAllArtObjects();

    // Load predefined exhibition layout
    var exhibitionData = this.getExhibitionData();
    for (var i = 0; i < exhibitionData.objects.length; i++) {
        var objData = exhibitionData.objects[i];
        var position = this.anchorSystem.getWorldPositionFromRelative(objData.position, this.currentAnchor);
        var artObject = this.artManager.createArtObjectByIndex(objData.artIndex, position);

        if (artObject) {
            artObject.setLocalEulerAngles(objData.rotation);
            artObject.setLocalScale(objData.scale, objData.scale, objData.scale);
            this.app.fire('art:placed', artObject);
        }
    }
};

// State Persistence
SpatialGalleryManager.prototype.saveGalleryState = function() {
    if (!this.currentAnchor) return;

    var state = {
        anchorId: this.currentAnchor.id,
        objects: []
    };

    for (var i = 0; i < this.placedArtObjects.length; i++) {
        var artObject = this.placedArtObjects[i];
        var relativePos = this.anchorSystem.getRelativePosition(artObject, this.currentAnchor);

        state.objects.push({
            artIndex: artObject.artIndex,
            position: relativePos,
            rotation: artObject.getLocalEulerAngles(),
            scale: artObject.getLocalScale().x
        });
    }

    localStorage.setItem('spatialGallery_' + this.currentAnchor.id, JSON.stringify(state));
    console.log('Gallery state saved for anchor:', this.currentAnchor.id);
};

SpatialGalleryManager.prototype.loadGalleryStateForAnchor = function(anchorId) {
    var savedState = localStorage.getItem('spatialGallery_' + anchorId);
    if (!savedState) return;

    try {
        var state = JSON.parse(savedState);

        // Clear existing objects
        this.clearAllArtObjects();

        // Recreate saved objects
        for (var i = 0; i < state.objects.length; i++) {
            var objData = state.objects[i];
            var worldPos = this.anchorSystem.getWorldPositionFromRelative(objData.position, this.currentAnchor);
            var artObject = this.artManager.createArtObjectByIndex(objData.artIndex, worldPos);

            if (artObject) {
                artObject.setLocalEulerAngles(objData.rotation);
                artObject.setLocalScale(objData.scale, objData.scale, objData.scale);
                this.app.fire('art:placed', artObject);
            }
        }

        console.log('Gallery state loaded for anchor:', anchorId);
    } catch (error) {
        console.error('Failed to load gallery state:', error);
    }
};

// Performance Monitoring
SpatialGalleryManager.prototype.enablePerformanceMonitoring = function() {
    this.lastFPSCheck = performance.now();
    this.frameCount = 0;
};

SpatialGalleryManager.prototype.disablePerformanceMonitoring = function() {
    // Performance monitoring cleanup
};

SpatialGalleryManager.prototype.onUpdate = function(dt) {
    if (!this.isXRActive) return;

    // FPS monitoring
    this.frameCount++;
    var now = performance.now();
    if (now - this.lastFPSCheck >= 1000) {
        this.currentFPS = this.frameCount;
        this.frameCount = 0;
        this.lastFPSCheck = now;

        // Adjust quality based on performance
        this.adjustPerformanceSettings();
    }
};

SpatialGalleryManager.prototype.adjustPerformanceSettings = function() {
    if (this.currentFPS < 30) {
        // Reduce quality for better performance
        this.artManager.setLODLevel(2); // Lower quality
    } else if (this.currentFPS > 50) {
        // Increase quality
        this.artManager.setLODLevel(0); // Higher quality
    }
};

// Utility Methods
SpatialGalleryManager.prototype.getExhibitionData = function() {
    // Predefined exhibition layout
    return {
        objects: [
            { artIndex: 0, position: { x: 0, y: 0, z: -2 }, rotation: { x: 0, y: 0, z: 0 }, scale: 1.0 },
            { artIndex: 1, position: { x: -1.5, y: 0, z: -1 }, rotation: { x: 0, y: 45, z: 0 }, scale: 0.8 },
            { artIndex: 2, position: { x: 1.5, y: 0, z: -1 }, rotation: { x: 0, y: -45, z: 0 }, scale: 0.8 },
            { artIndex: 3, position: { x: 0, y: 1, z: -3 }, rotation: { x: 0, y: 0, z: 0 }, scale: 1.2 }
        ]
    };
};

SpatialGalleryManager.prototype.showFallbackMode = function() {
    console.log('Showing fallback mode for non-AR devices');
    this.galleryUI.showFallbackInterface();
    // Initialize desktop/mobile viewer mode
};

SpatialGalleryManager.prototype.showErrorMessage = function(message) {
    this.galleryUI.showError(message);
    console.error(message);
};

SpatialGalleryManager.prototype.onBeforeUnload = function() {
    // Save state before page unload
    this.saveGalleryState();
};