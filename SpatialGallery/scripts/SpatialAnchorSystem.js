/**
 * Spatial Anchor System - Manages spatial anchors and coordinate transformations
 * Handles persistence of object positions relative to QR code anchors
 */
var SpatialAnchorSystem = pc.createScript('spatialAnchorSystem');

SpatialAnchorSystem.attributes.add('persistenceEnabled', {
    type: 'boolean',
    default: true,
    title: 'Enable Position Persistence'
});

SpatialAnchorSystem.attributes.add('coordinateSystem', {
    type: 'string',
    default: 'local',
    enum: [
        { 'Local': 'local' },
        { 'World': 'world' },
        { 'Room Scale': 'room-scale' }
    ],
    title: 'Coordinate System'
});

SpatialAnchorSystem.prototype.initialize = function() {
    // Active anchor management
    this.activeAnchor = null;
    this.anchors = new Map(); // anchorId -> anchorData
    this.anchorHistory = []; // Array of recently used anchors

    // Object tracking
    this.trackedObjects = new Map(); // objectId -> relativePosition data
    this.anchorObjectMap = new Map(); // anchorId -> Set of objectIds

    // Coordinate transformation
    this.worldToAnchorMatrix = new pc.Mat4();
    this.anchorToWorldMatrix = new pc.Mat4();

    // Persistence storage
    this.storageKey = 'spatialGallery_anchors';
    this.objectStorageKey = 'spatialGallery_objects';

    // Performance tracking
    this.updateFrequency = 60; // Hz
    this.lastUpdate = 0;

    // Load persistent data
    if (this.persistenceEnabled) {
        this.loadPeristentData();
    }

    // Event handlers
    this.setupEventHandlers();

    console.log('Spatial Anchor System initialized');
};

SpatialAnchorSystem.prototype.setupEventHandlers = function() {
    // QR code events
    this.app.on('qr:detected', this.onQRDetected, this);
    this.app.on('qr:lost', this.onQRLost, this);
    this.app.on('qr:poseUpdated', this.onQRPoseUpdated, this);

    // Art object events
    this.app.on('art:placed', this.onArtObjectPlaced, this);
    this.app.on('art:moved', this.onArtObjectMoved, this);
    this.app.on('art:removed', this.onArtObjectRemoved, this);

    // Application events
    this.app.on('update', this.onUpdate, this);
    window.addEventListener('beforeunload', this.onBeforeUnload.bind(this));
};

SpatialAnchorSystem.prototype.setActiveAnchor = function(anchorData) {
    console.log('Setting active anchor:', anchorData.id);

    var previousAnchor = this.activeAnchor;
    this.activeAnchor = anchorData;

    // Store anchor data
    this.anchors.set(anchorData.id, {
        id: anchorData.id,
        position: anchorData.position.clone(),
        rotation: anchorData.rotation.clone(),
        timestamp: anchorData.timestamp,
        confidence: anchorData.confidence,
        isActive: true
    });

    // Update coordinate transformation matrices
    this.updateTransformationMatrices();

    // Add to history
    this.addToAnchorHistory(anchorData.id);

    // Migrate objects from previous anchor if needed
    if (previousAnchor && previousAnchor.id !== anchorData.id) {
        this.migrateObjectsBetweenAnchors(previousAnchor.id, anchorData.id);
    }

    // Save anchor data
    if (this.persistenceEnabled) {
        this.saveAnchorData();
    }

    this.app.fire('anchor:activated', anchorData);
};

SpatialAnchorSystem.prototype.updateAnchorPose = function(anchorData) {
    if (!this.activeAnchor || this.activeAnchor.id !== anchorData.id) {
        return;
    }

    // Update anchor pose
    this.activeAnchor.position.copy(anchorData.position);
    this.activeAnchor.rotation.copy(anchorData.rotation);
    this.activeAnchor.timestamp = anchorData.timestamp;

    // Update stored anchor data
    var storedAnchor = this.anchors.get(anchorData.id);
    if (storedAnchor) {
        storedAnchor.position.copy(anchorData.position);
        storedAnchor.rotation.copy(anchorData.rotation);
        storedAnchor.timestamp = anchorData.timestamp;
    }

    // Update transformation matrices
    this.updateTransformationMatrices();

    this.app.fire('anchor:poseUpdated', anchorData);
};

