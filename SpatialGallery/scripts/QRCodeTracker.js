/**
 * QR Code Tracker - WebXR Image Tracking for QR code detection
 * Handles QR code detection, tracking, and spatial anchor establishment
 */
var QRCodeTracker = pc.createScript('qrCodeTracker');

QRCodeTracker.attributes.add('markerImages', {
    type: 'asset',
    assetType: 'texture',
    array: true,
    title: 'QR Marker Images'
});

QRCodeTracker.attributes.add('trackingRadius', {
    type: 'number',
    default: 5.0,
    title: 'Tracking Radius (meters)'
});

QRCodeTracker.attributes.add('minConfidence', {
    type: 'number',
    default: 0.7,
    title: 'Minimum Detection Confidence'
});

QRCodeTracker.prototype.initialize = function() {
    // Tracking state
    this.isImageTrackingSupported = false;
    this.trackedImages = new Map(); // id -> imageData
    this.detectedQRCodes = new Map(); // id -> qrData
    this.lastDetectionTime = new Map(); // id -> timestamp

    // QR code detection via camera (fallback)
    this.qrDetector = null;
    this.cameraStream = null;
    this.videoElement = null;
    this.canvasElement = null;

    // Performance settings
    this.detectionInterval = 100; // ms between detection attempts
    this.lastDetectionAttempt = 0;
    this.maxSimultaneousTracking = 4;

    // Check capabilities
    this.checkImageTrackingSupport();

    console.log('QR Code Tracker initialized');
};

QRCodeTracker.prototype.checkImageTrackingSupport = function() {
    if (this.app.xr && this.app.xr.imageTracking) {
        this.isImageTrackingSupported = this.app.xr.imageTracking.supported;
        console.log('WebXR Image Tracking supported:', this.isImageTrackingSupported);
    } else {
        console.log('WebXR Image Tracking not available, using fallback detection');
        this.initializeFallbackDetection();
    }
};

QRCodeTracker.prototype.initializeImageTracking = function() {
    if (!this.isImageTrackingSupported) {
        console.warn('Image tracking not supported, using fallback');
        this.initializeFallbackDetection();
        return;
    }

    try {
        // Prepare tracked images from QR marker assets
        var trackedImages = [];

        for (var i = 0; i < this.markerImages.length; i++) {
            var asset = this.markerImages[i];
            if (asset && asset.resource) {
                var imageData = {
                    image: asset.resource.getSource(), // Get HTMLImageElement
                    widthInMeters: 0.1 // 10cm QR codes
                };

                trackedImages.push(imageData);

                // Store reference for later identification
                this.trackedImages.set(i, {
                    id: 'qr_' + i,
                    asset: asset,
                    widthInMeters: 0.1,
                    isTracking: false
                });
            }
        }

        // Initialize image tracking session
        this.app.xr.imageTracking.start(trackedImages);

        // Set up event handlers
        this.app.xr.imageTracking.on('trackingstart', this.onImageTrackingStart, this);
        this.app.xr.imageTracking.on('trackingend', this.onImageTrackingEnd, this);
        this.app.xr.imageTracking.on('trackingupdate', this.onImageTrackingUpdate, this);

        console.log('Image tracking initialized with', trackedImages.length, 'QR codes');

    } catch (error) {
        console.error('Failed to initialize image tracking:', error);
        this.initializeFallbackDetection();
    }
};

QRCodeTracker.prototype.onImageTrackingStart = function(event) {
    var imageIndex = event.trackingImageIndex;
    var imageData = this.trackedImages.get(imageIndex);

    if (imageData) {
        console.log('QR tracking started:', imageData.id);

        imageData.isTracking = true;
        imageData.pose = event.pose;
        imageData.lastSeen = performance.now();

        // Create QR data object
        var qrData = {
            id: imageData.id,
            position: new pc.Vec3(event.pose.position.x, event.pose.position.y, event.pose.position.z),
            rotation: new pc.Quat(event.pose.orientation.x, event.pose.orientation.y, event.pose.orientation.z, event.pose.orientation.w),
            confidence: 1.0,
            size: imageData.widthInMeters,
            data: this.parseQRCodeData(imageData.id),
            timestamp: performance.now()
        };

        this.detectedQRCodes.set(imageData.id, qrData);
        this.lastDetectionTime.set(imageData.id, performance.now());

        // Fire detection event
        this.app.fire('qr:detected', qrData);
    }
};

