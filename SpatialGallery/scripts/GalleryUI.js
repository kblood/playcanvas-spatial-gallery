/**
 * Gallery UI - User interface management for the spatial gallery
 * Handles AR/VR UI, art selection, and user feedback
 */
var GalleryUI = pc.createScript('galleryUI');

GalleryUI.attributes.add('uiCanvasEntity', {
    type: 'entity',
    title: 'UI Canvas Entity'
});

GalleryUI.attributes.add('artSelectionPanel', {
    type: 'entity',
    title: 'Art Selection Panel'
});

GalleryUI.attributes.add('statusPanel', {
    type: 'entity',
    title: 'Status Panel'
});

GalleryUI.attributes.add('instructionsPanel', {
    type: 'entity',
    title: 'Instructions Panel'
});

GalleryUI.prototype.initialize = function() {
    // UI state management
    this.isARActive = false;
    this.currentMode = 'placement';
    this.uiVisible = true;
    this.selectedArtIndex = -1;

    // UI elements
    this.uiElements = {
        canvas: this.uiCanvasEntity,
        artSelection: this.artSelectionPanel,
        status: this.statusPanel,
        instructions: this.instructionsPanel
    };

    // Message system
    this.messageQueue = [];
    this.currentMessage = null;
    this.messageTimeout = null;

    // Animation system
    this.animations = new Map();
    this.animationQueue = [];

    // Performance monitoring UI
    this.showPerformanceInfo = false;
    this.performanceMetrics = {
        fps: 60,
        drawCalls: 0,
        triangles: 0,
        memory: 0
    };

    // Initialize UI components
    this.initializeUI();
    this.setupEventHandlers();

    console.log('Gallery UI initialized');
};

GalleryUI.prototype.initializeUI = function() {
    // Create main UI canvas if not provided
    if (!this.uiElements.canvas) {
        this.createMainCanvas();
    }

    // Create art selection interface
    this.createArtSelectionUI();

    // Create status display
    this.createStatusUI();

    // Create instructions panel
    this.createInstructionsUI();

    // Create message overlay
    this.createMessageOverlay();

    // Create performance overlay
    this.createPerformanceOverlay();

    // Setup responsive design
    this.setupResponsiveLayout();

    // Initially hide UI until AR starts
    this.hideAllUI();
};

GalleryUI.prototype.createMainCanvas = function() {
    var canvas = new pc.Entity('UICanvas');
    canvas.addComponent('screen', {
        referenceResolution: new pc.Vec2(1920, 1080),
        scaleBlend: 0.5,
        scaleMode: pc.SCALEMODE_BLEND,
        screenSpace: true
    });

    this.app.root.addChild(canvas);
    this.uiElements.canvas = canvas;
};

GalleryUI.prototype.createArtSelectionUI = function() {
    if (!this.uiElements.artSelection) {
        var panel = new pc.Entity('ArtSelectionPanel');
        panel.addComponent('element', {
            type: pc.ELEMENTTYPE_GROUP,
            anchor: [0, 1, 0.4, 1],
            margin: [20, -20, -20, 20],
            pivot: [0, 1]
        });

        this.uiElements.canvas.addChild(panel);
        this.uiElements.artSelection = panel;
    }

    // Create art selection buttons
    this.createArtButtons();

    // Create mode selector
    this.createModeSelector();

    // Create action buttons
    this.createActionButtons();
};

GalleryUI.prototype.createArtButtons = function() {
    var artManager = this.app.root.findScript('artObjectManager');
    if (!artManager) return;

    var artAssets = artManager.getAllAssetInfo();
    var buttonContainer = this.createScrollableContainer();

    for (var i = 0; i < artAssets.length; i++) {
        var asset = artAssets[i];
        var button = this.createArtButton(asset, i);
        buttonContainer.addChild(button);
    }

    this.uiElements.artSelection.addChild(buttonContainer);
};

