import * as pc from 'playcanvas';

// Import our converted gallery modules
import { SpatialGalleryManager } from './modules/SpatialGalleryManager.js';
import { QRCodeTracker } from './modules/QRCodeTracker.js';
import { ArtObjectManager } from './modules/ArtObjectManager.js';

class SpatialGalleryApp {
    constructor() {
        this.app = null;
        this.camera = null;
        this.galleryManager = null;
        this.isXRActive = false;

        this.init();
    }

    async init() {
        try {
            // Update status
            this.updateStatus('Creating PlayCanvas application...');

            // Create PlayCanvas application
            const canvas = document.getElementById('application');
            this.app = new pc.Application(canvas, {
                mouse: new pc.Mouse(canvas),
                touch: new pc.TouchDevice(canvas),
                keyboard: new pc.Keyboard(window),
                gamepads: new pc.GamePads()
            });

            // Configure canvas
            this.app.setCanvasFillMode(pc.FILLMODE_FILL_WINDOW);
            this.app.setCanvasResolution(pc.RESOLUTION_AUTO);

            // Handle window resize
            window.addEventListener('resize', () => this.app.resizeCanvas());

            // Update UI with engine info
            document.getElementById('engine-version').textContent = pc.version;
            document.getElementById('device-info').textContent = this.getDeviceInfo();

            // Start the application
            this.app.start();

            // Set up the scene
            await this.setupScene();

            // Initialize XR capabilities
            this.initializeXR();

            // Set up UI event handlers
            this.setupUIHandlers();

            this.updateStatus('✅ Spatial Gallery ready!');

        } catch (error) {
            console.error('Failed to initialize Spatial Gallery:', error);
            this.updateStatus('❌ Failed to initialize: ' + error.message);
        }
    }

    async setupScene() {
        this.updateStatus('Setting up 3D scene...');

        // Create main camera
        this.camera = new pc.Entity('MainCamera');
        this.camera.addComponent('camera', {
            clearColor: new pc.Color(0.05, 0.1, 0.2),
            farClip: 100,
            nearClip: 0.1
        });
        this.camera.setPosition(0, 1.6, 3);
        this.app.root.addChild(this.camera);

        // Create lighting
        this.createLighting();

        // Create demo objects
        this.createDemoObjects();

        // Initialize gallery system (simplified for standalone)
        this.galleryManager = new SpatialGalleryManager(this.app, this.camera);

        this.updateStatus('Scene setup complete');
    }

    createLighting() {
        // Directional light (sun)
        const light = new pc.Entity('DirectionalLight');
        light.addComponent('light', {
            type: pc.LIGHTTYPE_DIRECTIONAL,
            color: new pc.Color(1, 1, 1),
            castShadows: true,
            intensity: 1.5
        });
        light.setEulerAngles(45, 30, 0);
        this.app.root.addChild(light);

        // Ambient light
        this.app.scene.ambientLight = new pc.Color(0.3, 0.3, 0.4);
    }

    createDemoObjects() {
        // Create a simple ground plane
        const ground = new pc.Entity('Ground');
        ground.addComponent('model', {
            type: 'plane'
        });
        ground.addComponent('material', {
            material: this.createMaterial({
                diffuse: new pc.Color(0.2, 0.3, 0.2),
                specular: new pc.Color(0.1, 0.1, 0.1)
            })
        });
        ground.setLocalScale(10, 1, 10);
        ground.setPosition(0, 0, 0);
        this.app.root.addChild(ground);

        // Create placeholder art objects
        this.createPlaceholderArt();
    }

