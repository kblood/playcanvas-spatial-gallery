/**
 * Art Object Manager - Handles Gaussian Splat art object creation and management
 * Manages loading, instancing, and performance optimization of splat art objects
 */
var ArtObjectManager = pc.createScript('artObjectManager');

ArtObjectManager.attributes.add('artAssets', {
    type: 'asset',
    assetType: 'gsplat',
    array: true,
    title: 'Art Splat Assets (.ply)'
});

ArtObjectManager.attributes.add('splatAssets', {
    type: 'asset',
    assetType: 'binary',
    array: true,
    title: 'Art Splat Assets (.splat)'
});

ArtObjectManager.attributes.add('maxObjects', {
    type: 'number',
    default: 5,
    title: 'Maximum Art Objects'
});

ArtObjectManager.attributes.add('lodDistances', {
    type: 'number',
    array: true,
    default: [2, 5, 10],
    title: 'LOD Distances'
});

ArtObjectManager.attributes.add('defaultScale', {
    type: 'number',
    default: 1.0,
    title: 'Default Art Scale'
});

ArtObjectManager.prototype.initialize = function() {
    // Asset management
    this.loadedAssets = new Map(); // assetId -> asset
    this.loadedSplatAssets = new Map(); // splatId -> asset
    this.artInstances = []; // Array of created art objects
    this.selectedArtAsset = null;
    this.artCounter = 0;

    // Asset type tracking
    this.assetTypes = new Map(); // assetIndex -> 'ply' or 'splat'
    this.totalAssetCount = 0;

    // Performance management
    this.currentLODLevel = 0;
    this.enableInstancing = true;
    this.maxRenderDistance = 20;

    // Art object pools for performance
    this.objectPools = new Map(); // assetId -> pool array
    this.activeObjects = new Set(); // Set of active art objects

    // .splat file loader
    this.splatLoader = null;
    this.initializeSplatLoader();

    // Load all art assets
    this.preloadArtAssets();

    var totalAssets = this.artAssets.length + this.splatAssets.length;
    console.log('Art Object Manager initialized with', totalAssets, 'art assets (' + this.artAssets.length + ' .ply, ' + this.splatAssets.length + ' .splat)');
};

ArtObjectManager.prototype.initializeSplatLoader = function() {
    // Initialize custom .splat file loader
    this.splatLoader = {
        loadSplatFile: function(asset) {
            return new Promise((resolve, reject) => {
                if (!asset || !asset.file) {
                    reject(new Error('Invalid .splat asset'));
                    return;
                }

                // Load binary .splat file
                var xhr = new XMLHttpRequest();
                xhr.open('GET', asset.file.url, true);
                xhr.responseType = 'arraybuffer';

                xhr.onload = function() {
                    if (xhr.status === 200) {
                        try {
                            var splatData = this.parseSplatBinary(xhr.response);
                            resolve(splatData);
                        } catch (error) {
                            reject(error);
                        }
                    } else {
                        reject(new Error('Failed to load .splat file: ' + xhr.status));
                    }
                }.bind(this);

                xhr.onerror = function() {
                    reject(new Error('Network error loading .splat file'));
                };

                xhr.send();
            }.bind(this));
        }.bind(this),

        parseSplatBinary: function(arrayBuffer) {
            // Parse binary .splat format
            // This is a simplified parser - adjust based on your specific .splat format
            var view = new DataView(arrayBuffer);
            var offset = 0;

            // Read header (adjust based on your .splat format specification)
            var splatCount = view.getUint32(offset, true);
            offset += 4;

            var splats = [];
            var bytesPerSplat = 32; // Typical size, adjust as needed

            for (var i = 0; i < splatCount; i++) {
                var splat = {
                    position: [
                        view.getFloat32(offset, true),
                        view.getFloat32(offset + 4, true),
                        view.getFloat32(offset + 8, true)
                    ],
                    normal: [
                        view.getFloat32(offset + 12, true),
                        view.getFloat32(offset + 16, true),
                        view.getFloat32(offset + 20, true)
                    ],
                    color: [
                        view.getUint8(offset + 24),
                        view.getUint8(offset + 25),
                        view.getUint8(offset + 26),
                        view.getUint8(offset + 27)
                    ]
                };
                splats.push(splat);
                offset += bytesPerSplat;
            }

            return {
                splatCount: splatCount,
                splats: splats,
                byteLength: arrayBuffer.byteLength
            };
        },

        convertSplatToGSplat: function(splatData) {
            // Convert .splat data to format compatible with PlayCanvas gsplat component
            // This creates a temporary asset that can be used with the gsplat component
            var convertedData = {
                positions: new Float32Array(splatData.splatCount * 3),
                normals: new Float32Array(splatData.splatCount * 3),
                colors: new Uint8Array(splatData.splatCount * 4)
            };

            for (var i = 0; i < splatData.splats.length; i++) {
                var splat = splatData.splats[i];

                // Positions
                convertedData.positions[i * 3] = splat.position[0];
                convertedData.positions[i * 3 + 1] = splat.position[1];
                convertedData.positions[i * 3 + 2] = splat.position[2];

                // Normals
                convertedData.normals[i * 3] = splat.normal[0];
                convertedData.normals[i * 3 + 1] = splat.normal[1];
                convertedData.normals[i * 3 + 2] = splat.normal[2];

                // Colors
                convertedData.colors[i * 4] = splat.color[0];
                convertedData.colors[i * 4 + 1] = splat.color[1];
                convertedData.colors[i * 4 + 2] = splat.color[2];
                convertedData.colors[i * 4 + 3] = splat.color[3];
            }

            return convertedData;
        }
    };
};

