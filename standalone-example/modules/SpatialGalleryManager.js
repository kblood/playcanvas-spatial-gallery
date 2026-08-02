/**
 * Spatial Gallery Manager - Standalone Version
 * Converted from PlayCanvas Script Component to ES Module
 */

export class SpatialGalleryManager {
    constructor(app, cameraEntity) {
        this.app = app;
        this.entity = cameraEntity;

        // Configuration
        this.maxArtObjects = 10;
        this.placementDistance = 1.5;
        this.debugMode = true;

        // State
        this.artObjects = [];
        this.spatialAnchors = new Map();
        this.isInitialized = false;

        this.initialize();
    }

    initialize() {
        if (this.debugMode) {
            console.log('🎨 SpatialGalleryManager: Initializing...');
        }

        // Set up event listeners
        this.setupEventListeners();

        // Initialize subsystems
        this.initializeSubsystems();

        this.isInitialized = true;

        if (this.debugMode) {
            console.log('✅ SpatialGalleryManager: Initialization complete');
        }
    }

    setupEventListeners() {
        // XR events
        if (this.app.xr) {
            this.app.xr.on('start', () => this.onXRStart());
            this.app.xr.on('end', () => this.onXREnd());

            // Image tracking events (for QR codes)
            if (this.app.xr.imageTracking && this.app.xr.imageTracking.supported) {
                this.app.xr.imageTracking.on('tracking', (image) => this.onImageTracked(image));
                this.app.xr.imageTracking.on('lost', (image) => this.onImageLost(image));
            }
        }

        // Input events
        if (this.app.mouse) {
            this.app.mouse.on('mousedown', (event) => this.onMouseDown(event));
        }

        if (this.app.touch) {
            this.app.touch.on('touchstart', (event) => this.onTouchStart(event));
        }

        // Application events
        this.app.on('update', (dt) => this.update(dt));
    }

    initializeSubsystems() {
        // In a full implementation, this would initialize:
        // - QRCodeTracker
        // - ArtObjectManager
        // - SpatialAnchorSystem
        // - GestureController
        // - GalleryUI

        if (this.debugMode) {
            console.log('🔧 SpatialGalleryManager: Subsystems initialized (placeholder)');
        }
    }

    onXRStart() {
        if (this.debugMode) {
            console.log('🥽 XR Session started');
        }

        // Enable XR-specific features
        this.enableXRMode();
    }

    onXREnd() {
        if (this.debugMode) {
            console.log('🥽 XR Session ended');
        }

        // Disable XR-specific features
        this.disableXRMode();
    }

    enableXRMode() {
        // Configure for XR environment
        if (this.debugMode) {
            console.log('🔧 Enabling XR mode features');
        }
    }

    disableXRMode() {
        // Return to desktop mode
        if (this.debugMode) {
            console.log('🔧 Disabling XR mode features');
        }
    }

    onImageTracked(image) {
        if (this.debugMode) {
            console.log('📷 QR Code detected:', image.name);
        }

        // Handle QR code detection
        this.handleQRCodeDetection(image);
    }

    onImageLost(image) {
        if (this.debugMode) {
            console.log('📷 QR Code lost:', image.name);
        }

        // Handle QR code loss
        this.handleQRCodeLoss(image);
    }

    handleQRCodeDetection(image) {
        // Create or update spatial anchor
        const anchorId = image.name;

        if (!this.spatialAnchors.has(anchorId)) {
            const anchor = {
                id: anchorId,
                transform: image.transform,
                artObjects: [],
                active: true
            };

            this.spatialAnchors.set(anchorId, anchor);

            if (this.debugMode) {
                console.log('⚓ Created spatial anchor:', anchorId);
            }
        } else {
            // Update existing anchor
            const anchor = this.spatialAnchors.get(anchorId);
            anchor.transform = image.transform;
            anchor.active = true;
        }
    }

    handleQRCodeLoss(image) {
        const anchorId = image.name;
        const anchor = this.spatialAnchors.get(anchorId);

        if (anchor) {
            anchor.active = false;

            if (this.debugMode) {
                console.log('⚓ Spatial anchor lost:', anchorId);
            }
        }
    }