SpatialAnchorSystem.prototype.updateTransformationMatrices = function() {
    if (!this.activeAnchor) {
        this.worldToAnchorMatrix.setIdentity();
        this.anchorToWorldMatrix.setIdentity();
        return;
    }

    // Create transformation matrix from anchor to world
    this.anchorToWorldMatrix.setTRS(
        this.activeAnchor.position,
        this.activeAnchor.rotation,
        pc.Vec3.ONE
    );

    // Invert to get world to anchor transformation
    this.worldToAnchorMatrix.copy(this.anchorToWorldMatrix).invert();
};

SpatialAnchorSystem.prototype.fallbackToDeviceTracking = function() {
    console.log('Falling back to device-only tracking');

    if (this.activeAnchor) {
        // Mark anchor as inactive but keep data
        var anchor = this.anchors.get(this.activeAnchor.id);
        if (anchor) {
            anchor.isActive = false;
        }

        this.app.fire('anchor:fallback', this.activeAnchor);
    }

    // Continue with device tracking - objects maintain last known positions
    // The system will attempt to reacquire the anchor when possible
};

SpatialAnchorSystem.prototype.saveArtObjectRelativePosition = function(artObject, anchor) {
    if (!artObject || !anchor) return;

    var objectId = artObject.getGuid();
    var anchorId = anchor.id;

    // Calculate relative position from world position
    var worldPos = artObject.getPosition();
    var relativePos = this.worldToAnchorSpace(worldPos);

    // Calculate relative rotation
    var worldRot = artObject.getRotation();
    var relativeRot = this.worldRotationToAnchorSpace(worldRot);

    // Store object data
    var objectData = {
        objectId: objectId,
        anchorId: anchorId,
        relativePosition: relativePos,
        relativeRotation: relativeRot,
        scale: artObject.getLocalScale().clone(),
        artIndex: artObject.artIndex,
        timestamp: performance.now()
    };

    this.trackedObjects.set(objectId, objectData);

    // Update anchor-object mapping
    if (!this.anchorObjectMap.has(anchorId)) {
        this.anchorObjectMap.set(anchorId, new Set());
    }
    this.anchorObjectMap.get(anchorId).add(objectId);

    // Save to persistent storage
    if (this.persistenceEnabled) {
        this.saveObjectData();
    }

    console.log('Saved object position relative to anchor:', anchorId);
};

SpatialAnchorSystem.prototype.updateArtObjectPosition = function(artObject, anchor) {
    if (!artObject || !anchor) return;

    var objectId = artObject.getGuid();
    var objectData = this.trackedObjects.get(objectId);

    if (!objectData || objectData.anchorId !== anchor.id) {
        return;
    }

    // Calculate new world position from relative position
    var worldPos = this.anchorToWorldSpace(objectData.relativePosition);
    var worldRot = this.anchorRotationToWorldSpace(objectData.relativeRotation);

    // Update art object position
    artObject.setPosition(worldPos);
    artObject.setRotation(worldRot);
    artObject.setLocalScale(objectData.scale);

    console.log('Updated object position from anchor:', anchor.id);
};

SpatialAnchorSystem.prototype.removeArtObject = function(artObject) {
    if (!artObject) return;

    var objectId = artObject.getGuid();
    var objectData = this.trackedObjects.get(objectId);

    if (objectData) {
        // Remove from anchor mapping
        var anchorObjects = this.anchorObjectMap.get(objectData.anchorId);
        if (anchorObjects) {
            anchorObjects.delete(objectId);

            // Clean up empty anchor mappings
            if (anchorObjects.size === 0) {
                this.anchorObjectMap.delete(objectData.anchorId);
            }
        }

        // Remove from tracked objects
        this.trackedObjects.delete(objectId);

        // Save updated data
        if (this.persistenceEnabled) {
            this.saveObjectData();
        }

        console.log('Removed object from spatial tracking:', objectId);
    }
};

SpatialAnchorSystem.prototype.worldToAnchorSpace = function(worldPosition) {
    if (!this.activeAnchor) {
        return worldPosition.clone();
    }

    var anchorSpacePos = new pc.Vec3();
    this.worldToAnchorMatrix.transformPoint(worldPosition, anchorSpacePos);
    return anchorSpacePos;
};

SpatialAnchorSystem.prototype.anchorToWorldSpace = function(anchorPosition) {
    if (!this.activeAnchor) {
        return anchorPosition.clone();
    }

    var worldPos = new pc.Vec3();
    this.anchorToWorldMatrix.transformPoint(anchorPosition, worldPos);
    return worldPos;
};