ArtObjectManager.prototype.preloadArtAssets = function() {
    var loadPromises = [];
    this.totalAssetCount = 0;

    // Load .ply assets
    for (var i = 0; i < this.artAssets.length; i++) {
        var asset = this.artAssets[i];
        if (asset) {
            var assetIndex = this.totalAssetCount++;
            this.assetTypes.set(assetIndex, 'ply');
            loadPromises.push(this.loadArtAsset(asset, assetIndex));
        }
    }

    // Load .splat assets
    for (var j = 0; j < this.splatAssets.length; j++) {
        var splatAsset = this.splatAssets[j];
        if (splatAsset) {
            var splatIndex = this.totalAssetCount++;
            this.assetTypes.set(splatIndex, 'splat');
            loadPromises.push(this.loadSplatAsset(splatAsset, splatIndex));
        }
    }

    Promise.all(loadPromises).then(() => {
        console.log('All art assets preloaded (' + this.artAssets.length + ' .ply, ' + this.splatAssets.length + ' .splat)');
        this.app.fire('artManager:assetsReady');
    }).catch(error => {
        console.error('Failed to preload art assets:', error);
    });
};

ArtObjectManager.prototype.loadArtAsset = function(asset, index) {
    return new Promise((resolve, reject) => {
        if (asset.resource) {
            this.loadedAssets.set(index, asset);
            this.initializeObjectPool(index);
            resolve(asset);
            return;
        }

        asset.ready(() => {
            this.loadedAssets.set(index, asset);
            this.initializeObjectPool(index);
            resolve(asset);
        });

        asset.on('error', (err) => {
            console.error('Failed to load art asset:', asset.name, err);
            reject(err);
        });

        if (!asset.loaded) {
            this.app.assets.load(asset);
        }
    });
};

ArtObjectManager.prototype.loadSplatAsset = function(asset, index) {
    return new Promise((resolve, reject) => {
        this.splatLoader.loadSplatFile(asset).then(splatData => {
            // Convert .splat data to format compatible with gsplat component
            var convertedData = this.splatLoader.convertSplatToGSplat(splatData);

            // Create a virtual asset wrapper for .splat files
            var virtualAsset = {
                name: asset.name,
                type: 'splat',
                resource: convertedData,
                originalSplatData: splatData,
                loaded: true
            };

            this.loadedSplatAssets.set(index, virtualAsset);
            this.initializeObjectPool(index);
            resolve(virtualAsset);
        }).catch(error => {
            console.error('Failed to load .splat asset:', asset.name, error);
            reject(error);
        });
    });
};

