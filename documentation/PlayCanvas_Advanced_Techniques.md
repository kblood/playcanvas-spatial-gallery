# PlayCanvas Advanced Techniques

## Table of Contents
1. [Advanced Scripting](#advanced-scripting)
2. [Performance Optimization](#performance-optimization)
3. [Custom Shaders](#custom-shaders)
4. [Networking and Multiplayer](#networking-and-multiplayer)
5. [WebXR Development](#webxr-development)
6. [Advanced Animation](#advanced-animation)
7. [Procedural Generation](#procedural-generation)
8. [Asset Pipeline](#asset-pipeline)

## Advanced Scripting

### Script Attributes
Define configurable parameters for your scripts:

```javascript
var AdvancedController = pc.createScript('advancedController');

// Define script attributes
AdvancedController.attributes.add('speed', {
    type: 'number',
    default: 5,
    title: 'Movement Speed'
});

AdvancedController.attributes.add('target', {
    type: 'entity',
    title: 'Target Entity'
});

AdvancedController.attributes.add('materials', {
    type: 'asset',
    assetType: 'material',
    array: true,
    title: 'Material List'
});
```

### Event System
Implement loose coupling with events:

```javascript
// Event emitter
this.app.fire('player:died', this.entity);

// Event listener
this.app.on('player:died', function(player) {
    // Handle player death
});

// Entity-specific events
this.entity.fire('health:changed', newHealth);
this.entity.on('health:changed', this.onHealthChanged, this);
```

### Object Pooling
Optimize performance with object pools:

```javascript
var ObjectPool = pc.createScript('objectPool');

ObjectPool.prototype.initialize = function() {
    this.pool = [];
    this.activeObjects = [];

    // Pre-create objects
    for (var i = 0; i < 50; i++) {
        var obj = this.createObject();
        obj.enabled = false;
        this.pool.push(obj);
    }
};

ObjectPool.prototype.getObject = function() {
    var obj;
    if (this.pool.length > 0) {
        obj = this.pool.pop();
    } else {
        obj = this.createObject();
    }

    obj.enabled = true;
    this.activeObjects.push(obj);
    return obj;
};

ObjectPool.prototype.returnObject = function(obj) {
    obj.enabled = false;
    var index = this.activeObjects.indexOf(obj);
    if (index > -1) {
        this.activeObjects.splice(index, 1);
        this.pool.push(obj);
    }
};
```

### Advanced Input Handling
Create sophisticated input systems:

```javascript
var InputManager = pc.createScript('inputManager');

InputManager.prototype.initialize = function() {
    this.actions = {};
    this.bindings = {
        'move_forward': [pc.KEY_W, pc.KEY_UP],
        'move_backward': [pc.KEY_S, pc.KEY_DOWN],
        'jump': [pc.KEY_SPACE],
        'interact': [pc.KEY_E, pc.MOUSEBUTTON_LEFT]
    };

    this.setupInputHandlers();
};

InputManager.prototype.isActionPressed = function(action) {
    var keys = this.bindings[action];
    if (!keys) return false;

    for (var i = 0; i < keys.length; i++) {
        if (keys[i] < 5) { // Mouse button
            if (this.app.mouse.isPressed(keys[i])) return true;
        } else { // Keyboard key
            if (this.app.keyboard.isPressed(keys[i])) return true;
        }
    }
    return false;
};
```

## Performance Optimization

### Culling and LOD Systems
Implement level-of-detail for better performance:

```javascript
var LODManager = pc.createScript('lodManager');

LODManager.prototype.initialize = function() {
    this.camera = this.app.root.findByName('Camera');
    this.objects = [];
    this.distances = [10, 25, 50]; // LOD distances
};

LODManager.prototype.update = function(dt) {
    var cameraPos = this.camera.getPosition();

    for (var i = 0; i < this.objects.length; i++) {
        var obj = this.objects[i];
        var distance = obj.getPosition().distance(cameraPos);

        var lodLevel = this.calculateLOD(distance);
        this.setLODLevel(obj, lodLevel);
    }
};

LODManager.prototype.calculateLOD = function(distance) {
    for (var i = 0; i < this.distances.length; i++) {
        if (distance < this.distances[i]) {
            return i;
        }
    }
    return this.distances.length; // Furthest LOD or hidden
};
```

### Batch Rendering
Optimize draw calls with instancing:

```javascript
var InstanceRenderer = pc.createScript('instanceRenderer');

InstanceRenderer.prototype.initialize = function() {
    this.instances = [];
    this.matrices = [];
    this.maxInstances = 1000;

    this.setupInstancedMesh();
};

InstanceRenderer.prototype.addInstance = function(position, rotation, scale) {
    if (this.instances.length >= this.maxInstances) return;

    var matrix = new pc.Mat4();
    matrix.setTRS(position, rotation, scale);

    this.instances.push({
        matrix: matrix,
        position: position,
        rotation: rotation,
        scale: scale
    });

    this.updateInstanceData();
};
```

### Memory Management
Proper resource cleanup:

```javascript
var ResourceManager = pc.createScript('resourceManager');

ResourceManager.prototype.initialize = function() {
    this.loadedAssets = new Set();
    this.textureCache = new Map();
};

ResourceManager.prototype.loadAsset = function(assetId, callback) {
    if (this.loadedAssets.has(assetId)) {
        callback(null, this.app.assets.get(assetId).resource);
        return;
    }

    var asset = this.app.assets.get(assetId);
    asset.ready(function() {
        this.loadedAssets.add(assetId);
        callback(null, asset.resource);
    }.bind(this));

    this.app.assets.load(asset);
};

ResourceManager.prototype.cleanup = function() {
    this.loadedAssets.forEach(function(assetId) {
        var asset = this.app.assets.get(assetId);
        if (asset) {
            asset.unload();
        }
    }.bind(this));

    this.loadedAssets.clear();
    this.textureCache.clear();
};
```

## Custom Shaders

### Vertex Shader Example
```glsl
attribute vec3 vertex_position;
attribute vec3 vertex_normal;
attribute vec2 vertex_texCoord0;

uniform mat4 matrix_viewProjection;
uniform mat4 matrix_model;
uniform mat3 matrix_normal;

varying vec3 vNormal;
varying vec2 vUv;
varying vec3 vWorldPos;

void main(void) {
    vec4 worldPos = matrix_model * vec4(vertex_position, 1.0);
    vWorldPos = worldPos.xyz;
    vNormal = normalize(matrix_normal * vertex_normal);
    vUv = vertex_texCoord0;

    gl_Position = matrix_viewProjection * worldPos;
}
```

### Fragment Shader Example
```glsl
precision mediump float;

varying vec3 vNormal;
varying vec2 vUv;
varying vec3 vWorldPos;

uniform sampler2D texture_diffuse;
uniform vec3 light_globalAmbient;
uniform float material_shininess;

void main(void) {
    vec3 normal = normalize(vNormal);
    vec4 texColor = texture2D(texture_diffuse, vUv);

    // Simple lighting calculation
    vec3 lightDir = normalize(vec3(1.0, 1.0, 1.0));
    float ndotl = max(dot(normal, lightDir), 0.0);

    vec3 finalColor = texColor.rgb * (light_globalAmbient + ndotl);

    gl_FragColor = vec4(finalColor, texColor.a);
}
```

### Custom Material Script
```javascript
var CustomMaterial = pc.createScript('customMaterial');

CustomMaterial.prototype.initialize = function() {
    var device = this.app.graphicsDevice;

    var vertexShader = /* vertex shader code */;
    var fragmentShader = /* fragment shader code */;

    var shader = new pc.Shader(device, {
        vertex: vertexShader,
        fragment: fragmentShader
    });

    this.material = new pc.Material();
    this.material.shader = shader;

    this.entity.model.material = this.material;
};
```

## Networking and Multiplayer

### WebSocket Integration
```javascript
var NetworkManager = pc.createScript('networkManager');

NetworkManager.prototype.initialize = function() {
    this.socket = new WebSocket('ws://your-server.com:8080');
    this.players = {};

    this.socket.onopen = this.onConnected.bind(this);
    this.socket.onmessage = this.onMessage.bind(this);
    this.socket.onclose = this.onDisconnected.bind(this);
};

NetworkManager.prototype.onMessage = function(event) {
    var data = JSON.parse(event.data);

    switch(data.type) {
        case 'player_update':
            this.updatePlayer(data.playerId, data.position, data.rotation);
            break;
        case 'player_joined':
            this.createPlayer(data.playerId);
            break;
        case 'player_left':
            this.removePlayer(data.playerId);
            break;
    }
};

NetworkManager.prototype.sendPlayerUpdate = function() {
    var data = {
        type: 'player_update',
        position: this.entity.getPosition(),
        rotation: this.entity.getRotation()
    };

    this.socket.send(JSON.stringify(data));
};
```

### Client-Side Prediction
```javascript
var PredictiveMovement = pc.createScript('predictiveMovement');

PredictiveMovement.prototype.initialize = function() {
    this.inputBuffer = [];
    this.stateBuffer = [];
    this.serverTick = 0;
    this.clientTick = 0;
};

PredictiveMovement.prototype.update = function(dt) {
    this.clientTick++;

    // Capture input
    var input = this.captureInput();
    input.tick = this.clientTick;
    this.inputBuffer.push(input);

    // Apply input locally (prediction)
    this.applyInput(input);

    // Store state for reconciliation
    this.stateBuffer.push({
        tick: this.clientTick,
        position: this.entity.getPosition().clone(),
        velocity: this.velocity.clone()
    });

    // Send input to server
    this.sendInput(input);
};

PredictiveMovement.prototype.reconcileState = function(serverState) {
    // Find the state at server tick
    var stateIndex = this.stateBuffer.findIndex(s => s.tick === serverState.tick);
    if (stateIndex === -1) return;

    var clientState = this.stateBuffer[stateIndex];

    // Check for discrepancy
    if (clientState.position.distance(serverState.position) > 0.1) {
        // Apply server state
        this.entity.setPosition(serverState.position);
        this.velocity.copy(serverState.velocity);

        // Re-apply all inputs since server state
        for (var i = stateIndex + 1; i < this.stateBuffer.length; i++) {
            var inputIndex = this.inputBuffer.findIndex(inp => inp.tick === this.stateBuffer[i].tick);
            if (inputIndex !== -1) {
                this.applyInput(this.inputBuffer[inputIndex]);
            }
        }
    }
};
```

## WebXR Development

### VR Camera Setup
```javascript
var VRCamera = pc.createScript('vrCamera');

VRCamera.prototype.initialize = function() {
    this.camera = this.entity.camera;

    if (this.app.xr.supported) {
        this.setupVR();
    }
};

VRCamera.prototype.setupVR = function() {
    // Enable VR
    this.app.xr.start(this.camera, pc.XRTYPE_VR, pc.XRSPACE_LOCAL);

    // Handle controller input
    this.app.xr.input.on('select', this.onControllerSelect, this);
    this.app.xr.input.on('selectstart', this.onControllerSelectStart, this);
    this.app.xr.input.on('selectend', this.onControllerSelectEnd, this);
};

VRCamera.prototype.onControllerSelect = function(inputSource) {
    // Handle controller button press
    var ray = inputSource.getOrigin();
    var direction = inputSource.getDirection();

    // Perform raycast
    var result = this.app.systems.rigidbody.raycastFirst(ray, ray.clone().add(direction.clone().scale(100)));
    if (result) {
        // Interact with object
        this.interactWithObject(result.entity);
    }
};
```

### Hand Tracking
```javascript
var HandTracking = pc.createScript('handTracking');

HandTracking.prototype.initialize = function() {
    if (this.app.xr.isAvailable(pc.XRTYPE_AR)) {
        this.app.xr.on('start', this.onXRStart, this);
    }
};

HandTracking.prototype.onXRStart = function() {
    var session = this.app.xr.session;

    if (session.enabledFeatures && session.enabledFeatures.includes('hand-tracking')) {
        this.setupHandTracking();
    }
};

HandTracking.prototype.update = function(dt) {
    if (!this.app.xr.active) return;

    var inputSources = this.app.xr.input.inputSources;

    for (var i = 0; i < inputSources.length; i++) {
        var inputSource = inputSources[i];

        if (inputSource.hand) {
            this.updateHandPose(inputSource.hand, inputSource.handedness);
        }
    }
};
```

## Advanced Animation

### Animation State Machine
```javascript
var AnimationStateMachine = pc.createScript('animationStateMachine');

AnimationStateMachine.prototype.initialize = function() {
    this.states = {
        'idle': { animation: 'idle', transitions: ['walk', 'jump'] },
        'walk': { animation: 'walk', transitions: ['idle', 'run', 'jump'] },
        'run': { animation: 'run', transitions: ['walk', 'idle'] },
        'jump': { animation: 'jump', transitions: ['idle', 'fall'] },
        'fall': { animation: 'fall', transitions: ['idle'] }
    };

    this.currentState = 'idle';
    this.animComponent = this.entity.anim;
};

AnimationStateMachine.prototype.changeState = function(newState) {
    var currentStateData = this.states[this.currentState];

    if (currentStateData.transitions.includes(newState)) {
        this.currentState = newState;
        var newStateData = this.states[newState];

        this.animComponent.setTrigger(newStateData.animation);

        // Fire state change event
        this.app.fire('animation:stateChanged', this.currentState, newState);
    }
};
```

### Procedural Animation
```javascript
var ProceduralAnimation = pc.createScript('proceduralAnimation');

ProceduralAnimation.prototype.initialize = function() {
    this.time = 0;
    this.amplitude = 1;
    this.frequency = 2;
    this.originalPosition = this.entity.getLocalPosition().clone();
};

ProceduralAnimation.prototype.update = function(dt) {
    this.time += dt;

    // Create sine wave motion
    var offset = Math.sin(this.time * this.frequency) * this.amplitude;
    var newPos = this.originalPosition.clone();
    newPos.y += offset;

    this.entity.setLocalPosition(newPos);
};
```

## Procedural Generation

### Terrain Generation
```javascript
var TerrainGenerator = pc.createScript('terrainGenerator');

TerrainGenerator.prototype.initialize = function() {
    this.width = 100;
    this.height = 100;
    this.scale = 0.1;

    this.generateTerrain();
};

TerrainGenerator.prototype.generateTerrain = function() {
    var vertices = [];
    var indices = [];
    var normals = [];
    var uvs = [];

    // Generate vertices with Perlin noise
    for (var z = 0; z <= this.height; z++) {
        for (var x = 0; x <= this.width; x++) {
            var y = this.noise(x * this.scale, z * this.scale) * 10;

            vertices.push(x, y, z);
            normals.push(0, 1, 0); // Simplified normals
            uvs.push(x / this.width, z / this.height);
        }
    }

    // Generate indices for triangles
    for (var z = 0; z < this.height; z++) {
        for (var x = 0; x < this.width; x++) {
            var topLeft = z * (this.width + 1) + x;
            var topRight = topLeft + 1;
            var bottomLeft = (z + 1) * (this.width + 1) + x;
            var bottomRight = bottomLeft + 1;

            // First triangle
            indices.push(topLeft, bottomLeft, topRight);
            // Second triangle
            indices.push(topRight, bottomLeft, bottomRight);
        }
    }

    this.createMesh(vertices, indices, normals, uvs);
};

TerrainGenerator.prototype.noise = function(x, y) {
    // Simple noise function (replace with proper Perlin noise)
    return (Math.sin(x) + Math.sin(y)) * 0.5;
};
```

### Mesh Generation
```javascript
var MeshGenerator = pc.createScript('meshGenerator');

MeshGenerator.prototype.createCustomMesh = function(vertices, indices, normals, uvs) {
    var device = this.app.graphicsDevice;

    // Create vertex buffer
    var vertexBuffer = new pc.VertexBuffer(device, {
        size: vertices.length / 3,
        format: [
            { semantic: pc.SEMANTIC_POSITION, components: 3, type: pc.TYPE_FLOAT32 },
            { semantic: pc.SEMANTIC_NORMAL, components: 3, type: pc.TYPE_FLOAT32 },
            { semantic: pc.SEMANTIC_TEXCOORD0, components: 2, type: pc.TYPE_FLOAT32 }
        ]
    });

    // Fill vertex buffer
    var vertexData = new Float32Array(vertices.length + normals.length + uvs.length);
    var offset = 0;

    for (var i = 0; i < vertices.length / 3; i++) {
        // Position
        vertexData[offset++] = vertices[i * 3];
        vertexData[offset++] = vertices[i * 3 + 1];
        vertexData[offset++] = vertices[i * 3 + 2];

        // Normal
        vertexData[offset++] = normals[i * 3];
        vertexData[offset++] = normals[i * 3 + 1];
        vertexData[offset++] = normals[i * 3 + 2];

        // UV
        vertexData[offset++] = uvs[i * 2];
        vertexData[offset++] = uvs[i * 2 + 1];
    }

    vertexBuffer.setData(vertexData);

    // Create index buffer
    var indexBuffer = new pc.IndexBuffer(device, pc.INDEXFORMAT_UINT16, indices.length);
    indexBuffer.setData(new Uint16Array(indices));

    // Create mesh
    var mesh = new pc.Mesh(device);
    mesh.vertexBuffer = vertexBuffer;
    mesh.indexBuffer[0] = indexBuffer;
    mesh.primitive[0].type = pc.PRIMITIVE_TRIANGLES;
    mesh.primitive[0].base = 0;
    mesh.primitive[0].count = indices.length;

    return mesh;
};
```

## Asset Pipeline

### Texture Compression
```javascript
var TextureOptimizer = pc.createScript('textureOptimizer');

TextureOptimizer.prototype.optimizeTexture = function(asset) {
    var texture = asset.resource;

    // Set appropriate filtering
    texture.minFilter = pc.FILTER_LINEAR_MIPMAP_LINEAR;
    texture.magFilter = pc.FILTER_LINEAR;

    // Enable anisotropic filtering
    texture.anisotropy = 4;

    // Compress if supported
    if (this.app.graphicsDevice.extCompressedTextureS3TC) {
        texture.format = pc.PIXELFORMAT_DXT5;
    }

    return texture;
};
```

### Model Optimization
```javascript
var ModelOptimizer = pc.createScript('modelOptimizer');

ModelOptimizer.prototype.optimizeModel = function(model) {
    // Combine meshes where possible
    this.combineMeshes(model);

    // Optimize materials
    this.optimizeMaterials(model);

    // Generate LOD levels
    this.generateLOD(model);
};

ModelOptimizer.prototype.combineMeshes = function(model) {
    var meshes = model.meshInstances;
    var materialGroups = {};

    // Group by material
    for (var i = 0; i < meshes.length; i++) {
        var mesh = meshes[i];
        var materialId = mesh.material.id;

        if (!materialGroups[materialId]) {
            materialGroups[materialId] = [];
        }
        materialGroups[materialId].push(mesh);
    }

    // Combine meshes with same material
    for (var materialId in materialGroups) {
        if (materialGroups[materialId].length > 1) {
            this.combineMeshGroup(materialGroups[materialId]);
        }
    }
};
```

This advanced techniques guide provides the foundation for creating sophisticated PlayCanvas applications with optimized performance, custom rendering, networking capabilities, and procedural content generation.