SpatialAnchorSystem.prototype.worldRotationToAnchorSpace = function(worldRotation) {
    if (!this.activeAnchor) {
        return worldRotation.clone();
    }

    // Calculate relative rotation
    var anchorRotationInverse = this.activeAnchor.rotation.clone().invert();
    var relativeRotation = new pc.Quat();
    relativeRotation.mul2(anchorRotationInverse, worldRotation);

    return relativeRotation;
};

SpatialAnchorSystem.prototype.anchorRotationToWorldSpace = function(anchorRotation) {
    if (!this.activeAnchor) {
        return anchorRotation.clone();
    }

    // Calculate world rotation
    var worldRotation = new pc.Quat();
    worldRotation.mul2(this.activeAnchor.rotation, anchorRotation);

    return worldRotation;
};

SpatialAnchorSystem.prototype.getRelativePosition = function(artObject, anchor) {
    var objectId = artObject.getGuid();
    var objectData = this.trackedObjects.get(objectId);

    if (objectData && objectData.anchorId === anchor.id) {
        return objectData.relativePosition.clone();
    }

    // Calculate on-the-fly if not stored
    return this.worldToAnchorSpace(artObject.getPosition());
};

SpatialAnchorSystem.prototype.getWorldPositionFromRelative = function(relativePosition, anchor) {
    if (!anchor) return relativePosition.clone();

    // Temporarily set anchor for calculation
    var originalAnchor = this.activeAnchor;
    this.activeAnchor = anchor;
    this.updateTransformationMatrices();

    var worldPos = this.anchorToWorldSpace(relativePosition);

    // Restore original anchor
    this.activeAnchor = originalAnchor;
    this.updateTransformationMatrices();

    return worldPos;
};

SpatialAnchorSystem.prototype.migrateObjectsBetweenAnchors = function(fromAnchorId, toAnchorId) {
    console.log('Migrating objects from anchor', fromAnchorId, 'to', toAnchorId);

    var objectIds = this.anchorObjectMap.get(fromAnchorId);
    if (!objectIds || objectIds.size === 0) {
        return;
    }

    var fromAnchor = this.anchors.get(fromAnchorId);
    var toAnchor = this.anchors.get(toAnchorId);

    if (!fromAnchor || !toAnchor) {
        console.warn('Cannot migrate: anchor data missing');
        return;
    }

    objectIds.forEach(objectId => {
        var objectData = this.trackedObjects.get(objectId);
        if (objectData) {
            // Calculate world position from old anchor
            var worldPos = this.getWorldPositionFromRelative(objectData.relativePosition, fromAnchor);

            // Calculate new relative position for new anchor
            var tempActiveAnchor = this.activeAnchor;
            this.activeAnchor = toAnchor;
            this.updateTransformationMatrices();

            var newRelativePos = this.worldToAnchorSpace(worldPos);

            // Update object data
            objectData.anchorId = toAnchorId;
            objectData.relativePosition = newRelativePos;

            // Restore active anchor
            this.activeAnchor = tempActiveAnchor;
            this.updateTransformationMatrices();
        }
    });

    // Update anchor mapping
    this.anchorObjectMap.set(toAnchorId, objectIds);
    this.anchorObjectMap.delete(fromAnchorId);

    // Save updated data
    if (this.persistenceEnabled) {
        this.saveObjectData();
    }
};

SpatialAnchorSystem.prototype.addToAnchorHistory = function(anchorId) {
    // Remove from history if already present
    var index = this.anchorHistory.indexOf(anchorId);
    if (index > -1) {
        this.anchorHistory.splice(index, 1);
    }

    // Add to beginning of history
    this.anchorHistory.unshift(anchorId);

    // Limit history size
    if (this.anchorHistory.length > 10) {
        this.anchorHistory = this.anchorHistory.slice(0, 10);
    }
};

// Event Handlers
SpatialAnchorSystem.prototype.onQRDetected = function(qrData) {
    // Check if this anchor was previously known
    var existingAnchor = this.anchors.get(qrData.id);

    if (existingAnchor) {
        console.log('Reacquired known anchor:', qrData.id);
        this.setActiveAnchor(qrData);

        // Restore objects for this anchor
        this.restoreObjectsForAnchor(qrData.id);
    } else {
        console.log('New anchor detected:', qrData.id);
        this.setActiveAnchor(qrData);
    }
};

SpatialAnchorSystem.prototype.onQRLost = function(qrData) {
    if (this.activeAnchor && this.activeAnchor.id === qrData.id) {
        this.fallbackToDeviceTracking();
    }
};