ArtObjectManager.prototype.initializeObjectPool = function(assetIndex) {
    // Create object pool for this asset type
    var poolSize = Math.min(3, this.maxObjects); // Max 3 instances per asset type
    var pool = [];

    for (var i = 0; i < poolSize; i++) {
        var entity = this.createPooledArtObject(assetIndex);
        entity.enabled = false;
        pool.push(entity);
    }

    this.objectPools.set(assetIndex, pool);
};

ArtObjectManager.prototype.createPooledArtObject = function(assetIndex) {
    var asset = this.getAssetByIndex(assetIndex);
    if (!asset) {
        console.error('Asset not loaded for index:', assetIndex);
        return null;
    }

    var entity = new pc.Entity('ArtObject_Pool_' + assetIndex);

    // Add appropriate component based on asset type
    var assetType = this.assetTypes.get(assetIndex);
    if (assetType === 'splat') {
        this.createSplatComponent(entity, asset);
    } else {
        // Default to gsplat component for .ply files
        entity.addComponent('gsplat', {
            asset: asset
        });
    }

    // Add art object script
    entity.addComponent('script');
    entity.script.create('artObject', {
        attributes: {
            assetIndex: assetIndex,
            originalScale: this.defaultScale,
            isPooled: true
        }
    });

    // Add to scene (but disabled)
    this.app.root.addChild(entity);

    return entity;
};

ArtObjectManager.prototype.getAssetByIndex = function(assetIndex) {
    // Get asset from either .ply or .splat collections
    var asset = this.loadedAssets.get(assetIndex);
    if (asset) return asset;

    asset = this.loadedSplatAssets.get(assetIndex);
    if (asset) return asset;

    return null;
};

ArtObjectManager.prototype.createSplatComponent = function(entity, splatAsset) {
    // Create a custom splat renderer for .splat files
    // This method creates a mesh from the .splat data and renders it

    var splatData = splatAsset.resource;
    if (!splatData) {
        console.error('No splat data available for .splat asset');
        return;
    }

    // Create mesh from splat data
    var mesh = this.createMeshFromSplatData(splatData);

    // Add model component with the generated mesh
    entity.addComponent('model', {
        type: 'asset'
    });

    // Create material for splat rendering
    var material = this.createSplatMaterial();

    // Apply mesh and material
    entity.model.meshInstances = [new pc.MeshInstance(mesh, material)];

    // Store reference to original splat data
    entity.splatData = splatAsset.originalSplatData;
    entity.splatAsset = splatAsset;

    console.log('Created .splat component with', splatAsset.originalSplatData.splatCount, 'splats');
};

ArtObjectManager.prototype.createMeshFromSplatData = function(splatData) {
    var device = this.app.graphicsDevice;

    // Create vertex buffer from splat positions
    var vertexBuffer = new pc.VertexBuffer(device, {
        size: splatData.positions.length / 3,
        format: [
            { semantic: pc.SEMANTIC_POSITION, components: 3, type: pc.TYPE_FLOAT32 },
            { semantic: pc.SEMANTIC_NORMAL, components: 3, type: pc.TYPE_FLOAT32 },
            { semantic: pc.SEMANTIC_COLOR, components: 4, type: pc.TYPE_UINT8, normalize: true }
        ]
    });

    // Interleave position, normal, and color data
    var vertexData = new Float32Array(splatData.positions.length / 3 * 10); // 3 pos + 3 normal + 4 color
    var offset = 0;

    for (var i = 0; i < splatData.positions.length / 3; i++) {
        // Position
        vertexData[offset++] = splatData.positions[i * 3];
        vertexData[offset++] = splatData.positions[i * 3 + 1];
        vertexData[offset++] = splatData.positions[i * 3 + 2];

        // Normal
        vertexData[offset++] = splatData.normals[i * 3];
        vertexData[offset++] = splatData.normals[i * 3 + 1];
        vertexData[offset++] = splatData.normals[i * 3 + 2];

        // Color (convert uint8 to float)
        vertexData[offset++] = splatData.colors[i * 4] / 255.0;
        vertexData[offset++] = splatData.colors[i * 4 + 1] / 255.0;
        vertexData[offset++] = splatData.colors[i * 4 + 2] / 255.0;
        vertexData[offset++] = splatData.colors[i * 4 + 3] / 255.0;
    }

    vertexBuffer.setData(vertexData);

    // Create mesh
    var mesh = new pc.Mesh(device);
    mesh.vertexBuffer = vertexBuffer;
    mesh.primitive[0].type = pc.PRIMITIVE_POINTS;
    mesh.primitive[0].base = 0;
    mesh.primitive[0].count = splatData.positions.length / 3;

    return mesh;
};

