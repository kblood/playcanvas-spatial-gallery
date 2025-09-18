/**
 * Gesture Controller - Handles touch, hand tracking, and controller input for AR/VR
 * Manages interaction gestures for art object manipulation
 */
var GestureController = pc.createScript('gestureController');

GestureController.attributes.add('gestureMode', {
    type: 'string',
    default: 'placement',
    enum: [
        { 'Placement': 'placement' },
        { 'Edit': 'edit' },
        { 'Exhibition': 'exhibition' }
    ],
    title: 'Gesture Mode'
});

GestureController.attributes.add('enableHandTracking', {
    type: 'boolean',
    default: true,
    title: 'Enable Hand Tracking'
});

GestureController.attributes.add('tapThreshold', {
    type: 'number',
    default: 0.3,
    title: 'Tap Time Threshold (seconds)'
});

GestureController.attributes.add('longPressThreshold', {
    type: 'number',
    default: 1.0,
    title: 'Long Press Threshold (seconds)'
});

GestureController.prototype.initialize = function() {
    // Gesture state management
    this.currentMode = this.gestureMode;
    this.activeGestures = new Map(); // touchId/pointerId -> gestureData
    this.gestureHistory = [];

    // Touch input state
    this.touches = new Map(); // touchId -> touchData
    this.lastTouchTime = 0;
    this.touchStartPositions = new Map();

    // Pinch/scale gesture state
    this.isPinching = false;
    this.pinchStartDistance = 0;
    this.pinchCurrentDistance = 0;
    this.pinchScale = 1.0;

    // Rotation gesture state
    this.isRotating = false;
    this.rotationStartAngle = 0;
    this.rotationCurrentAngle = 0;
    this.rotationDelta = 0;

    // Hand tracking state
    this.handTrackingEnabled = false;
    this.leftHand = null;
    this.rightHand = null;
    this.handPinchStates = { left: false, right: false };

    // Controller state (VR)
    this.controllers = [];
    this.controllerStates = new Map();

    // Manipulation target
    this.manipulationTarget = null;
    this.manipulationStartTransform = null;

    // Hit testing
    this.raycastResults = [];
    this.lastHitPosition = new pc.Vec3();

    // Setup input handlers
    this.setupInputHandlers();
    this.setupXRInputHandlers();

    console.log('Gesture Controller initialized');
};

GestureController.prototype.setupInputHandlers = function() {
    // Touch events
    if (this.app.touch) {
        this.app.touch.on(pc.EVENT_TOUCHSTART, this.onTouchStart, this);
        this.app.touch.on(pc.EVENT_TOUCHMOVE, this.onTouchMove, this);
        this.app.touch.on(pc.EVENT_TOUCHEND, this.onTouchEnd, this);
        this.app.touch.on(pc.EVENT_TOUCHCANCEL, this.onTouchCancel, this);
    }

    // Mouse events (for desktop testing)
    if (this.app.mouse) {
        this.app.mouse.on(pc.EVENT_MOUSEDOWN, this.onMouseDown, this);
        this.app.mouse.on(pc.EVENT_MOUSEMOVE, this.onMouseMove, this);
        this.app.mouse.on(pc.EVENT_MOUSEUP, this.onMouseUp, this);
    }

    // Keyboard shortcuts
    if (this.app.keyboard) {
        this.app.keyboard.on(pc.EVENT_KEYDOWN, this.onKeyDown, this);
    }
};

GestureController.prototype.setupXRInputHandlers = function() {
    if (!this.app.xr) return;

    // XR session events
    this.app.xr.on('start', this.onXRStart, this);
    this.app.xr.on('end', this.onXREnd, this);

    // Controller events
    this.app.xr.input.on('sourceadd', this.onControllerAdd, this);
    this.app.xr.input.on('sourceremove', this.onControllerRemove, this);
    this.app.xr.input.on('select', this.onControllerSelect, this);
    this.app.xr.input.on('selectstart', this.onControllerSelectStart, this);
    this.app.xr.input.on('selectend', this.onControllerSelectEnd, this);
    this.app.xr.input.on('squeeze', this.onControllerSqueeze, this);
};