SpatialAnchorSystem.prototype.onQRPoseUpdated = function(qrData) {
    this.updateAnchorPose(qrData);

    // Update all tracked objects for this anchor
    var objectIds = this.anchorObjectMap.get(qrData.id);
    if (objectIds) {
        objectIds.forEach(objectId => {
            var artObject = this.findArtObjectById(objectId);
            if (artObject) {
                this.updateArtObjectPosition(artObject, qrData);
            }
        });
    }
};

SpatialAnchorSystem.prototype.onArtObjectPlaced = function(artObject) {
    if (this.activeAnchor) {
        this.saveArtObjectRelativePosition(artObject, this.activeAnchor);
    }
};

SpatialAnchorSystem.prototype.onArtObjectMoved = function(artObject) {
    if (this.activeAnchor) {
        this.saveArtObjectRelativePosition(artObject, this.activeAnchor);
    }
};

SpatialAnchorSystem.prototype.onArtObjectRemoved = function(artObject) {
    this.removeArtObject(artObject);
};

SpatialAnchorSystem.prototype.onUpdate = function(dt) {
    var now = performance.now();
    if (now - this.lastUpdate < (1000 / this.updateFrequency)) {
        return;
    }
    this.lastUpdate = now;

    // Check anchor stability and confidence
    this.validateActiveAnchor();

    // Clean up old anchor data
    this.cleanupOldAnchors();
};

SpatialAnchorSystem.prototype.validateActiveAnchor = function() {
    if (!this.activeAnchor) return;

    var now = performance.now();
    var timeSinceUpdate = now - this.activeAnchor.timestamp;

    // Check if anchor has been lost for too long
    if (timeSinceUpdate > 5000) { // 5 seconds
        console.warn('Active anchor appears to be lost, confidence degraded');
        this.activeAnchor.confidence = Math.max(0, this.activeAnchor.confidence - 0.1);

        if (this.activeAnchor.confidence < 0.3) {
            this.fallbackToDeviceTracking();
        }
    }
};

SpatialAnchorSystem.prototype.cleanupOldAnchors = function() {
    var now = performance.now();
    var maxAge = 300000; // 5 minutes

    this.anchors.forEach((anchor, anchorId) => {
        if (!anchor.isActive && (now - anchor.timestamp) > maxAge) {
            // Check if anchor has any associated objects
            var hasObjects = this.anchorObjectMap.has(anchorId) && this.anchorObjectMap.get(anchorId).size > 0;

            if (!hasObjects) {
                console.log('Cleaning up old anchor:', anchorId);
                this.anchors.delete(anchorId);
            }
        }
    });
};

// Persistence Methods
SpatialAnchorSystem.prototype.loadPeristentData = function() {
    try {
        // Load anchor data
        var anchorData = localStorage.getItem(this.storageKey);
        if (anchorData) {
            var anchors = JSON.parse(anchorData);
            anchors.forEach(anchor => {
                this.anchors.set(anchor.id, {
                    id: anchor.id,
                    position: new pc.Vec3(anchor.position.x, anchor.position.y, anchor.position.z),
                    rotation: new pc.Quat(anchor.rotation.x, anchor.rotation.y, anchor.rotation.z, anchor.rotation.w),
                    timestamp: anchor.timestamp,
                    confidence: anchor.confidence,
                    isActive: false
                });
            });
        }

        // Load object data
        var objectData = localStorage.getItem(this.objectStorageKey);
        if (objectData) {
            var objects = JSON.parse(objectData);
            objects.forEach(obj => {
                this.trackedObjects.set(obj.objectId, {
                    objectId: obj.objectId,
                    anchorId: obj.anchorId,
                    relativePosition: new pc.Vec3(obj.relativePosition.x, obj.relativePosition.y, obj.relativePosition.z),
                    relativeRotation: new pc.Quat(obj.relativeRotation.x, obj.relativeRotation.y, obj.relativeRotation.z, obj.relativeRotation.w),
                    scale: new pc.Vec3(obj.scale.x, obj.scale.y, obj.scale.z),
                    artIndex: obj.artIndex,
                    timestamp: obj.timestamp
                });

                // Update anchor-object mapping
                if (!this.anchorObjectMap.has(obj.anchorId)) {
                    this.anchorObjectMap.set(obj.anchorId, new Set());
                }
                this.anchorObjectMap.get(obj.anchorId).add(obj.objectId);
            });
        }

        console.log('Loaded persistent anchor data:', this.anchors.size, 'anchors,', this.trackedObjects.size, 'objects');

    } catch (error) {
        console.error('Failed to load persistent data:', error);
    }
};