ArtObjectManager.prototype.createSplatMaterial = function() {
    // Create a custom material for rendering .splat points
    var device = this.app.graphicsDevice;

    var vertexShader = `
        attribute vec3 vertex_position;
        attribute vec3 vertex_normal;
        attribute vec4 vertex_color;

        uniform mat4 matrix_viewProjection;
        uniform mat4 matrix_model;
        uniform mat3 matrix_normal;
        uniform float point_size;

        varying vec4 vColor;
        varying vec3 vNormal;

        void main(void) {
            vec4 worldPos = matrix_model * vec4(vertex_position, 1.0);
            gl_Position = matrix_viewProjection * worldPos;
            gl_PointSize = point_size;

            vColor = vertex_color;
            vNormal = normalize(matrix_normal * vertex_normal);
        }
    `;

    var fragmentShader = `
        precision mediump float;

        varying vec4 vColor;
        varying vec3 vNormal;

        void main(void) {
            // Create circular points
            vec2 coord = gl_PointCoord - vec2(0.5);
            if (length(coord) > 0.5) {
                discard;
            }

            // Simple lighting
            vec3 lightDir = normalize(vec3(1.0, 1.0, 1.0));
            float ndotl = max(dot(vNormal, lightDir), 0.3);

            gl_FragColor = vec4(vColor.rgb * ndotl, vColor.a);
        }
    `;

    var shader = new pc.Shader(device, {
        vertex: vertexShader,
        fragment: fragmentShader
    });

    var material = new pc.Material();
    material.shader = shader;
    material.setParameter('point_size', 2.0);

    return material;
};

ArtObjectManager.prototype.createArtObject = function(position, rotation, scale) {
    if (!this.selectedArtAsset) {
        console.warn('No art asset selected');
        return null;
    }

    if (this.artInstances.length >= this.maxObjects) {
        console.warn('Maximum art objects reached');
        return null;
    }

    var assetIndex = this.selectedArtAsset.index;
    var artObject = this.getObjectFromPool(assetIndex);

    if (!artObject) {
        // Create new object if pool is empty
        artObject = this.createNewArtObject(assetIndex);
    }

    if (artObject) {
        // Configure art object
        this.configureArtObject(artObject, position, rotation, scale);

        // Add to active objects
        this.artInstances.push(artObject);
        this.activeObjects.add(artObject);

        // Update object properties
        artObject.artIndex = assetIndex;
        artObject.artId = 'art_' + (++this.artCounter);
        artObject.name = 'ArtObject_' + artObject.artId;

        console.log('Created art object:', artObject.name);
    }

    return artObject;
};

