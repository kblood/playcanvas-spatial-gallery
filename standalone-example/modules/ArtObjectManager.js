/**
 * Art Object Manager - Standalone Version
 * Manages Gaussian Splat art objects in the gallery
 */

export class ArtObjectManager {
    constructor(app) {
        this.app = app;
        this.artObjects = new Map();
        this.artAssets = new Map();
        this.debugMode = true;

        this.initialize();
    }

    initialize() {
        if (this.debugMode) {
            console.log('🎨 ArtObjectManager: Initializing...');
        }

        // Set up asset loading
        this.setupAssetLoader();

        // Initialize object pool for performance
        this.initializeObjectPool();
    }

    setupAssetLoader() {
        // In a full implementation, this would handle loading .splat and .ply files
        this.assetLoader = this.app.assets;

        if (this.debugMode) {
            console.log('📦 Asset loader configured');
        }
    }

    initializeObjectPool() {
        // Object pooling for better performance
        this.objectPool = [];
        this.maxPoolSize = 20;

        if (this.debugMode) {
            console.log(`🔄 Object pool initialized (max size: ${this.maxPoolSize})`);
        }
    }

    async loadArtAsset(assetId, assetUrl, type = 'splat') {
        if (this.artAssets.has(assetId)) {
            return this.artAssets.get(assetId);
        }

        try {
            if (this.debugMode) {
                console.log(`📥 Loading art asset: ${assetId} (${type})`);
            }

            let asset;

            switch (type.toLowerCase()) {
                case 'splat':
                    asset = await this.loadSplatAsset(assetUrl);
                    break;
                case 'ply':
                    asset = await this.loadPlyAsset(assetUrl);
                    break;
                case 'glb':
                case 'gltf':
                    asset = await this.loadGLTFAsset(assetUrl);
                    break;
                default:
                    throw new Error(`Unsupported asset type: ${type}`);
            }

            const assetData = {
                id: assetId,
                url: assetUrl,
                type: type,
                asset: asset,
                loadedAt: Date.now()
            };

            this.artAssets.set(assetId, assetData);

            if (this.debugMode) {
                console.log(`✅ Art asset loaded: ${assetId}`);
            }

            return assetData;

        } catch (error) {
            console.error(`❌ Failed to load art asset ${assetId}:`, error);
            return null;
        }
    }

    async loadSplatAsset(url) {
        // Placeholder for Gaussian Splat loading
        // In a real implementation, this would load .splat files

        if (this.debugMode) {
            console.log('📥 Loading Gaussian Splat asset (placeholder)');
        }

        // For demo purposes, return a simple geometric representation
        return this.createPlaceholderAsset('splat');
    }

    async loadPlyAsset(url) {
        // Placeholder for PLY file loading
        // PlayCanvas has built-in support for PLY files with gsplat component

        if (this.debugMode) {
            console.log('📥 Loading PLY asset (placeholder)');
        }

        return this.createPlaceholderAsset('ply');
    }