GestureController.prototype.onXRStart = function() {
    console.log('XR started, enabling XR gesture input');

    // Enable hand tracking if supported
    if (this.enableHandTracking && this.app.xr.hands && this.app.xr.hands.supported) {
        this.setupHandTracking();
    }

    // Setup hit testing for surface placement
    if (this.app.xr.hitTest && this.app.xr.hitTest.supported) {
        this.app.xr.hitTest.start();
    }
};

GestureController.prototype.onXREnd = function() {
    console.log('XR ended, disabling XR gesture input');
    this.handTrackingEnabled = false;
    this.controllers = [];
    this.controllerStates.clear();
};

GestureController.prototype.setupHandTracking = function() {
    this.handTrackingEnabled = true;

    this.app.xr.hands.on('tracking', (inputSource, hand) => {
        if (inputSource.handedness === 'left') {
            this.leftHand = hand;
        } else if (inputSource.handedness === 'right') {
            this.rightHand = hand;
        }
    });

    this.app.xr.hands.on('lost', (inputSource) => {
        if (inputSource.handedness === 'left') {
            this.leftHand = null;
        } else if (inputSource.handedness === 'right') {
            this.rightHand = null;
        }
    });

    console.log('Hand tracking enabled');
};

// Touch Input Handlers
GestureController.prototype.onTouchStart = function(event) {
    var now = performance.now();
    this.lastTouchTime = now;

    for (var i = 0; i < event.touches.length; i++) {
        var touch = event.touches[i];
        var touchData = {
            id: touch.id,
            startX: touch.x,
            startY: touch.y,
            currentX: touch.x,
            currentY: touch.y,
            startTime: now,
            lastTime: now,
            isActive: true
        };

        this.touches.set(touch.id, touchData);
        this.touchStartPositions.set(touch.id, { x: touch.x, y: touch.y });
    }

    // Detect gesture type based on number of touches
    if (event.touches.length === 1) {
        this.handleSingleTouchStart(event.touches[0]);
    } else if (event.touches.length === 2) {
        this.handleTwoTouchStart(event.touches);
    }
};

GestureController.prototype.onTouchMove = function(event) {
    var now = performance.now();

    for (var i = 0; i < event.touches.length; i++) {
        var touch = event.touches[i];
        var touchData = this.touches.get(touch.id);

        if (touchData) {
            touchData.currentX = touch.x;
            touchData.currentY = touch.y;
            touchData.lastTime = now;
        }
    }

    // Handle different gesture types
    if (event.touches.length === 1) {
        this.handleSingleTouchMove(event.touches[0]);
    } else if (event.touches.length === 2) {
        this.handleTwoTouchMove(event.touches);
    }
};

GestureController.prototype.onTouchEnd = function(event) {
    var now = performance.now();

    for (var i = 0; i < event.changedTouches.length; i++) {
        var touch = event.changedTouches[i];
        var touchData = this.touches.get(touch.id);

        if (touchData) {
            touchData.endTime = now;
            touchData.isActive = false;

            // Determine gesture type
            this.analyzeCompletedGesture(touchData);

            // Cleanup
            this.touches.delete(touch.id);
            this.touchStartPositions.delete(touch.id);
        }
    }

    // Reset multi-touch gestures
    if (this.touches.size < 2) {
        this.isPinching = false;
        this.isRotating = false;
    }
};

GestureController.prototype.onTouchCancel = function(event) {
    // Clean up cancelled touches
    for (var i = 0; i < event.changedTouches.length; i++) {
        var touch = event.changedTouches[i];
        this.touches.delete(touch.id);
        this.touchStartPositions.delete(touch.id);
    }

    this.isPinching = false;
    this.isRotating = false;
};

// Single Touch Gestures
GestureController.prototype.handleSingleTouchStart = function(touch) {
    // Perform hit test to find interaction target
    this.performHitTest(touch.x, touch.y);
};

GestureController.prototype.handleSingleTouchMove = function(touch) {
    var touchData = this.touches.get(touch.id);
    if (!touchData) return;

    var deltaX = touch.x - touchData.startX;
    var deltaY = touch.y - touchData.startY;
    var distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

    // If moved significantly, this is a drag gesture
    if (distance > 10 && this.manipulationTarget) {
        this.handleDragGesture(touch, deltaX, deltaY);
    }
};