ArtObjectManager.prototype.createArtObjectByIndex = function(assetIndex, position, rotation, scale) {
    if (assetIndex < 0 || assetIndex >= this.artAssets.length) {
        console.error('Invalid asset index:', assetIndex);
        return null;
    }

    if (this.artInstances.length >= this.maxObjects) {
        console.warn('Maximum art objects reached');
        return null;
    }

    var artObject = this.getObjectFromPool(assetIndex);

    if (!artObject) {
        artObject = this.createNewArtObject(assetIndex);
    }

    if (artObject) {
        this.configureArtObject(artObject, position, rotation, scale);

        this.artInstances.push(artObject);
        this.activeObjects.add(artObject);

        artObject.artIndex = assetIndex;
        artObject.artId = 'art_' + (++this.artCounter);
        artObject.name = 'ArtObject_' + artObject.artId;
    }

    return artObject;
};

ArtObjectManager.prototype.getObjectFromPool = function(assetIndex) {
    var pool = this.objectPools.get(assetIndex);
    if (!pool || pool.length === 0) {
        return null;
    }

    var entity = pool.pop();
    entity.enabled = true;

    return entity;
};

ArtObjectManager.prototype.createNewArtObject = function(assetIndex) {
    var asset = this.loadedAssets.get(assetIndex);
    if (!asset) {
        console.error('Asset not loaded for index:', assetIndex);
        return null;
    }

    var entity = new pc.Entity('ArtObject_' + assetIndex);

    try {
        // Add Gaussian splat component
        entity.addComponent('gsplat', {
            asset: asset
        });

        // Optimize splat settings for AR
        this.optimizeSplatForAR(entity.gsplat);

        // Add art object script
        entity.addComponent('script');
        entity.script.create('artObject', {
            attributes: {
                assetIndex: assetIndex,
                originalScale: this.defaultScale,
                isPooled: false
            }
        });

        // Add collision for interaction
        entity.addComponent('collision', {
            type: 'box',
            halfExtents: [0.5, 0.5, 0.5]
        });

        // Add to scene
        this.app.root.addChild(entity);

        console.log('Created new art object for asset index:', assetIndex);

    } catch (error) {
        console.error('Failed to create art object:', error);
        if (entity.parent) {
            entity.destroy();
        }
        return null;
    }

    return entity;
};

ArtObjectManager.prototype.optimizeSplatForAR = function(splatComponent) {
    // Optimize Gaussian splat settings for AR performance
    if (splatComponent) {
        // Adjust point size for mobile devices
        var isMobile = /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        splatComponent.pointSize = isMobile ? 0.8 : 1.0;

        // Enable efficient sorting
        splatComponent.sortMode = pc.GSPLAT_SORT_DEPTH;

        // Set LOD bias based on device
        splatComponent.lodBias = this.calculateLODBias();
    }
};

ArtObjectManager.prototype.calculateLODBias = function() {
    // Calculate LOD bias based on device performance
    var canvas = this.app.graphicsDevice.canvas;
    var pixelRatio = window.devicePixelRatio || 1;
    var resolution = canvas.width * canvas.height * pixelRatio;

    if (resolution > 2073600) { // > 1920x1080
        return 0.0; // High quality
    } else if (resolution > 921600) { // > 1280x720
        return 0.3; // Medium quality
    } else {
        return 0.6; // Lower quality for performance
    }
};

ArtObjectManager.prototype.configureArtObject = function(artObject, position, rotation, scale) {
    // Set position
    if (position) {
        artObject.setPosition(position);
    }

    // Set rotation
    if (rotation) {
        if (rotation instanceof pc.Quat) {
            artObject.setRotation(rotation);
        } else {
            artObject.setEulerAngles(rotation);
        }
    }

    // Set scale
    var finalScale = scale || this.defaultScale;
    artObject.setLocalScale(finalScale, finalScale, finalScale);

    // Update collision bounds
    if (artObject.collision) {
        var bounds = this.calculateArtObjectBounds(artObject);
        artObject.collision.halfExtents = bounds;
    }

    // Initialize interaction state
    if (artObject.script && artObject.script.artObject) {
        artObject.script.artObject.initialize();
    }
};

ArtObjectManager.prototype.calculateArtObjectBounds = function(artObject) {
    // Calculate bounds for art object collision
    var scale = artObject.getLocalScale().x;
    var baseSize = 0.5; // Base collision size

    return [baseSize * scale, baseSize * scale, baseSize * scale];
};

