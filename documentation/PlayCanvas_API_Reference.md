# PlayCanvas API Reference Guide

## Table of Contents
1. [Core Engine Classes](#core-engine-classes)
2. [Entity Component System](#entity-component-system)
3. [Graphics API](#graphics-api)
4. [Input System](#input-system)
5. [Audio System](#audio-system)
6. [Physics Integration](#physics-integration)
7. [Asset Management](#asset-management)
8. [Application Framework](#application-framework)

## Core Engine Classes

### pc.Application
The main application class that manages the entire PlayCanvas runtime.

```javascript
// Create application
var app = new pc.Application(canvas, {
    mouse: new pc.Mouse(canvas),
    keyboard: new pc.Keyboard(window),
    touch: new pc.TouchDevice(canvas),
    gamepads: new pc.GamePads(),
    graphicsDeviceOptions: {
        alpha: false,
        antialias: true
    }
});

// Key properties and methods
app.scene;           // Scene hierarchy
app.root;            // Root entity
app.systems;         // Component systems
app.loader;          // Asset loader
app.assets;          // Asset registry
app.keyboard;        // Keyboard input
app.mouse;           // Mouse input
app.touch;           // Touch input
app.xr;              // WebXR manager

// Application lifecycle
app.start();         // Start the application
app.update(dt);      // Update loop
app.render();        // Render frame
app.destroy();       // Cleanup
```

### pc.Entity
Represents objects in the scene hierarchy.

```javascript
// Create entity
var entity = new pc.Entity('MyEntity');

// Hierarchy manipulation
entity.addChild(childEntity);
entity.removeChild(childEntity);
entity.reparent(newParent);
entity.destroy();

// Component management
entity.addComponent('model', { type: 'box' });
entity.removeComponent('model');
var component = entity.getComponent('model');

// Transform operations
entity.setPosition(x, y, z);
entity.setRotation(x, y, z);
entity.setLocalScale(x, y, z);
entity.translate(x, y, z);
entity.rotate(x, y, z);

// Spatial queries
entity.getPosition();
entity.getLocalPosition();
entity.getRotation();
entity.getEulerAngles();
entity.forward;  // Forward vector
entity.right;    // Right vector
entity.up;       // Up vector

// Event system
entity.on('event', callback);
entity.fire('event', data);
entity.off('event', callback);
```

## Entity Component System

### Component Types

#### Model Component
Renders 3D models and primitives.

```javascript
entity.addComponent('model', {
    type: 'asset',           // 'asset', 'box', 'sphere', 'cylinder', etc.
    asset: modelAsset,       // Model asset reference
    castShadows: true,       // Cast shadows
    receiveShadows: true,    // Receive shadows
    material: materialAsset  // Override material
});

// Access model component
var model = entity.model;
model.meshInstances;       // Array of mesh instances
model.material = newMat;   // Change material
model.enabled = false;     // Disable rendering
```

#### Camera Component
Defines viewpoints and rendering parameters.

```javascript
entity.addComponent('camera', {
    projection: pc.PROJECTION_PERSPECTIVE,  // or ORTHOGRAPHIC
    fov: 45,                // Field of view
    nearClip: 0.1,          // Near clipping plane
    farClip: 1000,          // Far clipping plane
    clearColor: [0, 0, 0, 1], // Background color
    priority: 0             // Render priority
});

// Camera operations
var camera = entity.camera;
camera.screenToWorld(screenX, screenY, cameraZ);  // Screen to world
camera.worldToScreen(worldPos);                   // World to screen
camera.rect = new pc.Vec4(0, 0, 1, 1);          // Viewport rectangle
```

#### Light Component
Illuminates the scene.

```javascript
entity.addComponent('light', {
    type: pc.LIGHTTYPE_DIRECTIONAL,  // DIRECTIONAL, POINT, SPOT
    color: [1, 1, 1],               // Light color
    intensity: 1,                   // Light intensity
    range: 10,                      // Light range (point/spot)
    innerConeAngle: 20,             // Inner cone (spot)
    outerConeAngle: 30,             // Outer cone (spot)
    castShadows: true,              // Enable shadows
    shadowResolution: 1024          // Shadow map resolution
});
```

#### RigidBody Component
Adds physics simulation.

```javascript
entity.addComponent('rigidbody', {
    type: pc.BODYTYPE_DYNAMIC,      // STATIC, DYNAMIC, KINEMATIC
    mass: 1,                        // Object mass
    linearDamping: 0,               // Linear damping
    angularDamping: 0,              // Angular damping
    restitution: 0.5,               // Bounciness
    friction: 0.5                   // Surface friction
});

// Physics operations
var body = entity.rigidbody;
body.applyForce(force);             // Apply force
body.applyImpulse(impulse);         // Apply impulse
body.applyTorque(torque);           // Apply torque
body.linearVelocity;                // Get/set velocity
body.angularVelocity;               // Get/set angular velocity
```

#### Collision Component
Defines collision shapes for physics.

```javascript
entity.addComponent('collision', {
    type: 'box',                    // 'box', 'sphere', 'cylinder', 'mesh'
    halfExtents: [0.5, 0.5, 0.5],  // Half extents for box
    radius: 0.5,                    // Radius for sphere/cylinder
    height: 2,                      // Height for cylinder
    asset: meshAsset                // Mesh asset for complex shapes
});
```

#### Script Component
Attaches custom behavior scripts.

```javascript
entity.addComponent('script');
entity.script.create('scriptName', {
    attributes: {
        speed: 5,
        target: someEntity
    }
});

// Access script instances
var script = entity.script.scriptName;
script.enabled = false;
```

#### Sound Component
Handles 3D positional audio.

```javascript
entity.addComponent('sound');
entity.sound.addSlot('ambient', {
    asset: audioAsset,
    loop: true,
    volume: 0.5,
    pitch: 1.0,
    autoPlay: false,
    3d: true,                       // 3D positional audio
    minDistance: 1,                 // Min distance for 3D
    maxDistance: 10000,             // Max distance for 3D
    rollOffFactor: 1                // Rolloff factor
});

// Sound operations
entity.sound.play('ambient');
entity.sound.pause('ambient');
entity.sound.stop('ambient');
entity.sound.volume = 0.8;
```

#### Animation Component
Controls skeletal and morph target animations.

```javascript
entity.addComponent('anim', {
    assets: [animationAsset],       // Animation assets
    speed: 1.0,                     // Playback speed
    activate: true                  // Auto-activate
});

// Animation control
var anim = entity.anim;
anim.setTrigger('walk');           // Trigger state
anim.setFloat('speed', 2.0);       // Set parameter
anim.setBool('running', true);     // Set boolean
anim.setInteger('state', 1);       // Set integer
```

## Graphics API

### Materials
Define surface appearance and shading.

```javascript
// Create standard material
var material = new pc.StandardMaterial();
material.diffuse = new pc.Color(1, 0, 0);      // Red color
material.metalness = 0.0;                       // Metallic factor
material.roughness = 0.5;                       // Roughness
material.emissive = new pc.Color(0, 0, 0);     // Emissive color
material.opacity = 1.0;                         // Transparency
material.diffuseMap = diffuseTexture;           // Diffuse texture
material.normalMap = normalTexture;             // Normal map
material.metallicMap = metallicTexture;         // Metallic map
material.roughnessMap = roughnessTexture;       // Roughness map
material.update();                              // Apply changes

// Create custom material with shader
var customMaterial = new pc.Material();
customMaterial.shader = customShader;
customMaterial.setParameter('time', performance.now());
```

### Textures
Handle image data for materials.

```javascript
// Create texture from image
var texture = new pc.Texture(graphicsDevice, {
    width: 512,
    height: 512,
    format: pc.PIXELFORMAT_R8_G8_B8_A8,
    minFilter: pc.FILTER_LINEAR,
    magFilter: pc.FILTER_LINEAR,
    addressU: pc.ADDRESS_REPEAT,
    addressV: pc.ADDRESS_REPEAT
});

// Load from URL
var asset = new pc.Asset('texture', 'texture', { url: 'texture.jpg' });
app.assets.load(asset);
asset.ready(function() {
    var texture = asset.resource;
    material.diffuseMap = texture;
});

// Render target
var renderTarget = new pc.RenderTarget({
    colorBuffer: texture,
    depth: true
});
```

### Shaders
Define custom rendering pipelines.

```javascript
// Create shader
var shader = new pc.Shader(graphicsDevice, {
    attributes: {
        vertex_position: pc.SEMANTIC_POSITION,
        vertex_normal: pc.SEMANTIC_NORMAL,
        vertex_texCoord0: pc.SEMANTIC_TEXCOORD0
    },
    vshader: vertexShaderCode,
    fshader: fragmentShaderCode
});

// Shader chunks for customization
pc.shaderChunks.myCustomChunk = `
    // Custom shader code
    vec3 customFunction(vec3 input) {
        return input * 2.0;
    }
`;
```

### Mesh Creation
Generate custom geometry.

```javascript
// Create mesh
var mesh = pc.createMesh(graphicsDevice, positions, {
    normals: normals,
    uvs: uvs,
    indices: indices
});

// Manual mesh creation
var mesh = new pc.Mesh(graphicsDevice);
mesh.vertexBuffer = vertexBuffer;
mesh.indexBuffer[0] = indexBuffer;
mesh.primitive[0].type = pc.PRIMITIVE_TRIANGLES;
mesh.primitive[0].base = 0;
mesh.primitive[0].count = indexCount;
```

## Input System

### Keyboard Input
```javascript
// Keyboard events
app.keyboard.on(pc.EVENT_KEYDOWN, function(event) {
    console.log('Key pressed:', event.key);
});

app.keyboard.on(pc.EVENT_KEYUP, function(event) {
    console.log('Key released:', event.key);
});

// Key state checking
if (app.keyboard.isPressed(pc.KEY_W)) {
    // W key is currently pressed
}

if (app.keyboard.wasPressed(pc.KEY_SPACE)) {
    // Space was pressed this frame
}

if (app.keyboard.wasReleased(pc.KEY_ENTER)) {
    // Enter was released this frame
}
```

### Mouse Input
```javascript
// Mouse events
app.mouse.on(pc.EVENT_MOUSEDOWN, function(event) {
    if (event.button === pc.MOUSEBUTTON_LEFT) {
        console.log('Left click at:', event.x, event.y);
    }
});

app.mouse.on(pc.EVENT_MOUSEMOVE, function(event) {
    console.log('Mouse moved to:', event.x, event.y);
    console.log('Delta:', event.dx, event.dy);
});

app.mouse.on(pc.EVENT_MOUSEWHEEL, function(event) {
    console.log('Wheel delta:', event.wheel);
});

// Mouse state
var mousePos = app.mouse.getPosition();
if (app.mouse.isPressed(pc.MOUSEBUTTON_LEFT)) {
    // Left button is pressed
}
```

### Touch Input
```javascript
// Touch events
app.touch.on(pc.EVENT_TOUCHSTART, function(event) {
    console.log('Touch started:', event.touches.length);

    for (var i = 0; i < event.touches.length; i++) {
        var touch = event.touches[i];
        console.log('Touch', i, ':', touch.x, touch.y);
    }
});

app.touch.on(pc.EVENT_TOUCHMOVE, function(event) {
    // Handle touch movement
});

app.touch.on(pc.EVENT_TOUCHEND, function(event) {
    // Handle touch end
});

// Multi-touch detection
if (app.touch.getTouchById(touchId)) {
    // Touch with ID exists
}
```

### Gamepad Input
```javascript
// Gamepad events
app.gamepads.on('connect', function(gamepad) {
    console.log('Gamepad connected:', gamepad.id);
});

app.gamepads.on('disconnect', function(gamepad) {
    console.log('Gamepad disconnected:', gamepad.id);
});

// Gamepad polling
var gamepads = app.gamepads.gamepads;
for (var i = 0; i < gamepads.length; i++) {
    var gamepad = gamepads[i];
    if (gamepad) {
        // Check buttons
        if (gamepad.button(pc.PAD_1)) {
            console.log('Button 1 pressed');
        }

        // Check axes
        var leftStickX = gamepad.axis(pc.PAD_L_STICK_X);
        var leftStickY = gamepad.axis(pc.PAD_L_STICK_Y);
    }
}
```

## Audio System

### AudioManager
Global audio management.

```javascript
// Global volume control
app.systems.sound.volume = 0.5;

// Audio listener (usually attached to camera)
var listener = app.systems.sound.listener;
listener.setPosition(0, 0, 0);
listener.setVelocity(0, 0, 0);
listener.setOrientation(forward, up);

// 3D audio settings
app.systems.sound.distanceModel = pc.DISTANCE_EXPONENTIAL;
app.systems.sound.dopplerFactor = 1;
app.systems.sound.speedOfSound = 343.3;
```

### Audio Assets
Loading and managing audio files.

```javascript
// Load audio asset
var audioAsset = new pc.Asset('sound', 'audio', { url: 'sound.mp3' });
app.assets.add(audioAsset);
app.assets.load(audioAsset);

audioAsset.ready(function() {
    // Audio ready to use
    entity.sound.addSlot('mySound', {
        asset: audioAsset
    });
});

// Supported formats: MP3, OGG, WAV, M4A
```

## Physics Integration

### RigidBody Dynamics
```javascript
// Create dynamic body
entity.addComponent('rigidbody', {
    type: pc.BODYTYPE_DYNAMIC,
    mass: 1
});

// Apply forces
var force = new pc.Vec3(0, 10, 0);
entity.rigidbody.applyForce(force);

var impulse = new pc.Vec3(0, 5, 0);
entity.rigidbody.applyImpulse(impulse);

// Velocity control
entity.rigidbody.linearVelocity = new pc.Vec3(1, 0, 0);
entity.rigidbody.angularVelocity = new pc.Vec3(0, 1, 0);

// Constraints
entity.rigidbody.linearFactor = new pc.Vec3(1, 0, 1);  // Freeze Y axis
entity.rigidbody.angularFactor = new pc.Vec3(0, 1, 0); // Only rotate around Y
```

### Collision Detection
```javascript
// Collision events
entity.collision.on('collisionstart', function(result) {
    var other = result.other;
    var contact = result.contacts[0];
    console.log('Collision with:', other.name);
    console.log('Contact point:', contact.point);
    console.log('Contact normal:', contact.normal);
});

entity.collision.on('collisionend', function(other) {
    console.log('Collision ended with:', other.name);
});

// Trigger volumes
entity.collision.on('triggerenter', function(other) {
    console.log('Trigger entered by:', other.name);
});

entity.collision.on('triggerleave', function(other) {
    console.log('Trigger left by:', other.name);
});
```

### Ray Casting
```javascript
// Raycast
var start = new pc.Vec3(0, 10, 0);
var end = new pc.Vec3(0, -10, 0);

var result = app.systems.rigidbody.raycastFirst(start, end);
if (result) {
    console.log('Hit entity:', result.entity.name);
    console.log('Hit point:', result.point);
    console.log('Hit normal:', result.normal);
    console.log('Hit distance:', result.distance);
}

// Raycast all
var results = app.systems.rigidbody.raycastAll(start, end);
for (var i = 0; i < results.length; i++) {
    var hit = results[i];
    console.log('Hit:', hit.entity.name, 'at distance:', hit.distance);
}
```

## Asset Management

### Asset Registry
```javascript
// Asset creation
var asset = new pc.Asset('myAsset', 'texture', {
    url: 'texture.jpg'
});

// Add to registry
app.assets.add(asset);

// Load asset
app.assets.load(asset);

// Asset events
asset.on('load', function() {
    console.log('Asset loaded');
});

asset.on('error', function(err) {
    console.log('Asset error:', err);
});

// Find assets
var asset = app.assets.find('myAsset');
var assets = app.assets.findByTag('environment');

// Asset filtering
var textureAssets = app.assets.filter(function(asset) {
    return asset.type === 'texture';
});
```

### Asset Loading
```javascript
// Batch loading
var assetsToLoad = [asset1, asset2, asset3];
var assetsLoaded = 0;

assetsToLoad.forEach(function(asset) {
    asset.ready(function() {
        assetsLoaded++;
        if (assetsLoaded === assetsToLoad.length) {
            console.log('All assets loaded');
        }
    });

    app.assets.load(asset);
});

// Preloading
app.preload(function() {
    console.log('All preload assets loaded');
    app.start();
});
```

## Application Framework

### Application Events
```javascript
// Application lifecycle
app.on('start', function() {
    console.log('Application started');
});

app.on('update', function(dt) {
    // Update logic
});

app.on('render', function() {
    // Custom rendering
});

app.on('postrender', function() {
    // Post-render logic
});

// Library loading
app.on('librariesloaded', function() {
    console.log('All libraries loaded');
});

// DOM events
app.on('canvasresized', function(width, height) {
    console.log('Canvas resized:', width, 'x', height);
});
```

### Scene Management
```javascript
// Scene hierarchy
var root = app.root;
var scene = app.scene;

// Find entities
var entity = root.findByName('EntityName');
var entities = root.findByTag('enemy');
var childEntity = entity.findByPath('child/grandchild');

// Scene traversal
function traverseHierarchy(entity, callback) {
    callback(entity);

    var children = entity.children;
    for (var i = 0; i < children.length; i++) {
        traverseHierarchy(children[i], callback);
    }
}

// Scene serialization
var sceneData = app.scenes.serialize(scene);
var newScene = app.scenes.deserialize(sceneData);
```

This API reference provides comprehensive coverage of the PlayCanvas engine's core functionality, enabling developers to build sophisticated 3D applications and games.