SpatialAnchorSystem.prototype.saveAnchorData = function() {
    if (!this.persistenceEnabled) return;

    try {
        var anchorArray = [];
        this.anchors.forEach(anchor => {
            anchorArray.push({
                id: anchor.id,
                position: { x: anchor.position.x, y: anchor.position.y, z: anchor.position.z },
                rotation: { x: anchor.rotation.x, y: anchor.rotation.y, z: anchor.rotation.z, w: anchor.rotation.w },
                timestamp: anchor.timestamp,
                confidence: anchor.confidence,
                isActive: anchor.isActive
            });
        });

        localStorage.setItem(this.storageKey, JSON.stringify(anchorArray));
    } catch (error) {
        console.error('Failed to save anchor data:', error);
    }
};

SpatialAnchorSystem.prototype.saveObjectData = function() {
    if (!this.persistenceEnabled) return;

    try {
        var objectArray = [];
        this.trackedObjects.forEach(obj => {
            objectArray.push({
                objectId: obj.objectId,
                anchorId: obj.anchorId,
                relativePosition: { x: obj.relativePosition.x, y: obj.relativePosition.y, z: obj.relativePosition.z },
                relativeRotation: { x: obj.relativeRotation.x, y: obj.relativeRotation.y, z: obj.relativeRotation.z, w: obj.relativeRotation.w },
                scale: { x: obj.scale.x, y: obj.scale.y, z: obj.scale.z },
                artIndex: obj.artIndex,
                timestamp: obj.timestamp
            });
        });

        localStorage.setItem(this.objectStorageKey, JSON.stringify(objectArray));
    } catch (error) {
        console.error('Failed to save object data:', error);
    }
};

SpatialAnchorSystem.prototype.restoreObjectsForAnchor = function(anchorId) {
    var objectIds = this.anchorObjectMap.get(anchorId);
    if (!objectIds || objectIds.size === 0) {
        return;
    }

    console.log('Restoring objects for anchor:', anchorId);

    // Request object restoration from art manager
    objectIds.forEach(objectId => {
        var objectData = this.trackedObjects.get(objectId);
        if (objectData) {
            this.app.fire('anchor:restoreObject', objectData);
        }
    });
};

// Utility Methods
SpatialAnchorSystem.prototype.findArtObjectById = function(objectId) {
    // Find art object by GUID
    var entities = this.app.root.findComponents('gsplat');
    for (var i = 0; i < entities.length; i++) {
        if (entities[i].entity.getGuid() === objectId) {
            return entities[i].entity;
        }
    }
    return null;
};

SpatialAnchorSystem.prototype.onBeforeUnload = function() {
    // Save all data before page unload
    this.saveAnchorData();
    this.saveObjectData();
};

// Public API
SpatialAnchorSystem.prototype.getActiveAnchor = function() {
    return this.activeAnchor;
};

SpatialAnchorSystem.prototype.getAnchorHistory = function() {
    return this.anchorHistory.slice(); // Return copy
};

SpatialAnchorSystem.prototype.getAllAnchors = function() {
    return Array.from(this.anchors.values());
};

SpatialAnchorSystem.prototype.getObjectsForAnchor = function(anchorId) {
    var objectIds = this.anchorObjectMap.get(anchorId);
    if (!objectIds) return [];

    var objects = [];
    objectIds.forEach(objectId => {
        var objectData = this.trackedObjects.get(objectId);
        if (objectData) {
            objects.push(objectData);
        }
    });

    return objects;
};

SpatialAnchorSystem.prototype.clearAnchorData = function(anchorId) {
    // Clear specific anchor and its objects
    if (anchorId) {
        this.anchors.delete(anchorId);

        var objectIds = this.anchorObjectMap.get(anchorId);
        if (objectIds) {
            objectIds.forEach(objectId => {
                this.trackedObjects.delete(objectId);
            });
            this.anchorObjectMap.delete(anchorId);
        }
    } else {
        // Clear all data
        this.anchors.clear();
        this.trackedObjects.clear();
        this.anchorObjectMap.clear();
        this.anchorHistory = [];
    }

    // Save cleared state
    if (this.persistenceEnabled) {
        this.saveAnchorData();
        this.saveObjectData();
    }
};