GestureController.prototype.analyzeCompletedGesture = function(touchData) {
    var duration = touchData.endTime - touchData.startTime;
    var deltaX = touchData.currentX - touchData.startX;
    var deltaY = touchData.currentY - touchData.startY;
    var distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

    if (duration < this.tapThreshold * 1000 && distance < 10) {
        // Tap gesture
        this.handleTapGesture(touchData);
    } else if (duration > this.longPressThreshold * 1000 && distance < 15) {
        // Long press gesture
        this.handleLongPressGesture(touchData);
    } else if (distance > 10) {
        // Drag gesture (already handled in move)
        this.finalizeDragGesture(touchData);
    }
};

GestureController.prototype.handleTapGesture = function(touchData) {
    console.log('Tap gesture detected');

    // Convert screen coordinates to world position
    var worldPosition = this.screenToWorldPosition(touchData.startX, touchData.startY);

    if (worldPosition) {
        this.app.fire('gesture:tap', {
            screenPosition: { x: touchData.startX, y: touchData.startY },
            worldPosition: worldPosition,
            mode: this.currentMode
        });
    }
};

GestureController.prototype.handleLongPressGesture = function(touchData) {
    console.log('Long press gesture detected');

    var worldPosition = this.screenToWorldPosition(touchData.startX, touchData.startY);

    if (worldPosition) {
        this.app.fire('gesture:longPress', {
            screenPosition: { x: touchData.startX, y: touchData.startY },
            worldPosition: worldPosition,
            mode: this.currentMode
        });
    }
};

GestureController.prototype.handleDragGesture = function(touch, deltaX, deltaY) {
    if (!this.manipulationTarget) return;

    // Convert screen delta to world movement
    var camera = this.app.root.findByName('Camera');
    if (!camera) return;

    // Calculate drag direction in world space
    var screenDelta = new pc.Vec2(deltaX, deltaY);
    var worldDelta = this.screenDeltaToWorldDelta(screenDelta, this.manipulationTarget.getPosition());

    // Apply movement to target
    var currentPos = this.manipulationTarget.getPosition();
    var newPos = currentPos.clone().add(worldDelta);

    this.manipulationTarget.setPosition(newPos);

    this.app.fire('gesture:drag', {
        target: this.manipulationTarget,
        worldDelta: worldDelta,
        newPosition: newPos
    });
};

GestureController.prototype.finalizeDragGesture = function(touchData) {
    if (this.manipulationTarget) {
        this.app.fire('gesture:dragEnd', {
            target: this.manipulationTarget
        });

        this.manipulationTarget = null;
        this.manipulationStartTransform = null;
    }
};

// Two Touch Gestures (Pinch/Rotate)
GestureController.prototype.handleTwoTouchStart = function(touches) {
    if (touches.length < 2) return;

    var touch1 = touches[0];
    var touch2 = touches[1];

    // Calculate initial pinch distance
    var dx = touch2.x - touch1.x;
    var dy = touch2.y - touch1.y;
    this.pinchStartDistance = Math.sqrt(dx * dx + dy * dy);
    this.pinchCurrentDistance = this.pinchStartDistance;

    // Calculate initial rotation angle
    this.rotationStartAngle = Math.atan2(dy, dx);
    this.rotationCurrentAngle = this.rotationStartAngle;

    this.isPinching = true;
    this.isRotating = true;

    console.log('Two-touch gesture started');
};

GestureController.prototype.handleTwoTouchMove = function(touches) {
    if (touches.length < 2 || (!this.isPinching && !this.isRotating)) return;

    var touch1 = touches[0];
    var touch2 = touches[1];

    var dx = touch2.x - touch1.x;
    var dy = touch2.y - touch1.y;

    // Update pinch gesture
    if (this.isPinching) {
        this.pinchCurrentDistance = Math.sqrt(dx * dx + dy * dy);
        var scaleFactor = this.pinchCurrentDistance / this.pinchStartDistance;

        this.app.fire('gesture:pinch', {
            scaleFactor: scaleFactor,
            target: this.manipulationTarget
        });
    }

    // Update rotation gesture
    if (this.isRotating) {
        this.rotationCurrentAngle = Math.atan2(dy, dx);
        this.rotationDelta = this.rotationCurrentAngle - this.rotationStartAngle;

        this.app.fire('gesture:rotate', {
            rotationDelta: this.rotationDelta,
            target: this.manipulationTarget
        });
    }
};