QRCodeTracker.prototype.onImageTrackingUpdate = function(event) {
    var imageIndex = event.trackingImageIndex;
    var imageData = this.trackedImages.get(imageIndex);

    if (imageData && imageData.isTracking) {
        // Update pose data
        imageData.pose = event.pose;
        imageData.lastSeen = performance.now();

        // Update QR data
        var qrData = this.detectedQRCodes.get(imageData.id);
        if (qrData) {
            qrData.position.set(event.pose.position.x, event.pose.position.y, event.pose.position.z);
            qrData.rotation.set(event.pose.orientation.x, event.pose.orientation.y, event.pose.orientation.z, event.pose.orientation.w);
            qrData.timestamp = performance.now();

            this.lastDetectionTime.set(imageData.id, performance.now());

            // Fire pose update event
            this.app.fire('qr:poseUpdated', qrData);
        }
    }
};

QRCodeTracker.prototype.onImageTrackingEnd = function(event) {
    var imageIndex = event.trackingImageIndex;
    var imageData = this.trackedImages.get(imageIndex);

    if (imageData) {
        console.log('QR tracking lost:', imageData.id);

        imageData.isTracking = false;

        var qrData = this.detectedQRCodes.get(imageData.id);
        if (qrData) {
            // Fire tracking lost event
            this.app.fire('qr:lost', qrData);
        }
    }
};

// Fallback QR Detection (for devices without image tracking)
QRCodeTracker.prototype.initializeFallbackDetection = function() {
    if (typeof BarcodeDetector === 'undefined') {
        console.warn('BarcodeDetector API not available, loading polyfill');
        this.loadQRDetectionLibrary();
        return;
    }

    this.qrDetector = new BarcodeDetector({ formats: ['qr_code'] });
    this.setupCameraAccess();
};

QRCodeTracker.prototype.loadQRDetectionLibrary = function() {
    // Load QR detection library (e.g., jsQR)
    var script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js';
    script.onload = () => {
        console.log('QR detection library loaded');
        this.setupCameraAccess();
    };
    document.head.appendChild(script);
};

QRCodeTracker.prototype.setupCameraAccess = function() {
    // Get camera stream from WebXR or getUserMedia
    if (this.app.xr.active && this.app.xr.camera) {
        // Use WebXR camera if available
        this.setupWebXRCameraAccess();
    } else {
        // Fallback to getUserMedia
        this.setupUserMediaAccess();
    }
};

QRCodeTracker.prototype.setupWebXRCameraAccess = function() {
    // Check for Raw Camera Access API
    if (this.app.xr.rawCameraAccess && this.app.xr.rawCameraAccess.supported) {
        this.app.xr.rawCameraAccess.start();
        this.app.xr.rawCameraAccess.on('frame', this.onCameraFrame, this);
        console.log('Using WebXR Raw Camera Access for QR detection');
    } else {
        console.log('Raw Camera Access not available, using alternative method');
        this.setupAlternativeDetection();
    }
};

QRCodeTracker.prototype.setupUserMediaAccess = function() {
    navigator.mediaDevices.getUserMedia({
        video: {
            facingMode: 'environment',
            width: { ideal: 1280 },
            height: { ideal: 720 }
        }
    }).then(stream => {
        this.cameraStream = stream;
        this.createVideoElement(stream);
    }).catch(error => {
        console.error('Failed to access camera:', error);
    });
};

QRCodeTracker.prototype.createVideoElement = function(stream) {
    this.videoElement = document.createElement('video');
    this.videoElement.srcObject = stream;
    this.videoElement.autoplay = true;
    this.videoElement.playsInline = true;
    this.videoElement.style.display = 'none';
    document.body.appendChild(this.videoElement);

    this.canvasElement = document.createElement('canvas');
    this.canvasElement.style.display = 'none';
    document.body.appendChild(this.canvasElement);

    this.videoElement.onloadedmetadata = () => {
        this.canvasElement.width = this.videoElement.videoWidth;
        this.canvasElement.height = this.videoElement.videoHeight;
        this.startQRDetectionLoop();
    };
};

QRCodeTracker.prototype.startQRDetectionLoop = function() {
    this.qrDetectionLoop();
};

