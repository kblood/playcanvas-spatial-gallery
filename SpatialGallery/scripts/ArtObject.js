/**
 * Art Object Script - Individual art object behavior and interaction
 * Attached to each Gaussian splat art object for manipulation and animation
 */
var ArtObject = pc.createScript('artObject');

ArtObject.attributes.add('assetIndex', {
    type: 'number',
    default: 0,
    title: 'Asset Index'
});

ArtObject.attributes.add('originalScale', {
    type: 'number',
    default: 1.0,
    title: 'Original Scale'
});

ArtObject.attributes.add('isPooled', {
    type: 'boolean',
    default: false,
    title: 'Is Pooled Object'
});

ArtObject.attributes.add('enableAnimation', {
    type: 'boolean',
    default: true,
    title: 'Enable Idle Animation'
});

ArtObject.attributes.add('enablePhysics', {
    type: 'boolean',
    default: false,
    title: 'Enable Physics Simulation'
});

ArtObject.prototype.initialize = function() {
    // Object state
    this.isSelected = false;
    this.isManipulating = false;
    this.isVisible = true;

    // Animation state
    this.animationTime = Math.random() * Math.PI * 2; // Random start phase
    this.floatAmplitude = 0.002; // 2mm float amplitude
    this.floatFrequency = 0.5; // Hz

    // Interaction state
    this.originalPosition = this.entity.getPosition().clone();
    this.originalRotation = this.entity.getRotation().clone();
    this.originalSplatScale = this.entity.getLocalScale().clone();

    // Performance tracking
    this.lastLODUpdate = 0;
    this.currentLODLevel = 0;
    this.isInView = true;

    // Setup visual feedback
    this.setupVisualFeedback();

    // Setup interaction handlers
    this.setupInteractionHandlers();

    // Initialize LOD system
    this.updateLOD();

    console.log('Art object initialized:', this.entity.name);
};

ArtObject.prototype.setupVisualFeedback = function() {
    // Create selection indicator (optional visual element)
    this.selectionIndicator = new pc.Entity('SelectionIndicator');
    this.selectionIndicator.addComponent('model', {
        type: 'cylinder'
    });

    // Configure selection indicator
    var material = new pc.StandardMaterial();
    material.diffuse = new pc.Color(0, 0.5, 1); // Blue selection color
    material.opacity = 0.3;
    material.transparent = true;
    material.cull = pc.CULLFACE_NONE;

    this.selectionIndicator.model.material = material;
    this.selectionIndicator.setLocalScale(1.2, 0.1, 1.2);
    this.selectionIndicator.setLocalPosition(0, -0.5, 0);
    this.selectionIndicator.enabled = false;

    this.entity.addChild(this.selectionIndicator);

    // Create glow effect entity
    this.glowEffect = new pc.Entity('GlowEffect');
    this.glowEffect.enabled = false;
    this.entity.addChild(this.glowEffect);
};

ArtObject.prototype.setupInteractionHandlers = function() {
    // Touch/click events
    if (this.entity.collision) {
        this.entity.collision.on('triggerenter', this.onTriggerEnter, this);
        this.entity.collision.on('triggerleave', this.onTriggerLeave, this);
    }

    // Art object events
    this.app.on('art:selectObject', this.onSelectObject, this);
    this.app.on('art:deselectAll', this.onDeselectAll, this);
    this.app.on('gesture:manipulateObject', this.onGestureManipulation, this);
};

ArtObject.prototype.onTriggerEnter = function(otherEntity) {
    // Handle proximity detection (for hand tracking, etc.)
    if (otherEntity.tags && otherEntity.tags.has('hand')) {
        this.showHoverEffect();
    }
};

ArtObject.prototype.onTriggerLeave = function(otherEntity) {
    if (otherEntity.tags && otherEntity.tags.has('hand')) {
        this.hideHoverEffect();
    }
};

ArtObject.prototype.onSelectObject = function(selectedObject) {
    if (selectedObject === this.entity) {
        this.setSelected(true);
    } else {
        this.setSelected(false);
    }
};

ArtObject.prototype.onDeselectAll = function() {
    this.setSelected(false);
};