GalleryUI.prototype.createArtButton = function(assetInfo, index) {
    var button = new pc.Entity('ArtButton_' + index);

    // Button background
    button.addComponent('element', {
        type: pc.ELEMENTTYPE_IMAGE,
        anchor: [0, 1, 1, 1],
        margin: [0, -(index * 80), 0, -(index * 80 + 70)],
        color: new pc.Color(0.2, 0.2, 0.2, 0.8),
        textureAsset: null // Add button texture if available
    });

    // Button text
    var text = new pc.Entity('ButtonText');
    text.addComponent('element', {
        type: pc.ELEMENTTYPE_TEXT,
        text: assetInfo.name,
        fontAsset: null, // Use default font
        color: new pc.Color(1, 1, 1),
        fontSize: 24,
        anchor: [0, 0, 1, 1],
        margin: [10, 10, -10, -10]
    });

    button.addChild(text);

    // Add click handler
    button.addComponent('button');
    button.button.on('click', () => {
        this.selectArt(index);
    });

    // Add hover effects
    button.button.on('mouseenter', () => {
        button.element.color = new pc.Color(0.3, 0.3, 0.3, 0.9);
    });

    button.button.on('mouseleave', () => {
        var isSelected = this.selectedArtIndex === index;
        button.element.color = isSelected ?
            new pc.Color(0.4, 0.6, 0.8, 0.9) :
            new pc.Color(0.2, 0.2, 0.2, 0.8);
    });

    return button;
};

GalleryUI.prototype.createScrollableContainer = function() {
    var container = new pc.Entity('ScrollContainer');
    container.addComponent('element', {
        type: pc.ELEMENTTYPE_GROUP,
        anchor: [0, 0.7, 1, 1],
        margin: [0, 0, 0, 0]
    });

    // Add scroll functionality
    container.addComponent('scrollview', {
        horizontal: false,
        vertical: true,
        scrollMode: pc.SCROLL_MODE_CLAMP
    });

    return container;
};

GalleryUI.prototype.createModeSelector = function() {
    var modePanel = new pc.Entity('ModeSelector');
    modePanel.addComponent('element', {
        type: pc.ELEMENTTYPE_GROUP,
        anchor: [0, 0.6, 1, 0.7],
        margin: [10, 0, -10, 0]
    });

    var modes = ['placement', 'edit', 'exhibition'];
    var buttonWidth = 1.0 / modes.length;

    for (var i = 0; i < modes.length; i++) {
        var mode = modes[i];
        var button = this.createModeButton(mode, i, buttonWidth);
        modePanel.addChild(button);
    }

    this.uiElements.artSelection.addChild(modePanel);
};

GalleryUI.prototype.createModeButton = function(mode, index, width) {
    var button = new pc.Entity('ModeButton_' + mode);

    button.addComponent('element', {
        type: pc.ELEMENTTYPE_IMAGE,
        anchor: [index * width, 0, (index + 1) * width, 1],
        margin: [2, 2, -2, -2],
        color: new pc.Color(0.3, 0.3, 0.3, 0.8)
    });

    var text = new pc.Entity('ModeText');
    text.addComponent('element', {
        type: pc.ELEMENTTYPE_TEXT,
        text: mode.toUpperCase(),
        color: new pc.Color(1, 1, 1),
        fontSize: 18,
        anchor: [0, 0, 1, 1],
        margin: [5, 5, -5, -5]
    });

    button.addChild(text);

    button.addComponent('button');
    button.button.on('click', () => {
        this.setMode(mode);
    });

    return button;
};

GalleryUI.prototype.createActionButtons = function() {
    var actionPanel = new pc.Entity('ActionPanel');
    actionPanel.addComponent('element', {
        type: pc.ELEMENTTYPE_GROUP,
        anchor: [0, 0, 1, 0.6],
        margin: [10, 0, -10, 0]
    });

    // Clear all button
    var clearButton = this.createActionButton('Clear All', () => {
        this.confirmClearAll();
    });

    // Save gallery button
    var saveButton = this.createActionButton('Save Gallery', () => {
        this.saveGallery();
    });

    // Settings button
    var settingsButton = this.createActionButton('Settings', () => {
        this.showSettings();
    });

    actionPanel.addChild(clearButton);
    actionPanel.addChild(saveButton);
    actionPanel.addChild(settingsButton);

    this.uiElements.artSelection.addChild(actionPanel);
};