// Hit Testing and World Position Calculation
GestureController.prototype.performHitTest = function(screenX, screenY) {
    var camera = this.app.root.findByName('Camera');
    if (!camera) return null;

    // Create ray from camera through screen point
    var ray = camera.camera.screenToWorld(screenX, screenY, camera.camera.farClip);
    var rayDirection = ray.sub(camera.getPosition()).normalize();

    // Raycast to find objects
    var result = this.app.systems.rigidbody.raycastFirst(
        camera.getPosition(),
        camera.getPosition().clone().add(rayDirection.scale(100))
    );

    if (result && result.entity) {
        // Check if hit object is an art object
        if (result.entity.script && result.entity.script.artObject) {
            this.manipulationTarget = result.entity;
            this.manipulationStartTransform = {
                position: result.entity.getPosition().clone(),
                rotation: result.entity.getRotation().clone(),
                scale: result.entity.getLocalScale().clone()
            };

            console.log('Selected art object for manipulation:', result.entity.name);
        }

        this.lastHitPosition.copy(result.point);
        return result.point;
    }

    // Fallback: use XR hit test if available
    if (this.app.xr.active && this.app.xr.hitTest && this.app.xr.hitTest.supported) {
        var hitTestResults = this.app.xr.hitTest.test(screenX, screenY);
        if (hitTestResults.length > 0) {
            var hitPose = hitTestResults[0].pose;
            this.lastHitPosition.copy(hitPose.position);
            return hitPose.position;
        }
    }

    return null;
};

GestureController.prototype.screenToWorldPosition = function(screenX, screenY) {
    // Try hit testing first
    var hitPosition = this.performHitTest(screenX, screenY);
    if (hitPosition) {
        return hitPosition;
    }

    // Fallback: project to a plane in front of camera
    var camera = this.app.root.findByName('Camera');
    if (!camera) return null;

    var worldPos = camera.camera.screenToWorld(screenX, screenY, 1.5); // 1.5m in front
    return worldPos;
};

GestureController.prototype.screenDeltaToWorldDelta = function(screenDelta, targetWorldPos) {
    var camera = this.app.root.findByName('Camera');
    if (!camera) return new pc.Vec3();

    // Get camera vectors
    var cameraRight = camera.right.clone();
    var cameraUp = camera.up.clone();

    // Scale based on distance to target
    var distance = camera.getPosition().distance(targetWorldPos);
    var scale = distance * 0.001; // Adjust sensitivity

    // Convert screen delta to world delta
    var worldDelta = new pc.Vec3();
    worldDelta.add(cameraRight.scale(screenDelta.x * scale));
    worldDelta.add(cameraUp.scale(-screenDelta.y * scale)); // Negative Y for screen coordinates

    return worldDelta;
};

// VR Controller Input
GestureController.prototype.onControllerAdd = function(inputSource) {
    console.log('Controller added:', inputSource.handedness);
    this.controllers.push(inputSource);

    this.controllerStates.set(inputSource, {
        isSelecting: false,
        selectStartTime: 0,
        lastPosition: new pc.Vec3(),
        lastRotation: new pc.Quat()
    });
};

GestureController.prototype.onControllerRemove = function(inputSource) {
    console.log('Controller removed:', inputSource.handedness);
    var index = this.controllers.indexOf(inputSource);
    if (index > -1) {
        this.controllers.splice(index, 1);
    }
    this.controllerStates.delete(inputSource);
};

GestureController.prototype.onControllerSelect = function(inputSource) {
    console.log('Controller select:', inputSource.handedness);

    var ray = inputSource.getOrigin();
    var direction = inputSource.getDirection();

    // Perform raycast
    var result = this.app.systems.rigidbody.raycastFirst(
        ray,
        ray.clone().add(direction.clone().scale(100))
    );

    if (result) {
        this.app.fire('gesture:controllerSelect', {
            inputSource: inputSource,
            hitPoint: result.point,
            hitEntity: result.entity
        });
    }
};

GestureController.prototype.onControllerSelectStart = function(inputSource) {
    var state = this.controllerStates.get(inputSource);
    if (state) {
        state.isSelecting = true;
        state.selectStartTime = performance.now();
    }
};

GestureController.prototype.onControllerSelectEnd = function(inputSource) {
    var state = this.controllerStates.get(inputSource);
    if (state) {
        var duration = performance.now() - state.selectStartTime;
        state.isSelecting = false;

        if (duration > this.longPressThreshold * 1000) {
            this.app.fire('gesture:controllerLongPress', { inputSource: inputSource });
        }
    }
};

