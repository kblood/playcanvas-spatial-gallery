# Spatial Gallery - Mixed Reality Art Installation

A PlayCanvas-powered mixed reality experience that allows users to place Gaussian Splat art objects in physical space using QR code anchors.

## Features

- **QR Code Spatial Anchoring**: Physical QR codes serve as reference points for consistent AR placement
- **Gaussian Splat Art Objects**: Photorealistic 3D art pieces rendered using Gaussian Splatting
- **Spatial Persistence**: Art placements are remembered relative to QR anchor positions
- **Gesture Controls**: Pinch, rotate, and scale art objects in 3D space
- **Gallery Modes**: Switch between curated exhibitions and free-form placement
- **Multi-Device Support**: Works on AR-capable smartphones, tablets, and headsets

## Quick Start

1. Print the provided QR codes and place them in your physical space
2. Open the experience on an AR-capable device
3. Point camera at QR code to establish spatial anchor
4. Select art objects from the gallery menu
5. Place and manipulate objects in your space using gestures

## Technical Overview

### Architecture
- **PlayCanvas Engine**: Core 3D engine with WebXR support
- **WebXR Image Tracking API**: QR code detection and tracking
- **Gaussian Splat Rendering**: High-fidelity art object display
- **Spatial Persistence**: LocalStorage-based position memory
- **Gesture Recognition**: Touch and hand tracking for manipulation

### QR Code System
- Each QR code contains a unique identifier and spatial metadata
- Codes can define galleries, anchor points, or interactive triggers
- System supports multiple simultaneous QR codes for complex installations
- Fallback to device tracking when QR codes are not visible

### Art Object Management
- Gaussian splat assets loaded on-demand for performance
- LOD system adapts quality based on distance and device capabilities
- Spatial occlusion handles interaction with real-world objects
- Physics integration for realistic placement and interaction

## Project Structure

```
SpatialGallery/
├── scripts/
│   ├── SpatialGalleryManager.js     # Main application controller
│   ├── QRCodeTracker.js             # QR code detection and tracking
│   ├── ArtObjectManager.js          # Gaussian splat art object handling
│   ├── SpatialAnchorSystem.js       # Spatial persistence system
│   ├── GestureController.js         # Touch and hand gesture input
│   └── GalleryUI.js                 # User interface management
├── assets/
│   ├── splats/                      # Gaussian splat art files
│   ├── qr-markers/                  # QR code marker images
│   └── ui/                          # Interface textures and fonts
├── qr-codes/
│   ├── anchor-001.pdf               # Printable QR anchor codes
│   ├── anchor-002.pdf
│   └── gallery-trigger.pdf
└── README.md
```

## Installation Requirements

- PlayCanvas account and project setup
- WebXR-compatible browser (Chrome, Edge, Safari on supported devices)
- AR-capable device (smartphone, tablet, or AR headset)
- Printed QR codes placed in physical environment

## Usage Guide

### Setting Up Physical Space
1. Print QR codes from the `qr-codes/` folder
2. Place primary anchor code in center of your space
3. Position additional anchors around the room perimeter
4. Ensure codes are well-lit and unobstructed

### Running the Experience
1. Open the PlayCanvas app on your AR device
2. Grant camera permissions when prompted
3. Point camera at any QR code to initialize
4. Wait for spatial tracking to stabilize
5. Begin placing art objects using the menu

### Interaction Controls
- **Tap**: Select art object or place in space
- **Pinch**: Scale object larger or smaller
- **Rotate**: Twist gesture to rotate around Y-axis
- **Drag**: Move object along detected surface plane
- **Long Press**: Access object properties menu

## Development Notes

### Performance Considerations
- Maximum 5 simultaneous Gaussian splat objects for mobile devices
- Automatic LOD scaling based on distance and device performance
- Occlusion culling when objects are behind real-world surfaces
- Progressive loading of splat assets to minimize initial load time

### Browser Compatibility
- Chrome 90+ (Android/Windows)
- Safari 15+ (iOS 15.4+)
- Edge 90+ (Windows/Android)
- Firefox with WebXR flag enabled

### Known Limitations
- QR code tracking requires good lighting conditions
- Spatial persistence tied to specific QR code positions
- Hand tracking support varies by device
- Some devices may have reduced splat quality for performance

## Future Enhancements

- **Collaborative Mode**: Multiple users in shared AR space
- **Cloud Sync**: Cross-device gallery synchronization
- **Custom Splats**: User-generated content upload
- **Exhibition Builder**: Curator tools for gallery creation
- **Analytics**: Usage tracking and spatial heatmaps