GalleryUI.prototype.createActionButton = function(text, callback) {
    var button = new pc.Entity('ActionButton_' + text.replace(' ', ''));

    button.addComponent('element', {
        type: pc.ELEMENTTYPE_IMAGE,
        anchor: [0, 0.7, 1, 1],
        margin: [0, 0, 0, 0],
        color: new pc.Color(0.4, 0.4, 0.4, 0.8)
    });

    var buttonText = new pc.Entity('ButtonText');
    buttonText.addComponent('element', {
        type: pc.ELEMENTTYPE_TEXT,
        text: text,
        color: new pc.Color(1, 1, 1),
        fontSize: 20,
        anchor: [0, 0, 1, 1],
        margin: [10, 10, -10, -10]
    });

    button.addChild(buttonText);

    button.addComponent('button');
    button.button.on('click', callback);

    return button;
};

GalleryUI.prototype.createStatusUI = function() {
    if (!this.uiElements.status) {
        var panel = new pc.Entity('StatusPanel');
        panel.addComponent('element', {
            type: pc.ELEMENTTYPE_GROUP,
            anchor: [0.6, 0.9, 1, 1],
            margin: [20, -20, -20, 20]
        });

        this.uiElements.canvas.addChild(panel);
        this.uiElements.status = panel;
    }

    // Anchor status
    this.anchorStatusText = this.createStatusText('Anchor: Searching...', 0);

    // Object count
    this.objectCountText = this.createStatusText('Objects: 0/5', 1);

    // Performance info
    this.performanceText = this.createStatusText('FPS: 60', 2);

    this.uiElements.status.addChild(this.anchorStatusText);
    this.uiElements.status.addChild(this.objectCountText);
    this.uiElements.status.addChild(this.performanceText);
};

GalleryUI.prototype.createStatusText = function(text, index) {
    var textEntity = new pc.Entity('StatusText_' + index);

    textEntity.addComponent('element', {
        type: pc.ELEMENTTYPE_TEXT,
        text: text,
        color: new pc.Color(1, 1, 1, 0.9),
        fontSize: 16,
        anchor: [0, 1 - (index * 0.25), 1, 1 - (index * 0.25) + 0.2],
        margin: [10, 0, -10, 0]
    });

    return textEntity;
};

GalleryUI.prototype.createInstructionsUI = function() {
    if (!this.uiElements.instructions) {
        var panel = new pc.Entity('InstructionsPanel');
        panel.addComponent('element', {
            type: pc.ELEMENTTYPE_GROUP,
            anchor: [0.2, 0.1, 0.8, 0.3],
            margin: [0, 0, 0, 0]
        });

        this.uiElements.canvas.addChild(panel);
        this.uiElements.instructions = panel;
    }

    // Background
    var background = new pc.Entity('InstructionsBackground');
    background.addComponent('element', {
        type: pc.ELEMENTTYPE_IMAGE,
        anchor: [0, 0, 1, 1],
        margin: [0, 0, 0, 0],
        color: new pc.Color(0, 0, 0, 0.7)
    });

    // Instruction text
    this.instructionText = new pc.Entity('InstructionText');
    this.instructionText.addComponent('element', {
        type: pc.ELEMENTTYPE_TEXT,
        text: 'Point your camera at a QR code to begin',
        color: new pc.Color(1, 1, 1),
        fontSize: 24,
        anchor: [0, 0, 1, 1],
        margin: [20, 20, -20, -20],
        wrapLines: true
    });

    this.uiElements.instructions.addChild(background);
    this.uiElements.instructions.addChild(this.instructionText);
};