ArtObject.prototype.onGestureManipulation = function(data) {
    if (data.target === this.entity) {
        this.handleManipulation(data);
    }
};

// Visual State Management
ArtObject.prototype.setSelected = function(selected) {
    if (this.isSelected === selected) return;

    this.isSelected = selected;

    // Show/hide selection indicator
    if (this.selectionIndicator) {
        this.selectionIndicator.enabled = selected;
    }

    // Adjust splat rendering for selection
    if (this.entity.gsplat) {
        if (selected) {
            this.entity.gsplat.pointSize = this.entity.gsplat.pointSize * 1.1;
        } else {
            this.entity.gsplat.pointSize = this.entity.gsplat.pointSize / 1.1;
        }
    }

    // Fire selection event
    this.app.fire(selected ? 'art:selected' : 'art:deselected', this.entity);

    console.log('Art object selection changed:', this.entity.name, selected);
};

ArtObject.prototype.showHoverEffect = function() {
    // Visual feedback for hover state
    if (this.entity.gsplat) {
        this.entity.gsplat.pointSize = this.entity.gsplat.pointSize * 1.05;
    }

    // Enable glow effect
    if (this.glowEffect) {
        this.glowEffect.enabled = true;
    }
};

ArtObject.prototype.hideHoverEffect = function() {
    if (this.entity.gsplat && !this.isSelected) {
        this.entity.gsplat.pointSize = this.entity.gsplat.pointSize / 1.05;
    }

    // Disable glow effect
    if (this.glowEffect && !this.isSelected) {
        this.glowEffect.enabled = false;
    }
};

ArtObject.prototype.setManipulating = function(manipulating) {
    this.isManipulating = manipulating;

    // Visual feedback for manipulation state
    if (manipulating) {
        this.showManipulationFeedback();
    } else {
        this.hideManipulationFeedback();
    }
};

ArtObject.prototype.showManipulationFeedback = function() {
    // Add manipulation visual cues
    if (this.selectionIndicator) {
        this.selectionIndicator.model.material.diffuse = new pc.Color(1, 0.5, 0); // Orange for manipulation
    }
};

ArtObject.prototype.hideManipulationFeedback = function() {
    // Restore normal selection appearance
    if (this.selectionIndicator) {
        this.selectionIndicator.model.material.diffuse = new pc.Color(0, 0.5, 1); // Blue for selection
    }
};

// Manipulation Methods
ArtObject.prototype.handleManipulation = function(manipulationData) {
    switch (manipulationData.type) {
        case 'move':
            this.handleMove(manipulationData);
            break;
        case 'rotate':
            this.handleRotate(manipulationData);
            break;
        case 'scale':
            this.handleScale(manipulationData);
            break;
    }

    // Fire manipulation event
    this.app.fire('art:moved', this.entity);
};

ArtObject.prototype.handleMove = function(moveData) {
    var newPosition = moveData.position || moveData.worldPosition;
    if (newPosition) {
        this.entity.setPosition(newPosition);
        this.originalPosition.copy(newPosition);
    }
};

ArtObject.prototype.handleRotate = function(rotateData) {
    if (rotateData.rotationDelta) {
        var currentRotation = this.entity.getEulerAngles();
        currentRotation.y += rotateData.rotationDelta * pc.math.RAD_TO_DEG;
        this.entity.setEulerAngles(currentRotation);
        this.originalRotation.copy(this.entity.getRotation());
    }
};

ArtObject.prototype.handleScale = function(scaleData) {
    if (scaleData.scaleFactor) {
        var currentScale = this.entity.getLocalScale();
        var newScale = currentScale.clone().mulScalar(scaleData.scaleFactor);

        // Clamp scale limits
        var minScale = 0.1;
        var maxScale = 5.0;
        newScale.x = pc.math.clamp(newScale.x, minScale, maxScale);
        newScale.y = pc.math.clamp(newScale.y, minScale, maxScale);
        newScale.z = pc.math.clamp(newScale.z, minScale, maxScale);

        this.entity.setLocalScale(newScale);
        this.originalSplatScale.copy(newScale);
    }
};