GestureController.prototype.onControllerSqueeze = function(inputSource) {
    console.log('Controller squeeze:', inputSource.handedness);

    this.app.fire('gesture:controllerSqueeze', {
        inputSource: inputSource
    });
};

// Hand Tracking Input
GestureController.prototype.updateHandTracking = function(dt) {
    if (!this.handTrackingEnabled) return;

    // Check for pinch gestures
    if (this.leftHand) {
        this.updateHandPinch('left', this.leftHand);
    }

    if (this.rightHand) {
        this.updateHandPinch('right', this.rightHand);
    }
};

GestureController.prototype.updateHandPinch = function(handedness, hand) {
    // Simplified pinch detection
    var thumbTip = hand.joints[pc.XRHAND_THUMB_TIP];
    var indexTip = hand.joints[pc.XRHAND_INDEX_TIP];

    if (!thumbTip || !indexTip) return;

    var distance = thumbTip.position.distance(indexTip.position);
    var isPinching = distance < 0.03; // 3cm threshold

    var wasP pinching = this.handPinchStates[handedness];

    if (isPinching && !wasPinching) {
        // Pinch start
        this.handPinchStates[handedness] = true;
        this.app.fire('gesture:handPinchStart', {
            handedness: handedness,
            position: thumbTip.position.clone()
        });
    } else if (!isPinching && wasPinching) {
        // Pinch end
        this.handPinchStates[handedness] = false;
        this.app.fire('gesture:handPinchEnd', {
            handedness: handedness
        });
    }
};

// Mouse Input (Desktop Testing)
GestureController.prototype.onMouseDown = function(event) {
    if (this.app.xr.active) return; // Ignore mouse in XR

    this.performHitTest(event.x, event.y);
};

GestureController.prototype.onMouseMove = function(event) {
    if (this.app.xr.active) return;

    if (this.app.mouse.isPressed(pc.MOUSEBUTTON_LEFT) && this.manipulationTarget) {
        this.handleDragGesture({ x: event.x, y: event.y }, event.dx, event.dy);
    }
};

GestureController.prototype.onMouseUp = function(event) {
    if (this.app.xr.active) return;

    this.finalizeDragGesture({});
};

GestureController.prototype.onKeyDown = function(event) {
    // Keyboard shortcuts for testing
    switch (event.key) {
        case pc.KEY_M:
            this.setMode('edit');
            break;
        case pc.KEY_P:
            this.setMode('placement');
            break;
        case pc.KEY_E:
            this.setMode('exhibition');
            break;
    }
};

// Public API
GestureController.prototype.setMode = function(mode) {
    if (mode !== this.currentMode) {
        console.log('Gesture mode changed to:', mode);
        this.currentMode = mode;

        // Reset gesture state
        this.manipulationTarget = null;
        this.isPinching = false;
        this.isRotating = false;

        this.app.fire('gesture:modeChanged', mode);
    }
};

GestureController.prototype.enableManipulation = function(target) {
    this.manipulationTarget = target;
    this.manipulationStartTransform = {
        position: target.getPosition().clone(),
        rotation: target.getRotation().clone(),
        scale: target.getLocalScale().clone()
    };

    console.log('Enabled manipulation for:', target.name);
};

GestureController.prototype.disableManipulation = function() {
    this.manipulationTarget = null;
    this.manipulationStartTransform = null;
    this.isPinching = false;
    this.isRotating = false;
};

GestureController.prototype.getManipulationTarget = function() {
    return this.manipulationTarget;
};

GestureController.prototype.update = function(dt) {
    // Update hand tracking
    this.updateHandTracking(dt);

    // Update controller states
    this.updateControllerStates(dt);
};

GestureController.prototype.updateControllerStates = function(dt) {
    this.controllers.forEach(inputSource => {
        var state = this.controllerStates.get(inputSource);
        if (state && state.isSelecting) {
            // Handle continuous selection
            var duration = performance.now() - state.selectStartTime;
            if (duration > 100) { // 100ms threshold
                this.app.fire('gesture:controllerHold', {
                    inputSource: inputSource,
                    duration: duration
                });
            }
        }
    });
};