GalleryUI.prototype.createMessageOverlay = function() {
    this.messageOverlay = new pc.Entity('MessageOverlay');
    this.messageOverlay.addComponent('element', {
        type: pc.ELEMENTTYPE_GROUP,
        anchor: [0, 0.7, 1, 0.9],
        margin: [50, 0, -50, 0]
    });

    var background = new pc.Entity('MessageBackground');
    background.addComponent('element', {
        type: pc.ELEMENTTYPE_IMAGE,
        anchor: [0, 0, 1, 1],
        margin: [0, 0, 0, 0],
        color: new pc.Color(0.2, 0.2, 0.2, 0.9)
    });

    this.messageText = new pc.Entity('MessageText');
    this.messageText.addComponent('element', {
        type: pc.ELEMENTTYPE_TEXT,
        text: '',
        color: new pc.Color(1, 1, 1),
        fontSize: 20,
        anchor: [0, 0, 1, 1],
        margin: [20, 20, -20, -20],
        alignment: pc.TEXT_ALIGN_CENTER
    });

    this.messageOverlay.addChild(background);
    this.messageOverlay.addChild(this.messageText);
    this.uiElements.canvas.addChild(this.messageOverlay);

    this.messageOverlay.enabled = false;
};

GalleryUI.prototype.createPerformanceOverlay = function() {
    this.performanceOverlay = new pc.Entity('PerformanceOverlay');
    this.performanceOverlay.addComponent('element', {
        type: pc.ELEMENTTYPE_GROUP,
        anchor: [0, 0, 0.3, 0.2],
        margin: [10, 10, 0, 0]
    });

    var background = new pc.Entity('PerformanceBackground');
    background.addComponent('element', {
        type: pc.ELEMENTTYPE_IMAGE,
        anchor: [0, 0, 1, 1],
        margin: [0, 0, 0, 0],
        color: new pc.Color(0, 0, 0, 0.5)
    });

    this.performanceInfoText = new pc.Entity('PerformanceText');
    this.performanceInfoText.addComponent('element', {
        type: pc.ELEMENTTYPE_TEXT,
        text: 'Performance Info',
        color: new pc.Color(0, 1, 0),
        fontSize: 14,
        anchor: [0, 0, 1, 1],
        margin: [10, 10, -10, -10]
    });

    this.performanceOverlay.addChild(background);
    this.performanceOverlay.addChild(this.performanceInfoText);
    this.uiElements.canvas.addChild(this.performanceOverlay);

    this.performanceOverlay.enabled = false;
};

GalleryUI.prototype.setupResponsiveLayout = function() {
    // Adjust UI layout based on screen size and orientation
    var canvas = this.uiElements.canvas;
    if (canvas && canvas.screen) {
        canvas.screen.on('set:resolution', this.onScreenResolutionChanged, this);
    }

    // Initial layout adjustment
    this.adjustLayoutForDevice();
};

GalleryUI.prototype.setupEventHandlers = function() {
    // Application events
    this.app.on('spatialGallery:ready', this.onGalleryReady, this);
    this.app.on('anchor:activated', this.onAnchorActivated, this);
    this.app.on('anchor:fallback', this.onAnchorLost, this);
    this.app.on('qr:detected', this.onQRDetected, this);

    // Art events
    this.app.on('art:placed', this.onArtPlaced, this);
    this.app.on('art:selected', this.onArtSelected, this);
    this.app.on('art:removed', this.onArtRemoved, this);

    // Gesture events
    this.app.on('gesture:modeChanged', this.onModeChanged, this);

    // Performance events
    this.app.on('performance:update', this.onPerformanceUpdate, this);
};

// Public API Methods
GalleryUI.prototype.showARInterface = function() {
    console.log('Showing AR interface');
    this.isARActive = true;
    this.showAllUI();
    this.updateInstructions('Point your camera at a QR code to establish an anchor');
};

GalleryUI.prototype.hideARInterface = function() {
    console.log('Hiding AR interface');
    this.isARActive = false;
    this.hideAllUI();
};

GalleryUI.prototype.showFallbackInterface = function() {
    console.log('Showing fallback interface for non-AR devices');
    this.showMessage('AR not supported on this device. Using fallback mode.');
    this.updateInstructions('Click to place objects in the scene');
};