    async loadGLTFAsset(url) {
        // Load GLTF/GLB using PlayCanvas asset loader
        return new Promise((resolve, reject) => {
            const asset = new pc.Asset('gltf-asset', 'model', { url });

            this.app.assets.add(asset);
            this.app.assets.load(asset, (err, loadedAsset) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(loadedAsset);
                }
            });
        });
    }

    createPlaceholderAsset(type) {
        // Create a placeholder geometric object for demo purposes
        const shapes = ['box', 'sphere', 'cylinder', 'cone'];
        const colors = [
            new pc.Color(1, 0.4, 0.4),
            new pc.Color(0.4, 1, 0.4),
            new pc.Color(0.4, 0.4, 1),
            new pc.Color(1, 1, 0.4),
            new pc.Color(1, 0.4, 1),
            new pc.Color(0.4, 1, 1)
        ];

        return {
            type: 'placeholder',
            originalType: type,
            shape: shapes[Math.floor(Math.random() * shapes.length)],
            color: colors[Math.floor(Math.random() * colors.length)],
            scale: 0.3 + Math.random() * 0.4
        };
    }

    createArtObject(assetId, position, options = {}) {
        const assetData = this.artAssets.get(assetId);
        if (!assetData) {
            console.error(`❌ Art asset not found: ${assetId}`);
            return null;
        }

        // Get object from pool or create new one
        const entity = this.getObjectFromPool() || new pc.Entity(`ArtObject_${Date.now()}`);

        // Configure the entity based on asset type
        this.configureArtEntity(entity, assetData, options);

        // Set position
        entity.setPosition(position);

        // Set rotation if specified
        if (options.rotation) {
            entity.setEulerAngles(options.rotation);
        }

        // Set scale if specified
        if (options.scale) {
            entity.setLocalScale(options.scale, options.scale, options.scale);
        }

        // Add to scene
        this.app.root.addChild(entity);

        // Track the art object
        const artObject = {
            id: entity.name,
            entity: entity,
            assetId: assetId,
            position: position.clone(),
            createdAt: Date.now(),
            options: { ...options }
        };

        this.artObjects.set(entity.name, artObject);

        if (this.debugMode) {
            console.log(`🎨 Created art object: ${entity.name} using asset: ${assetId}`);
        }

        return artObject;
    }

    configureArtEntity(entity, assetData, options) {
        const asset = assetData.asset;

        if (asset.type === 'placeholder') {
            // Configure placeholder geometry
            entity.addComponent('model', {
                type: asset.shape
            });

            // Create material
            const material = new pc.StandardMaterial();
            material.diffuse = asset.color;
            material.metalness = 0.7;
            material.gloss = 0.8;
            material.update();

            entity.addComponent('render', {
                material: material
            });

            entity.setLocalScale(asset.scale, asset.scale, asset.scale);

        } else if (assetData.type === 'splat' || assetData.type === 'ply') {
            // Configure Gaussian Splat component
            // In a real implementation, this would use the gsplat component
            entity.addComponent('gsplat', {
                asset: asset
            });

        } else if (assetData.type === 'glb' || assetData.type === 'gltf') {
            // Configure GLTF model
            entity.addComponent('model', {
                asset: asset
            });
        }

        // Add interaction capabilities
        if (options.interactive !== false) {
            this.makeInteractive(entity);
        }

        // Add animation if specified
        if (options.animate) {
            this.addAnimation(entity, options.animate);
        }
    }

    makeInteractive(entity) {
        // Add interaction component (simplified)
        entity.interactive = true;

        // Add hover effect
        entity.on('mouseenter', () => {
            if (entity.model) {
                entity.setLocalScale(1.1, 1.1, 1.1);
            }
        });

        entity.on('mouseleave', () => {
            if (entity.model) {
                entity.setLocalScale(1, 1, 1);
            }
        });

        if (this.debugMode) {
            console.log(`🖱️ Made art object interactive: ${entity.name}`);
        }
    }

    addAnimation(entity, animationType) {
        switch (animationType) {
            case 'rotate':
                entity.rotationSpeed = 30; // degrees per second
                break;
            case 'float':
                entity.floatOffset = Math.random() * Math.PI * 2;
                entity.floatSpeed = 0.5 + Math.random() * 0.5;
                entity.originalY = entity.getPosition().y;
                break;
            case 'pulse':
                entity.pulseOffset = Math.random() * Math.PI * 2;
                entity.pulseSpeed = 1 + Math.random();
                entity.originalScale = entity.getLocalScale().clone();
                break;
        }

        if (this.debugMode) {
            console.log(`✨ Added animation to art object: ${entity.name} (${animationType})`);
        }
    }

    updateAnimations(deltaTime) {
        this.artObjects.forEach(artObject => {
            const entity = artObject.entity;

            // Rotation animation
            if (entity.rotationSpeed) {
                entity.rotateLocal(0, entity.rotationSpeed * deltaTime, 0);
            }

            // Float animation
            if (entity.floatSpeed) {
                const time = Date.now() * 0.001;
                const offset = Math.sin(time * entity.floatSpeed + entity.floatOffset) * 0.1;
                const pos = entity.getPosition();
                entity.setPosition(pos.x, entity.originalY + offset, pos.z);
            }

            // Pulse animation
            if (entity.pulseSpeed) {
                const time = Date.now() * 0.001;
                const scale = 1 + Math.sin(time * entity.pulseSpeed + entity.pulseOffset) * 0.1;
                entity.setLocalScale(
                    entity.originalScale.x * scale,
                    entity.originalScale.y * scale,
                    entity.originalScale.z * scale
                );
            }
        });
    }

    removeArtObject(objectId) {
        const artObject = this.artObjects.get(objectId);
        if (!artObject) {
            return false;
        }

        // Return to pool if possible
        this.returnObjectToPool(artObject.entity);

        // Remove from tracking
        this.artObjects.delete(objectId);

        if (this.debugMode) {
            console.log(`🗑️ Removed art object: ${objectId}`);
        }

        return true;
    }

    getObjectFromPool() {
        if (this.objectPool.length > 0) {
            return this.objectPool.pop();
        }
        return null;
    }

    returnObjectToPool(entity) {
        if (this.objectPool.length < this.maxPoolSize) {
            // Reset entity state
            entity.removeComponent('model');
            entity.removeComponent('render');
            entity.removeComponent('gsplat');

            // Remove from scene
            if (entity.parent) {
                entity.parent.removeChild(entity);
            }

            // Clear custom properties
            delete entity.rotationSpeed;
            delete entity.floatSpeed;
            delete entity.floatOffset;
            delete entity.pulseSpeed;
            delete entity.pulseOffset;
            delete entity.originalY;
            delete entity.originalScale;

            this.objectPool.push(entity);
        } else {
            // Destroy if pool is full
            entity.destroy();
        }
    }

    clearAllArtObjects() {
        const count = this.artObjects.size;

        this.artObjects.forEach(artObject => {
            this.returnObjectToPool(artObject.entity);
        });

        this.artObjects.clear();

        if (this.debugMode) {
            console.log(`🗑️ Cleared ${count} art objects`);
        }

        return count;
    }

    getArtObject(objectId) {
        return this.artObjects.get(objectId) || null;
    }

    getAllArtObjects() {
        return Array.from(this.artObjects.values());
    }

    getDebugInfo() {
        return {
            totalArtObjects: this.artObjects.size,
            loadedAssets: this.artAssets.size,
            poolSize: this.objectPool.length,
            maxPoolSize: this.maxPoolSize,
            assetTypes: Array.from(this.artAssets.values()).map(asset => asset.type)
        };
    }

    destroy() {
        // Clear all art objects
        this.clearAllArtObjects();

        // Clear assets
        this.artAssets.clear();

        // Clear object pool
        this.objectPool.forEach(entity => entity.destroy());
        this.objectPool = [];

        if (this.debugMode) {
            console.log('🔥 ArtObjectManager destroyed');
        }
    }
}