QRCodeTracker.prototype.qrDetectionLoop = function() {
    if (!this.app.xr.active) {
        // Stop detection when XR session ends
        return;
    }

    var now = performance.now();
    if (now - this.lastDetectionAttempt < this.detectionInterval) {
        requestAnimationFrame(this.qrDetectionLoop.bind(this));
        return;
    }

    this.lastDetectionAttempt = now;

    try {
        this.detectQRCodesInCurrentFrame();
    } catch (error) {
        console.error('QR detection error:', error);
    }

    requestAnimationFrame(this.qrDetectionLoop.bind(this));
};

QRCodeTracker.prototype.detectQRCodesInCurrentFrame = function() {
    if (!this.videoElement || this.videoElement.readyState !== 4) {
        return;
    }

    var canvas = this.canvasElement;
    var ctx = canvas.getContext('2d');

    // Draw current video frame to canvas
    ctx.drawImage(this.videoElement, 0, 0, canvas.width, canvas.height);

    if (this.qrDetector) {
        // Use BarcodeDetector API
        this.qrDetector.detect(canvas).then(barcodes => {
            this.processDetectedBarcodes(barcodes);
        }).catch(error => {
            console.error('Barcode detection error:', error);
        });
    } else if (typeof jsQR !== 'undefined') {
        // Use jsQR library
        var imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        var code = jsQR(imageData.data, imageData.width, imageData.height);

        if (code) {
            this.processDetectedQRCode(code);
        }
    }
};

QRCodeTracker.prototype.processDetectedBarcodes = function(barcodes) {
    for (var i = 0; i < barcodes.length; i++) {
        var barcode = barcodes[i];
        if (barcode.format === 'qr_code') {
            this.processDetectedQRCode(barcode);
        }
    }
};

QRCodeTracker.prototype.processDetectedQRCode = function(qrCode) {
    var qrId = this.generateQRId(qrCode.data);
    var now = performance.now();

    // Estimate 3D position from 2D detection
    var worldPosition = this.estimate3DPosition(qrCode);

    var qrData = {
        id: qrId,
        position: worldPosition,
        rotation: new pc.Quat(), // Default rotation
        confidence: 0.8, // Lower confidence for 2D detection
        size: 0.1, // Assumed 10cm QR code
        data: qrCode.data,
        timestamp: now
    };

    var lastSeen = this.lastDetectionTime.get(qrId);
    var isNewDetection = !lastSeen || (now - lastSeen) > 1000; // 1 second timeout

    if (isNewDetection) {
        this.detectedQRCodes.set(qrId, qrData);
        this.app.fire('qr:detected', qrData);
    } else {
        // Update existing detection
        var existingData = this.detectedQRCodes.get(qrId);
        if (existingData) {
            existingData.position = worldPosition;
            existingData.timestamp = now;
            this.app.fire('qr:poseUpdated', existingData);
        }
    }

    this.lastDetectionTime.set(qrId, now);
};

QRCodeTracker.prototype.estimate3DPosition = function(qrCode) {
    // Simple 3D position estimation from 2D detection
    // This is a simplified approach - real implementation would use camera intrinsics

    var camera = this.app.root.findByName('Camera');
    if (!camera) {
        return new pc.Vec3(0, 0, -1);
    }

    // Get camera position and forward direction
    var cameraPos = camera.getPosition();
    var cameraForward = camera.forward.clone();

    // Estimate distance based on QR code size in image
    var corners = qrCode.cornerPoints || qrCode.location.cornerPoints;
    if (!corners || corners.length < 4) {
        // Default distance if corner detection fails
        return cameraPos.clone().add(cameraForward.clone().scale(1.5));
    }

    // Calculate QR code size in pixels
    var width = Math.abs(corners[1].x - corners[0].x);
    var height = Math.abs(corners[2].y - corners[1].y);
    var avgSize = (width + height) / 2;

    // Estimate distance (very rough approximation)
    var estimatedDistance = (100 / avgSize) * 2; // Adjust based on camera FOV
    estimatedDistance = pc.math.clamp(estimatedDistance, 0.5, 5.0);

    // Calculate world position
    var worldPos = cameraPos.clone().add(cameraForward.clone().scale(estimatedDistance));

    // Add some lateral offset based on QR position in frame
    var frameCenter = { x: this.canvasElement.width / 2, y: this.canvasElement.height / 2 };
    var qrCenter = this.getQRCenter(corners);

    var offsetX = (qrCenter.x - frameCenter.x) / frameCenter.x * 0.5;
    var offsetY = (frameCenter.y - qrCenter.y) / frameCenter.y * 0.5;

    var cameraRight = camera.right.clone().scale(offsetX);
    var cameraUp = camera.up.clone().scale(offsetY);

    worldPos.add(cameraRight).add(cameraUp);

    return worldPos;
};