GalleryUI.prototype.selectArt = function(index) {
    this.selectedArtIndex = index;

    // Update button appearance
    this.updateArtButtonSelection();

    // Notify art manager
    this.app.fire('ui:artSelected', index);

    this.showMessage('Art selected: ' + this.getArtName(index));
};

GalleryUI.prototype.setMode = function(mode) {
    if (mode !== this.currentMode) {
        this.currentMode = mode;

        // Update mode button appearance
        this.updateModeButtonSelection();

        // Update instructions
        this.updateInstructionsForMode(mode);

        // Notify application
        this.app.fire('ui:modeChanged', mode);
    }
};

GalleryUI.prototype.showAnchorEstablished = function(anchorId) {
    this.showMessage('Anchor established: ' + anchorId);
    this.updateAnchorStatus('Anchor: ' + anchorId);
    this.updateInstructionsForMode(this.currentMode);
};

GalleryUI.prototype.showTrackingLost = function() {
    this.showMessage('Tracking lost - using device tracking');
    this.updateAnchorStatus('Anchor: Lost (Device tracking)');
};

GalleryUI.prototype.updateArtObjectCount = function(count) {
    var maxObjects = 5; // Get from art manager
    var text = 'Objects: ' + count + '/' + maxObjects;

    if (this.objectCountText) {
        this.objectCountText.element.text = text;
    }
};

GalleryUI.prototype.showPlacementInstructions = function() {
    this.updateInstructions('Tap on a surface to place the selected art object');
};

GalleryUI.prototype.showArtObjectMenu = function(artObject) {
    // Create context menu for art object
    this.createArtObjectContextMenu(artObject);
};

GalleryUI.prototype.hideArtObjectMenu = function() {
    // Hide context menu
    if (this.artObjectMenu) {
        this.artObjectMenu.enabled = false;
    }
};

GalleryUI.prototype.showContextMenu = function(artObject, screenPosition) {
    this.createArtObjectContextMenu(artObject, screenPosition);
};

GalleryUI.prototype.showMessage = function(message, duration) {
    duration = duration || 3000; // 3 seconds default

    this.messageQueue.push({ text: message, duration: duration });

    if (!this.currentMessage) {
        this.displayNextMessage();
    }
};

GalleryUI.prototype.showError = function(message) {
    this.showMessage('Error: ' + message, 5000);
};

GalleryUI.prototype.updateModeDisplay = function(mode) {
    this.currentMode = mode;
    this.updateModeButtonSelection();
    this.updateInstructionsForMode(mode);
};

// UI Update Methods
GalleryUI.prototype.updateInstructions = function(text) {
    if (this.instructionText) {
        this.instructionText.element.text = text;
    }
};

GalleryUI.prototype.updateInstructionsForMode = function(mode) {
    var instructions = {
        'placement': 'Select an art object and tap to place it in the space',
        'edit': 'Tap art objects to select and manipulate them',
        'exhibition': 'Browse the curated exhibition layout'
    };

    this.updateInstructions(instructions[mode] || 'Unknown mode');
};

GalleryUI.prototype.updateAnchorStatus = function(status) {
    if (this.anchorStatusText) {
        this.anchorStatusText.element.text = status;
    }
};

GalleryUI.prototype.updateArtButtonSelection = function() {
    // Update visual state of art selection buttons
    var buttons = this.uiElements.artSelection.findByName('ArtButton_*');

    for (var i = 0; i < buttons.length; i++) {
        var button = buttons[i];
        var isSelected = (i === this.selectedArtIndex);

        button.element.color = isSelected ?
            new pc.Color(0.4, 0.6, 0.8, 0.9) :
            new pc.Color(0.2, 0.2, 0.2, 0.8);
    }
};

GalleryUI.prototype.updateModeButtonSelection = function() {
    // Update visual state of mode buttons
    var modes = ['placement', 'edit', 'exhibition'];

    for (var i = 0; i < modes.length; i++) {
        var mode = modes[i];
        var button = this.uiElements.artSelection.findByName('ModeButton_' + mode);

        if (button) {
            var isSelected = (mode === this.currentMode);
            button.element.color = isSelected ?
                new pc.Color(0.4, 0.6, 0.8, 0.9) :
                new pc.Color(0.3, 0.3, 0.3, 0.8);
        }
    }
};