    createPlaceholderArt() {
        // Since we don't have actual splat files, create placeholder geometric art
        const colors = [
            new pc.Color(1, 0.3, 0.3),
            new pc.Color(0.3, 1, 0.3),
            new pc.Color(0.3, 0.3, 1),
            new pc.Color(1, 1, 0.3),
            new pc.Color(1, 0.3, 1)
        ];

        for (let i = 0; i < 3; i++) {
            const artPiece = new pc.Entity(`ArtPiece_${i}`);

            // Random shape
            const shapes = ['box', 'sphere', 'cylinder'];
            const shape = shapes[Math.floor(Math.random() * shapes.length)];

            artPiece.addComponent('model', { type: shape });
            artPiece.addComponent('material', {
                material: this.createMaterial({
                    diffuse: colors[i % colors.length],
                    metalness: 0.8,
                    gloss: 0.9
                })
            });

            // Position in a circle
            const angle = (i / 3) * Math.PI * 2;
            const radius = 2;
            artPiece.setPosition(
                Math.cos(angle) * radius,
                1 + Math.random() * 0.5,
                Math.sin(angle) * radius
            );

            artPiece.setLocalScale(0.5, 0.5, 0.5);

            // Add gentle rotation animation
            artPiece.rotationSpeed = (Math.random() - 0.5) * 30; // degrees per second

            this.app.root.addChild(artPiece);
        }

        // Animate art pieces
        this.app.on('update', (dt) => {
            this.app.root.children.forEach(child => {
                if (child.name.startsWith('ArtPiece_') && child.rotationSpeed) {
                    child.rotateLocal(0, child.rotationSpeed * dt, 0);
                }
            });
        });
    }

    createMaterial(properties) {
        const material = new pc.StandardMaterial();
        Object.assign(material, properties);
        material.update();
        return material;
    }

    initializeXR() {
        this.updateStatus('Checking WebXR support...');

        if (this.app.xr && this.app.xr.supported) {
            document.getElementById('webxr-status').textContent = '✅ Supported';

            // Check AR support
            if (this.app.xr.isAvailable(pc.XRTYPE_AR)) {
                document.getElementById('ar-btn').disabled = false;
                console.log('AR is available');
            }

            // Check VR support
            if (this.app.xr.isAvailable(pc.XRTYPE_VR)) {
                document.getElementById('vr-btn').disabled = false;
                console.log('VR is available');
            }

            // Set up XR event handlers
            this.app.xr.on('start', () => {
                this.isXRActive = true;
                this.updateStatus('🥽 XR session active');
                console.log('XR session started');
            });

            this.app.xr.on('end', () => {
                this.isXRActive = false;
                this.updateStatus('✅ Spatial Gallery ready!');
                console.log('XR session ended');
            });

        } else {
            document.getElementById('webxr-status').textContent = '❌ Not available';
            console.log('WebXR not supported');
        }
    }

    setupUIHandlers() {
        // AR button
        document.getElementById('ar-btn').addEventListener('click', () => {
            this.startAR();
        });

        // VR button
        document.getElementById('vr-btn').addEventListener('click', () => {
            this.startVR();
        });

        // Place art button
        document.getElementById('place-art-btn').addEventListener('click', () => {
            this.placeRandomArt();
        });

        // Clear button
        document.getElementById('clear-btn').addEventListener('click', () => {
            this.clearAllArt();
        });

        // Keyboard shortcuts
        window.addEventListener('keydown', (e) => {
            switch(e.key.toLowerCase()) {
                case 'a':
                    if (!this.isXRActive) this.startAR();
                    break;
                case 'v':
                    if (!this.isXRActive) this.startVR();
                    break;
                case 'p':
                    this.placeRandomArt();
                    break;
                case 'c':
                    this.clearAllArt();
                    break;
            }
        });
    }

    async startAR() {
        if (!this.app.xr.isAvailable(pc.XRTYPE_AR)) {
            alert('AR not available on this device');
            return;
        }

        try {
            this.updateStatus('Starting AR session...');
            await this.app.xr.start(this.camera, pc.XRTYPE_AR, pc.XRSPACE_LOCALFLOOR);
        } catch (error) {
            console.error('Failed to start AR:', error);
            this.updateStatus('❌ Failed to start AR: ' + error.message);
        }
    }