QRCodeTracker.prototype.getQRCenter = function(corners) {
    var centerX = 0;
    var centerY = 0;

    for (var i = 0; i < corners.length; i++) {
        centerX += corners[i].x;
        centerY += corners[i].y;
    }

    return {
        x: centerX / corners.length,
        y: centerY / corners.length
    };
};

QRCodeTracker.prototype.generateQRId = function(qrData) {
    // Generate consistent ID from QR code data
    return 'qr_' + this.hashString(qrData);
};

QRCodeTracker.prototype.hashString = function(str) {
    var hash = 0;
    for (var i = 0; i < str.length; i++) {
        var char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(36);
};

QRCodeTracker.prototype.parseQRCodeData = function(qrId) {
    // Parse QR code data for special commands
    // This could include gallery configurations, anchor IDs, etc.
    return {
        type: 'anchor',
        id: qrId,
        commands: []
    };
};

QRCodeTracker.prototype.update = function(dt) {
    var now = performance.now();

    // Check for lost tracking (timeout detection)
    this.lastDetectionTime.forEach((lastTime, qrId) => {
        if (now - lastTime > 2000) { // 2 second timeout
            var qrData = this.detectedQRCodes.get(qrId);
            if (qrData) {
                this.app.fire('qr:lost', qrData);
                this.detectedQRCodes.delete(qrId);
                this.lastDetectionTime.delete(qrId);
            }
        }
    });
};

QRCodeTracker.prototype.setupAlternativeDetection = function() {
    // Alternative detection method for unsupported devices
    console.log('Setting up alternative QR detection method');

    // Could implement hit-testing based detection or manual anchor placement
    this.setupManualAnchorMode();
};

QRCodeTracker.prototype.setupManualAnchorMode = function() {
    // Allow manual anchor placement when QR detection is not available
    this.app.on('manualAnchor:place', (position) => {
        var qrData = {
            id: 'manual_anchor_' + Date.now(),
            position: position,
            rotation: new pc.Quat(),
            confidence: 1.0,
            size: 0.1,
            data: 'MANUAL_ANCHOR',
            timestamp: performance.now()
        };

        this.detectedQRCodes.set(qrData.id, qrData);
        this.app.fire('qr:detected', qrData);
    });
};

QRCodeTracker.prototype.onCameraFrame = function(frame) {
    // Handle raw camera frame for QR detection
    if (frame && frame.camera) {
        // Process camera frame for QR codes
        this.processRawCameraFrame(frame);
    }
};

QRCodeTracker.prototype.processRawCameraFrame = function(frame) {
    // Implementation for processing raw camera frames
    // This would typically involve computer vision processing
    console.log('Processing raw camera frame for QR detection');
};

// Public API
QRCodeTracker.prototype.getTrackedQRCodes = function() {
    return Array.from(this.detectedQRCodes.values());
};

QRCodeTracker.prototype.isQRCodeTracked = function(qrId) {
    return this.detectedQRCodes.has(qrId);
};

QRCodeTracker.prototype.getQRCodeData = function(qrId) {
    return this.detectedQRCodes.get(qrId);
};

QRCodeTracker.prototype.cleanup = function() {
    // Cleanup resources
    if (this.cameraStream) {
        this.cameraStream.getTracks().forEach(track => track.stop());
    }

    if (this.videoElement) {
        document.body.removeChild(this.videoElement);
    }

    if (this.canvasElement) {
        document.body.removeChild(this.canvasElement);
    }

    if (this.app.xr.imageTracking) {
        this.app.xr.imageTracking.off('trackingstart', this.onImageTrackingStart, this);
        this.app.xr.imageTracking.off('trackingend', this.onImageTrackingEnd, this);
        this.app.xr.imageTracking.off('trackingupdate', this.onImageTrackingUpdate, this);
    }
};