GalleryUI.prototype.displayNextMessage = function() {
    if (this.messageQueue.length === 0) {
        this.currentMessage = null;
        this.messageOverlay.enabled = false;
        return;
    }

    this.currentMessage = this.messageQueue.shift();
    this.messageText.element.text = this.currentMessage.text;
    this.messageOverlay.enabled = true;

    // Auto-hide after duration
    if (this.messageTimeout) {
        clearTimeout(this.messageTimeout);
    }

    this.messageTimeout = setTimeout(() => {
        this.messageOverlay.enabled = false;
        this.displayNextMessage();
    }, this.currentMessage.duration);
};

// Event Handlers
GalleryUI.prototype.onGalleryReady = function() {
    this.showMessage('Spatial Gallery ready!');
};

GalleryUI.prototype.onAnchorActivated = function(anchorData) {
    this.showAnchorEstablished(anchorData.id);
};

GalleryUI.prototype.onAnchorLost = function(anchorData) {
    this.showTrackingLost();
};

GalleryUI.prototype.onQRDetected = function(qrData) {
    this.showMessage('QR Code detected: ' + qrData.id);
};

GalleryUI.prototype.onArtPlaced = function(artObject) {
    this.showMessage('Art object placed: ' + artObject.name);
};

GalleryUI.prototype.onArtSelected = function(artObject) {
    this.showMessage('Selected: ' + artObject.name);
    this.showArtObjectMenu(artObject);
};

GalleryUI.prototype.onArtRemoved = function(artObject) {
    this.showMessage('Removed: ' + artObject.name);
    this.hideArtObjectMenu();
};

GalleryUI.prototype.onModeChanged = function(mode) {
    this.setMode(mode);
};

GalleryUI.prototype.onPerformanceUpdate = function(metrics) {
    this.performanceMetrics = metrics;
    this.updatePerformanceDisplay();
};

GalleryUI.prototype.onScreenResolutionChanged = function(width, height) {
    console.log('Screen resolution changed:', width, 'x', height);
    this.adjustLayoutForDevice();
};

// Utility Methods
GalleryUI.prototype.hideAllUI = function() {
    if (this.uiElements.canvas) {
        this.uiElements.canvas.enabled = false;
    }
};

GalleryUI.prototype.showAllUI = function() {
    if (this.uiElements.canvas) {
        this.uiElements.canvas.enabled = true;
    }
};

GalleryUI.prototype.adjustLayoutForDevice = function() {
    var isMobile = /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

    if (isMobile) {
        // Adjust for mobile devices
        this.adjustUIForMobile();
    } else {
        // Adjust for desktop/tablet
        this.adjustUIForDesktop();
    }
};

GalleryUI.prototype.adjustUIForMobile = function() {
    // Increase button sizes for touch
    var buttons = this.uiElements.canvas.findComponents('button');
    buttons.forEach(button => {
        if (button.entity.element) {
            // Increase margin for better touch targets
            var margin = button.entity.element.margin;
            margin[0] += 5;
            margin[1] += 5;
            margin[2] -= 5;
            margin[3] -= 5;
        }
    });
};

GalleryUI.prototype.adjustUIForDesktop = function() {
    // Optimize for mouse interaction
    // Smaller, more precise controls
};