ArtObjectManager.prototype.removeArtObject = function(artObject) {
    if (!artObject) return;

    // Remove from active objects
    var index = this.artInstances.indexOf(artObject);
    if (index > -1) {
        this.artInstances.splice(index, 1);
    }

    this.activeObjects.delete(artObject);

    // Return to pool or destroy
    if (artObject.script && artObject.script.artObject && artObject.script.artObject.isPooled) {
        this.returnObjectToPool(artObject);
    } else {
        artObject.destroy();
    }

    console.log('Removed art object:', artObject.name);
};

ArtObjectManager.prototype.returnObjectToPool = function(artObject) {
    // Reset object state
    artObject.enabled = false;
    artObject.setPosition(0, 0, 0);
    artObject.setRotation(0, 0, 0, 1);
    artObject.setLocalScale(1, 1, 1);

    // Return to appropriate pool
    var assetIndex = artObject.artIndex;
    var pool = this.objectPools.get(assetIndex);

    if (pool && pool.length < 3) { // Don't exceed pool size
        pool.push(artObject);
    } else {
        // Destroy if pool is full
        artObject.destroy();
    }
};

ArtObjectManager.prototype.setSelectedArt = function(assetIndex) {
    if (assetIndex >= 0 && assetIndex < this.artAssets.length) {
        this.selectedArtAsset = {
            index: assetIndex,
            asset: this.loadedAssets.get(assetIndex)
        };

        console.log('Selected art asset:', assetIndex);
        return true;
    }

    console.warn('Invalid art asset index:', assetIndex);
    return false;
};

ArtObjectManager.prototype.hasSelectedArt = function() {
    return this.selectedArtAsset !== null;
};

ArtObjectManager.prototype.getSelectedArt = function() {
    return this.selectedArtAsset;
};

ArtObjectManager.prototype.setLODLevel = function(lodLevel) {
    this.currentLODLevel = pc.math.clamp(lodLevel, 0, this.lodDistances.length);

    // Apply LOD to all active objects
    for (var i = 0; i < this.artInstances.length; i++) {
        var artObject = this.artInstances[i];
        this.applyLODToObject(artObject);
    }
};

ArtObjectManager.prototype.applyLODToObject = function(artObject) {
    if (!artObject.gsplat) return;

    var camera = this.app.root.findByName('Camera');
    if (!camera) return;

    var distance = artObject.getPosition().distance(camera.getPosition());
    var lodLevel = this.calculateObjectLOD(distance);

    // Apply LOD settings
    switch (lodLevel) {
        case 0: // High quality
            artObject.gsplat.pointSize = 1.0;
            artObject.gsplat.enabled = true;
            break;
        case 1: // Medium quality
            artObject.gsplat.pointSize = 0.8;
            artObject.gsplat.enabled = true;
            break;
        case 2: // Low quality
            artObject.gsplat.pointSize = 0.6;
            artObject.gsplat.enabled = true;
            break;
        default: // Very far
            artObject.gsplat.enabled = false;
            break;
    }
};

ArtObjectManager.prototype.calculateObjectLOD = function(distance) {
    for (var i = 0; i < this.lodDistances.length; i++) {
        if (distance < this.lodDistances[i]) {
            return i;
        }
    }
    return this.lodDistances.length;
};

ArtObjectManager.prototype.update = function(dt) {
    // Update LOD for all active objects
    for (var i = 0; i < this.artInstances.length; i++) {
        var artObject = this.artInstances[i];
        this.applyLODToObject(artObject);
    }

    // Performance monitoring
    this.updatePerformanceMetrics();
};