    onMouseDown(event) {
        if (event.button === 0) { // Left click
            this.handlePointerInput(event.x, event.y);
        }
    }

    onTouchStart(event) {
        if (event.touches.length === 1) {
            const touch = event.touches[0];
            this.handlePointerInput(touch.x, touch.y);
        }
    }

    handlePointerInput(screenX, screenY) {
        // Convert screen coordinates to world ray
        const camera = this.entity.camera;
        const ray = camera.screenToWorld(screenX, screenY, camera.farClip);

        // Perform raycast to find placement position
        // In a full implementation, this would use proper physics raycasting

        if (this.debugMode) {
            console.log('👆 Pointer input at screen:', screenX, screenY);
        }
    }

    placeArtObject(position, anchorId = null) {
        if (this.artObjects.length >= this.maxArtObjects) {
            console.warn('⚠️ Maximum art objects reached');
            return null;
        }

        // Create art object (placeholder implementation)
        const artObject = {
            id: `art_${Date.now()}`,
            position: position.clone(),
            anchorId: anchorId,
            entity: null // Would be actual PlayCanvas entity
        };

        this.artObjects.push(artObject);

        if (anchorId && this.spatialAnchors.has(anchorId)) {
            this.spatialAnchors.get(anchorId).artObjects.push(artObject);
        }

        if (this.debugMode) {
            console.log('🎨 Placed art object:', artObject.id, 'at', position.toString());
        }

        return artObject;
    }

    removeArtObject(artObjectId) {
        const index = this.artObjects.findIndex(obj => obj.id === artObjectId);

        if (index !== -1) {
            const artObject = this.artObjects[index];

            // Remove from anchor if associated
            if (artObject.anchorId && this.spatialAnchors.has(artObject.anchorId)) {
                const anchor = this.spatialAnchors.get(artObject.anchorId);
                const anchorIndex = anchor.artObjects.findIndex(obj => obj.id === artObjectId);
                if (anchorIndex !== -1) {
                    anchor.artObjects.splice(anchorIndex, 1);
                }
            }

            // Destroy entity if it exists
            if (artObject.entity) {
                artObject.entity.destroy();
            }

            this.artObjects.splice(index, 1);

            if (this.debugMode) {
                console.log('🗑️ Removed art object:', artObjectId);
            }

            return true;
        }

        return false;
    }

    clearAllArtObjects() {
        const count = this.artObjects.length;

        // Destroy all entities
        this.artObjects.forEach(artObject => {
            if (artObject.entity) {
                artObject.entity.destroy();
            }
        });

        // Clear arrays
        this.artObjects = [];

        // Clear from anchors
        this.spatialAnchors.forEach(anchor => {
            anchor.artObjects = [];
        });

        if (this.debugMode) {
            console.log(`🗑️ Cleared ${count} art objects`);
        }

        return count;
    }

    update(deltaTime) {
        // Update all subsystems
        this.updateArtObjects(deltaTime);
        this.updateSpatialAnchors(deltaTime);
    }

    updateArtObjects(deltaTime) {
        // Update art object animations, positions, etc.
        this.artObjects.forEach(artObject => {
            if (artObject.entity) {
                // Update art object logic
            }
        });
    }

    updateSpatialAnchors(deltaTime) {
        // Update spatial anchor positions based on tracking
        this.spatialAnchors.forEach(anchor => {
            if (anchor.active) {
                // Update art objects relative to anchor
                anchor.artObjects.forEach(artObject => {
                    // Transform art object position relative to anchor
                });
            }
        });
    }

    getDebugInfo() {
        return {
            isInitialized: this.isInitialized,
            artObjectCount: this.artObjects.length,
            spatialAnchorCount: this.spatialAnchors.size,
            activeAnchors: Array.from(this.spatialAnchors.values()).filter(anchor => anchor.active).length,
            maxArtObjects: this.maxArtObjects
        };
    }

    destroy() {
        // Clean up resources
        this.clearAllArtObjects();
        this.spatialAnchors.clear();

        if (this.debugMode) {
            console.log('🔥 SpatialGalleryManager destroyed');
        }
    }
}