GalleryUI.prototype.createArtObjectContextMenu = function(artObject, screenPosition) {
    // Remove existing menu
    if (this.artObjectMenu) {
        this.artObjectMenu.destroy();
    }

    this.artObjectMenu = new pc.Entity('ArtObjectMenu');
    this.artObjectMenu.addComponent('element', {
        type: pc.ELEMENTTYPE_GROUP,
        anchor: [0.6, 0.3, 0.9, 0.7],
        margin: [20, 0, -20, 0]
    });

    // Menu background
    var background = new pc.Entity('MenuBackground');
    background.addComponent('element', {
        type: pc.ELEMENTTYPE_IMAGE,
        anchor: [0, 0, 1, 1],
        margin: [0, 0, 0, 0],
        color: new pc.Color(0.1, 0.1, 0.1, 0.9)
    });

    // Menu options
    var options = [
        { text: 'Move', action: () => this.enableObjectMovement(artObject) },
        { text: 'Rotate', action: () => this.enableObjectRotation(artObject) },
        { text: 'Scale', action: () => this.enableObjectScaling(artObject) },
        { text: 'Delete', action: () => this.deleteArtObject(artObject) }
    ];

    for (var i = 0; i < options.length; i++) {
        var option = options[i];
        var button = this.createMenuButton(option.text, option.action, i);
        this.artObjectMenu.addChild(button);
    }

    this.artObjectMenu.addChild(background);
    this.uiElements.canvas.addChild(this.artObjectMenu);
};

GalleryUI.prototype.createMenuButton = function(text, callback, index) {
    var button = new pc.Entity('MenuButton_' + text);

    button.addComponent('element', {
        type: pc.ELEMENTTYPE_IMAGE,
        anchor: [0, 1 - (index + 1) * 0.25, 1, 1 - index * 0.25],
        margin: [10, 0, -10, 0],
        color: new pc.Color(0.3, 0.3, 0.3, 0.8)
    });

    var buttonText = new pc.Entity('ButtonText');
    buttonText.addComponent('element', {
        type: pc.ELEMENTTYPE_TEXT,
        text: text,
        color: new pc.Color(1, 1, 1),
        fontSize: 18,
        anchor: [0, 0, 1, 1],
        margin: [10, 10, -10, -10]
    });

    button.addChild(buttonText);

    button.addComponent('button');
    button.button.on('click', callback);

    return button;
};

GalleryUI.prototype.updatePerformanceDisplay = function() {
    if (this.showPerformanceInfo && this.performanceInfoText) {
        var text = `FPS: ${this.performanceMetrics.fps}\n`;
        text += `Draw Calls: ${this.performanceMetrics.drawCalls}\n`;
        text += `Triangles: ${this.performanceMetrics.triangles}\n`;
        text += `Memory: ${Math.round(this.performanceMetrics.memory / 1024 / 1024)}MB`;

        this.performanceInfoText.element.text = text;
    }
};

GalleryUI.prototype.getArtName = function(index) {
    var artManager = this.app.root.findScript('artObjectManager');
    if (artManager) {
        var assetInfo = artManager.getAssetInfo(index);
        return assetInfo ? assetInfo.name : 'Unknown';
    }
    return 'Art ' + index;
};

// Action Methods
GalleryUI.prototype.confirmClearAll = function() {
    this.showMessage('Long press to confirm clearing all objects', 2000);
    // TODO: Add confirmation dialog
    setTimeout(() => {
        this.app.fire('ui:clearAll');
    }, 2000);
};

GalleryUI.prototype.saveGallery = function() {
    this.app.fire('gallery:save');
    this.showMessage('Gallery saved!');
};

GalleryUI.prototype.showSettings = function() {
    // TODO: Implement settings panel
    this.showMessage('Settings panel not yet implemented');
};

GalleryUI.prototype.enableObjectMovement = function(artObject) {
    this.app.fire('ui:enableMovement', artObject);
    this.hideArtObjectMenu();
};

GalleryUI.prototype.enableObjectRotation = function(artObject) {
    this.app.fire('ui:enableRotation', artObject);
    this.hideArtObjectMenu();
};

GalleryUI.prototype.enableObjectScaling = function(artObject) {
    this.app.fire('ui:enableScaling', artObject);
    this.hideArtObjectMenu();
};

GalleryUI.prototype.deleteArtObject = function(artObject) {
    this.app.fire('ui:deleteObject', artObject);
    this.hideArtObjectMenu();
};

GalleryUI.prototype.togglePerformanceInfo = function() {
    this.showPerformanceInfo = !this.showPerformanceInfo;
    this.performanceOverlay.enabled = this.showPerformanceInfo;
};