ArtObjectManager.prototype.updatePerformanceMetrics = function() {
    // Monitor render performance and adjust settings if needed
    var renderCalls = this.app.graphicsDevice.drawCalls;
    var targetDrawCalls = 100; // Target for mobile devices

    if (renderCalls > targetDrawCalls && this.currentLODLevel < 2) {
        // Increase LOD level to reduce performance cost
        this.setLODLevel(this.currentLODLevel + 1);
    } else if (renderCalls < targetDrawCalls * 0.7 && this.currentLODLevel > 0) {
        // Decrease LOD level for better quality
        this.setLODLevel(this.currentLODLevel - 1);
    }
};

// Public API
ArtObjectManager.prototype.getAllArtObjects = function() {
    return this.artInstances.slice(); // Return copy
};

ArtObjectManager.prototype.getArtObjectById = function(artId) {
    for (var i = 0; i < this.artInstances.length; i++) {
        if (this.artInstances[i].artId === artId) {
            return this.artInstances[i];
        }
    }
    return null;
};

ArtObjectManager.prototype.getArtObjectsInRadius = function(position, radius) {
    var objectsInRadius = [];

    for (var i = 0; i < this.artInstances.length; i++) {
        var artObject = this.artInstances[i];
        var distance = artObject.getPosition().distance(position);

        if (distance <= radius) {
            objectsInRadius.push(artObject);
        }
    }

    return objectsInRadius;
};

ArtObjectManager.prototype.clearAllArtObjects = function() {
    // Remove all art objects
    for (var i = this.artInstances.length - 1; i >= 0; i--) {
        this.removeArtObject(this.artInstances[i]);
    }

    console.log('All art objects cleared');
};

ArtObjectManager.prototype.getAssetInfo = function(assetIndex) {
    var asset = this.getAssetByIndex(assetIndex);
    if (!asset) return null;

    var assetType = this.assetTypes.get(assetIndex);

    return {
        index: assetIndex,
        name: asset.name,
        loaded: asset.loaded,
        size: asset.file ? asset.file.size : (asset.originalSplatData ? asset.originalSplatData.byteLength : 0),
        type: assetType || asset.type,
        format: assetType === 'splat' ? '.splat' : '.ply',
        splatCount: asset.originalSplatData ? asset.originalSplatData.splatCount : 'unknown'
    };
};

ArtObjectManager.prototype.getAllAssetInfo = function() {
    var assetInfo = [];

    // Get info for all loaded assets (both .ply and .splat)
    for (var i = 0; i < this.totalAssetCount; i++) {
        var info = this.getAssetInfo(i);
        if (info) {
            assetInfo.push(info);
        }
    }

    return assetInfo;
};

ArtObjectManager.prototype.preloadAsset = function(assetIndex) {
    if (this.loadedAssets.has(assetIndex)) {
        return Promise.resolve(this.loadedAssets.get(assetIndex));
    }

    var asset = this.artAssets[assetIndex];
    if (!asset) {
        return Promise.reject(new Error('Invalid asset index'));
    }

    return this.loadArtAsset(asset, assetIndex);
};

ArtObjectManager.prototype.getMemoryUsage = function() {
    // Estimate memory usage of loaded assets
    var totalSize = 0;

    this.loadedAssets.forEach((asset) => {
        if (asset.file && asset.file.size) {
            totalSize += asset.file.size;
        } else {
            // Estimate for unknown sizes
            totalSize += 10 * 1024 * 1024; // 10MB estimate
        }
    });

    return {
        totalSize: totalSize,
        loadedAssets: this.loadedAssets.size,
        activeObjects: this.artInstances.length,
        pooledObjects: this.getTotalPooledObjects()
    };
};

ArtObjectManager.prototype.getTotalPooledObjects = function() {
    var total = 0;
    this.objectPools.forEach((pool) => {
        total += pool.length;
    });
    return total;
};

ArtObjectManager.prototype.cleanup = function() {
    // Cleanup all objects and pools
    this.clearAllArtObjects();

    this.objectPools.forEach((pool) => {
        pool.forEach((entity) => {
            entity.destroy();
        });
    });

    this.objectPools.clear();
    this.loadedAssets.clear();
    this.activeObjects.clear();

    console.log('Art Object Manager cleanup completed');
};