    async startVR() {
        if (!this.app.xr.isAvailable(pc.XRTYPE_VR)) {
            alert('VR not available on this device');
            return;
        }

        try {
            this.updateStatus('Starting VR session...');
            await this.app.xr.start(this.camera, pc.XRTYPE_VR, pc.XRSPACE_LOCALFLOOR);
        } catch (error) {
            console.error('Failed to start VR:', error);
            this.updateStatus('❌ Failed to start VR: ' + error.message);
        }
    }

    placeRandomArt() {
        // Create a new art piece at a random location
        const artPiece = new pc.Entity(`PlacedArt_${Date.now()}`);

        const shapes = ['box', 'sphere', 'cylinder'];
        const colors = [
            new pc.Color(1, 0.5, 0.2),
            new pc.Color(0.2, 1, 0.5),
            new pc.Color(0.5, 0.2, 1),
            new pc.Color(1, 1, 0.2)
        ];

        artPiece.addComponent('model', {
            type: shapes[Math.floor(Math.random() * shapes.length)]
        });

        artPiece.addComponent('material', {
            material: this.createMaterial({
                diffuse: colors[Math.floor(Math.random() * colors.length)],
                metalness: 0.7,
                gloss: 0.8
            })
        });

        // Place in front of camera or at random location
        if (this.isXRActive) {
            // Place 2 meters in front of camera
            const cameraPos = this.camera.getPosition();
            const forward = this.camera.forward.clone().mulScalar(2);
            artPiece.setPosition(cameraPos.add(forward));
        } else {
            // Random position
            artPiece.setPosition(
                (Math.random() - 0.5) * 6,
                Math.random() * 2 + 0.5,
                (Math.random() - 0.5) * 6
            );
        }

        artPiece.setLocalScale(0.3, 0.3, 0.3);
        this.app.root.addChild(artPiece);

        this.updateStatus(`🎨 Placed art piece at ${artPiece.getPosition().toString()}`);

        setTimeout(() => {
            if (!this.isXRActive) {
                this.updateStatus('✅ Spatial Gallery ready!');
            }
        }, 2000);
    }

    clearAllArt() {
        // Remove all placed art pieces
        const toRemove = [];
        this.app.root.children.forEach(child => {
            if (child.name.startsWith('PlacedArt_')) {
                toRemove.push(child);
            }
        });

        toRemove.forEach(entity => {
            entity.destroy();
        });

        this.updateStatus(`🗑️ Cleared ${toRemove.length} art pieces`);

        setTimeout(() => {
            if (!this.isXRActive) {
                this.updateStatus('✅ Spatial Gallery ready!');
            }
        }, 1500);
    }

    getDeviceInfo() {
        const userAgent = navigator.userAgent;
        if (/iPhone|iPad|iPod/.test(userAgent)) return 'iOS Device';
        if (/Android/.test(userAgent)) return 'Android Device';
        if (/Windows/.test(userAgent)) return 'Windows';
        if (/Mac/.test(userAgent)) return 'macOS';
        return 'Unknown Device';
    }

    updateStatus(message) {
        document.getElementById('status').textContent = message;
        console.log('Status:', message);
    }
}

// Register Service Worker for PWA functionality
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then((registration) => {
                console.log('SW registered: ', registration);
            })
            .catch((registrationError) => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}

// Start the application when the page loads
document.addEventListener('DOMContentLoaded', () => {
    console.log('🎨 Initializing Spatial Gallery Standalone Demo...');
    new SpatialGalleryApp();
});

// Handle errors gracefully
window.addEventListener('error', (event) => {
    console.error('Application error:', event.error);
    document.getElementById('status').textContent = '❌ Error: ' + event.error.message;
});

// Handle unhandled promise rejections
window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
    document.getElementById('status').textContent = '❌ Error: ' + event.reason;
});