// Animation System
ArtObject.prototype.updateAnimation = function(dt) {
    if (!this.enableAnimation || this.isManipulating) return;

    this.animationTime += dt;

    // Gentle floating animation
    var floatOffset = Math.sin(this.animationTime * this.floatFrequency * 2 * Math.PI) * this.floatAmplitude;
    var currentPos = this.entity.getPosition();
    var targetPos = this.originalPosition.clone();
    targetPos.y += floatOffset;

    // Smooth interpolation to target position
    currentPos.lerp(currentPos, targetPos, dt * 2);
    this.entity.setPosition(currentPos);

    // Subtle rotation animation
    if (this.enableAnimation && !this.isSelected) {
        var rotationSpeed = 0.1; // degrees per second
        var currentRotation = this.entity.getEulerAngles();
        currentRotation.y += rotationSpeed * dt;
        this.entity.setEulerAngles(currentRotation);
    }
};

// LOD (Level of Detail) System
ArtObject.prototype.updateLOD = function() {
    var camera = this.app.root.findByName('Camera');
    if (!camera) return;

    var distance = this.entity.getPosition().distance(camera.getPosition());
    var newLODLevel = this.calculateLODLevel(distance);

    if (newLODLevel !== this.currentLODLevel) {
        this.applyLODLevel(newLODLevel);
        this.currentLODLevel = newLODLevel;
    }
};

ArtObject.prototype.calculateLODLevel = function(distance) {
    if (distance < 2) return 0;      // High quality
    if (distance < 5) return 1;      // Medium quality
    if (distance < 10) return 2;     // Low quality
    return 3;                        // Very low quality / hidden
};

ArtObject.prototype.applyLODLevel = function(lodLevel) {
    if (!this.entity.gsplat) return;

    switch (lodLevel) {
        case 0: // High quality - close distance
            this.entity.gsplat.pointSize = 1.0;
            this.entity.gsplat.enabled = true;
            this.isVisible = true;
            break;

        case 1: // Medium quality
            this.entity.gsplat.pointSize = 0.8;
            this.entity.gsplat.enabled = true;
            this.isVisible = true;
            break;

        case 2: // Low quality
            this.entity.gsplat.pointSize = 0.6;
            this.entity.gsplat.enabled = true;
            this.isVisible = true;
            break;

        case 3: // Hidden - very far
            this.entity.gsplat.enabled = false;
            this.isVisible = false;
            break;
    }

    // Adjust animation based on LOD
    this.enableAnimation = (lodLevel <= 1);
};

// Frustum Culling
ArtObject.prototype.updateVisibility = function() {
    var camera = this.app.root.findByName('Camera');
    if (!camera) return;

    // Simple distance-based culling
    var distance = this.entity.getPosition().distance(camera.getPosition());
    var maxRenderDistance = 20; // meters

    var shouldBeVisible = distance < maxRenderDistance;

    if (shouldBeVisible !== this.isInView) {
        this.isInView = shouldBeVisible;
        this.entity.enabled = shouldBeVisible;
    }
};

// Physics Integration
ArtObject.prototype.enablePhysicsSimulation = function() {
    if (!this.enablePhysics) return;

    // Add rigidbody component for physics simulation
    if (!this.entity.rigidbody) {
        this.entity.addComponent('rigidbody', {
            type: pc.BODYTYPE_DYNAMIC,
            mass: 1,
            restitution: 0.3,
            friction: 0.7
        });
    }

    // Ensure collision component exists
    if (!this.entity.collision) {
        this.entity.addComponent('collision', {
            type: 'box',
            halfExtents: [0.5, 0.5, 0.5]
        });
    }
};

ArtObject.prototype.disablePhysicsSimulation = function() {
    if (this.entity.rigidbody) {
        this.entity.removeComponent('rigidbody');
    }
};

// Persistence Helpers
ArtObject.prototype.getSerializedState = function() {
    return {
        assetIndex: this.assetIndex,
        position: {
            x: this.entity.getPosition().x,
            y: this.entity.getPosition().y,
            z: this.entity.getPosition().z
        },
        rotation: {
            x: this.entity.getRotation().x,
            y: this.entity.getRotation().y,
            z: this.entity.getRotation().z,
            w: this.entity.getRotation().w
        },
        scale: {
            x: this.entity.getLocalScale().x,
            y: this.entity.getLocalScale().y,
            z: this.entity.getLocalScale().z
        },
        isSelected: this.isSelected,
        enableAnimation: this.enableAnimation
    };
};

