/**
 * QR Code Tracker - Standalone Version
 * Handles QR code detection and tracking for spatial anchoring
 */

export class QRCodeTracker {
    constructor(app) {
        this.app = app;
        this.trackedImages = new Map();
        this.isEnabled = false;
        this.debugMode = true;

        this.initialize();
    }

    initialize() {
        if (this.debugMode) {
            console.log('📷 QRCodeTracker: Initializing...');
        }

        // Check if image tracking is supported
        if (this.app.xr && this.app.xr.imageTracking && this.app.xr.imageTracking.supported) {
            this.setupImageTracking();
        } else {
            console.warn('📷 Image tracking not supported on this device');
        }
    }

    setupImageTracking() {
        // Set up event listeners for image tracking
        this.app.xr.imageTracking.on('tracking', (image) => this.onImageTracking(image));
        this.app.xr.imageTracking.on('lost', (image) => this.onImageLost(image));

        if (this.debugMode) {
            console.log('📷 Image tracking event listeners set up');
        }
    }

    addQRCode(id, imageUrl, physicalWidth = 0.15) {
        if (!this.app.xr.imageTracking.supported) {
            console.warn('📷 Cannot add QR code: Image tracking not supported');
            return false;
        }

        try {
            // Add the image to the tracking system
            this.app.xr.imageTracking.add(id, imageUrl, physicalWidth);

            if (this.debugMode) {
                console.log(`📷 Added QR code for tracking: ${id}`);
            }

            return true;
        } catch (error) {
            console.error(`📷 Failed to add QR code ${id}:`, error);
            return false;
        }
    }

    removeQRCode(id) {
        if (!this.app.xr.imageTracking.supported) {
            return false;
        }

        try {
            this.app.xr.imageTracking.remove(id);
            this.trackedImages.delete(id);

            if (this.debugMode) {
                console.log(`📷 Removed QR code from tracking: ${id}`);
            }

            return true;
        } catch (error) {
            console.error(`📷 Failed to remove QR code ${id}:`, error);
            return false;
        }
    }

    onImageTracking(image) {
        const imageData = {
            id: image.name,
            transform: image.transform.clone(),
            width: image.width,
            height: image.height,
            tracking: true,
            lastSeenTime: Date.now()
        };

        this.trackedImages.set(image.name, imageData);

        if (this.debugMode) {
            console.log(`📷 QR Code detected: ${image.name}`, imageData);
        }

        // Emit custom event
        this.app.fire('qr:detected', imageData);
    }

    onImageLost(image) {
        const trackedImage = this.trackedImages.get(image.name);

        if (trackedImage) {
            trackedImage.tracking = false;
            trackedImage.lastLostTime = Date.now();

            if (this.debugMode) {
                console.log(`📷 QR Code lost: ${image.name}`);
            }

            // Emit custom event
            this.app.fire('qr:lost', trackedImage);
        }
    }

    isTracking(qrId) {
        const image = this.trackedImages.get(qrId);
        return image && image.tracking;
    }

    getTrackedImage(qrId) {
        return this.trackedImages.get(qrId) || null;
    }

    getAllTrackedImages() {
        return Array.from(this.trackedImages.values());
    }

    getActiveImages() {
        return Array.from(this.trackedImages.values()).filter(image => image.tracking);
    }

    enable() {
        this.isEnabled = true;
        if (this.debugMode) {
            console.log('📷 QR Code tracking enabled');
        }
    }

    disable() {
        this.isEnabled = false;
        if (this.debugMode) {
            console.log('📷 QR Code tracking disabled');
        }
    }

    getDebugInfo() {
        return {
            supported: this.app.xr.imageTracking?.supported || false,
            enabled: this.isEnabled,
            totalImages: this.trackedImages.size,
            activeImages: this.getActiveImages().length,
            trackedImages: Array.from(this.trackedImages.keys())
        };
    }

    destroy() {
        // Clean up all tracked images
        this.trackedImages.clear();

        if (this.debugMode) {
            console.log('🔥 QRCodeTracker destroyed');
        }
    }
}