ArtObject.prototype.loadFromSerializedState = function(state) {
    this.assetIndex = state.assetIndex;

    this.entity.setPosition(state.position.x, state.position.y, state.position.z);
    this.entity.setRotation(state.rotation.x, state.rotation.y, state.rotation.z, state.rotation.w);
    this.entity.setLocalScale(state.scale.x, state.scale.y, state.scale.z);

    this.originalPosition.copy(this.entity.getPosition());
    this.originalRotation.copy(this.entity.getRotation());
    this.originalSplatScale.copy(this.entity.getLocalScale());

    this.setSelected(state.isSelected || false);
    this.enableAnimation = state.enableAnimation !== undefined ? state.enableAnimation : true;
};

// Audio Integration
ArtObject.prototype.playSelectionSound = function() {
    // Play selection feedback sound
    if (this.entity.sound) {
        this.entity.sound.play('select');
    }
};

ArtObject.prototype.playPlacementSound = function() {
    // Play placement feedback sound
    if (this.entity.sound) {
        this.entity.sound.play('place');
    }
};

// Performance Monitoring
ArtObject.prototype.getPerformanceMetrics = function() {
    return {
        isVisible: this.isVisible,
        lodLevel: this.currentLODLevel,
        isAnimating: this.enableAnimation,
        isSelected: this.isSelected,
        distance: this.entity.getPosition().distance(this.app.root.findByName('Camera').getPosition())
    };
};

// Main Update Loop
ArtObject.prototype.update = function(dt) {
    var now = performance.now();

    // Update LOD system (throttled)
    if (now - this.lastLODUpdate > 100) { // Update every 100ms
        this.updateLOD();
        this.updateVisibility();
        this.lastLODUpdate = now;
    }

    // Update animations
    if (this.isVisible) {
        this.updateAnimation(dt);
    }
};

// Cleanup
ArtObject.prototype.destroy = function() {
    // Remove event listeners
    this.app.off('art:selectObject', this.onSelectObject, this);
    this.app.off('art:deselectAll', this.onDeselectAll, this);
    this.app.off('gesture:manipulateObject', this.onGestureManipulation, this);

    // Clean up collision events
    if (this.entity.collision) {
        this.entity.collision.off('triggerenter', this.onTriggerEnter, this);
        this.entity.collision.off('triggerleave', this.onTriggerLeave, this);
    }

    // Fire removal event
    this.app.fire('art:removed', this.entity);

    console.log('Art object destroyed:', this.entity.name);
};

// Public API
ArtObject.prototype.select = function() {
    this.setSelected(true);
};

ArtObject.prototype.deselect = function() {
    this.setSelected(false);
};

ArtObject.prototype.moveTo = function(position, duration) {
    duration = duration || 1.0;

    // Animate to new position
    var startPos = this.entity.getPosition().clone();
    var endPos = position.clone();
    var startTime = performance.now();

    var animateMove = () => {
        var elapsed = (performance.now() - startTime) / 1000;
        var progress = Math.min(elapsed / duration, 1.0);

        // Smooth easing
        progress = progress * progress * (3 - 2 * progress);

        var currentPos = new pc.Vec3();
        currentPos.lerp(startPos, endPos, progress);
        this.entity.setPosition(currentPos);

        if (progress < 1.0) {
            requestAnimationFrame(animateMove);
        } else {
            this.originalPosition.copy(endPos);
            this.app.fire('art:moved', this.entity);
        }
    };

    animateMove();
};

ArtObject.prototype.resetToOriginal = function() {
    this.entity.setPosition(this.originalPosition);
    this.entity.setRotation(this.originalRotation);
    this.entity.setLocalScale(this.originalSplatScale);
};

ArtObject.prototype.clone = function() {
    // Create a copy of this art object
    var clonedEntity = this.entity.clone();
    clonedEntity.name = this.entity.name + '_Clone';

    // Initialize the cloned art object script
    if (clonedEntity.script && clonedEntity.script.artObject) {
        clonedEntity.script.artObject.initialize();
    }

    return clonedEntity;
};