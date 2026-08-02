# PlayCanvas Spatial Gallery

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![PlayCanvas](https://img.shields.io/badge/PlayCanvas-WebXR-blue.svg)](https://playcanvas.com/)
[![WebXR](https://img.shields.io/badge/WebXR-AR%2FVR-green.svg)](https://immersive-web.github.io/)

A cutting-edge **Mixed Reality Art Installation** built with PlayCanvas, featuring Gaussian Splat art objects that can be placed and manipulated in physical space using QR code spatial anchors.

![Spatial Gallery Demo](https://via.placeholder.com/800x400/4a90e2/ffffff?text=Spatial+Gallery+Demo)

## 🌟 Features

### **🎨 Mixed Reality Art Experience**
- **Gaussian Splat Rendering**: High-fidelity 3D art objects using cutting-edge splat technology
- **Dual Format Support**: Compatible with both `.ply` and `.splat` file formats
- **Spatial Anchoring**: QR code-based coordinate systems for consistent placement
- **Persistent Positioning**: Art objects remember their positions relative to anchors

### **📱 Cross-Platform Compatibility**
- **Mobile AR**: iOS (ARKit) and Android (ARCore) support
- **VR Headsets**: Meta Quest, Apple Vision Pro, HoloLens
- **Desktop**: Fallback mode for development and testing
- **WebXR**: Pure web technology, no app installation required

### **🎮 Advanced Interaction**
- **Touch Gestures**: Tap, pinch, rotate, and drag controls
- **Hand Tracking**: Natural hand gestures in VR environments
- **VR Controllers**: Full controller support for VR headsets
- **Voice Commands**: Optional voice control integration

### **⚡ Performance Optimized**
- **LOD System**: Automatic quality adjustment based on distance and device
- **Object Pooling**: Efficient memory management for multiple art objects
- **Adaptive Rendering**: Dynamic quality scaling for optimal performance
- **Spatial Culling**: Only render visible objects

## 🚀 Quick Start

**Choose Your Development Approach:**

### **Option A: Standalone Development (No Account Required)**
Use the open-source PlayCanvas Engine directly - perfect for developers who want full control and local development.

📖 **[Complete Standalone Development Guide](STANDALONE_DEVELOPMENT_GUIDE.md)**

**Quick Start:**
```bash
cd standalone-example
npx serve . --ssl-cert ./cert.pem --ssl-key ./key.pem
# Or: python -m http.server 8000 --bind 127.0.0.1
```

### **Option B: PlayCanvas Editor (Traditional Approach)**

### **Prerequisites**
- [PlayCanvas Account](https://playcanvas.com) (free)
- WebXR-compatible browser (Chrome, Safari, Edge)
- AR-capable device or VR headset

### **Installation**

1. **Clone the Repository**
   ```bash
   git clone https://github.com/kblood/playcanvas-spatial-gallery.git
   cd playcanvas-spatial-gallery
   ```

2. **Set Up PlayCanvas Project**
   - Create a new PlayCanvas project
   - Upload scripts from `/SpatialGallery/scripts/`
   - Configure assets and scene as described in the [Implementation Guide](SpatialGallery/IMPLEMENTATION_GUIDE.md)

3. **Prepare QR Codes**
   - Generate QR codes using the provided specifications
   - Print at 15cm x 15cm size
   - Mount in your physical space

4. **Add Art Assets**
   - Upload your Gaussian splat files (`.ply` or `.splat`)
   - Configure asset references in script attributes
   - Test on your target devices

### **Quick Demo**
Try our [Live Demo](https://playcanv.as/p/your-demo-id/) to experience Spatial Gallery in action!

## 📁 Project Structure

```
PlayCanvasProject/
├── SpatialGallery/                 # Main project files
│   ├── scripts/                    # Core JavaScript modules
│   │   ├── SpatialGalleryManager.js    # Main controller
│   │   ├── QRCodeTracker.js            # QR detection & tracking
│   │   ├── ArtObjectManager.js         # Gaussian splat management
│   │   ├── SpatialAnchorSystem.js      # Spatial persistence
│   │   ├── GestureController.js        # Input handling
│   │   ├── GalleryUI.js               # User interface
│   │   └── ArtObject.js               # Individual art behavior
│   ├── qr-codes/                   # QR code assets and guides
│   ├── README.md                   # Project overview
│   ├── IMPLEMENTATION_GUIDE.md     # Detailed setup instructions
│   └── SPLAT_FORMAT_SUPPORT.md     # Format comparison guide
├── documentation/                  # PlayCanvas learning resources
│   ├── PlayCanvas_Getting_Started.md
│   ├── PlayCanvas_Advanced_Techniques.md
│   ├── PlayCanvas_API_Reference.md
│   └── PlayCanvas_Gaussian_Splatting_Guide.md
└── README.md                      # This file
```

## 🎯 Core Technologies

### **PlayCanvas Engine**
- **WebGL2/WebGPU**: Hardware-accelerated 3D graphics
- **WebXR Integration**: Native AR/VR support
- **Component System**: Modular, extensible architecture
- **Asset Streaming**: Efficient loading and management

### **Gaussian Splatting**
- **Native `.ply` Support**: PlayCanvas gsplat component
- **Custom `.splat` Loader**: Binary format support
- **SOGS Compression**: Up to 20x size reduction
- **Quality Optimization**: Adaptive rendering based on device

### **Spatial Computing**
- **WebXR Image Tracking**: QR code detection and tracking
- **Coordinate Transformation**: Robust spatial math
- **Persistence**: LocalStorage-based position memory
- **Multi-Anchor Support**: Complex spatial arrangements

## 🛠️ Development

### **Setting Up Development Environment**

1. **Install Dependencies** (if using build tools)
   ```bash
   npm install
   ```

2. **Development Server**
   ```bash
   npm run dev
   ```

3. **Build for Production**
   ```bash
   npm run build
   ```

### **Adding New Art Objects**

1. **Prepare Assets**
   - Use [SuperSplat](https://supersplat.ai) to optimize `.ply` files
   - Or use custom tools for `.splat` format
   - Keep files under 50MB for web delivery

2. **Upload to PlayCanvas**
   - Add to appropriate asset folders
   - Configure in ArtObjectManager attributes

3. **Test in AR**
   - Deploy to test environment
   - Verify rendering quality and performance

### **Custom Extensions**

The modular architecture makes it easy to add new features:

```javascript
// Example: Adding custom gesture
app.on('gesture:customGesture', function(data) {
    // Handle new gesture type
    console.log('Custom gesture detected:', data);
});
```

## 📖 Documentation

### **Core Guides**
- **[Implementation Guide](SpatialGallery/IMPLEMENTATION_GUIDE.md)**: Complete setup walkthrough
- **[QR Code Setup](SpatialGallery/qr-codes/README.md)**: Spatial anchor configuration
- **[Splat Format Support](SpatialGallery/SPLAT_FORMAT_SUPPORT.md)**: File format comparison

### **PlayCanvas Learning**
- **[Getting Started](documentation/PlayCanvas_Getting_Started.md)**: PlayCanvas basics
- **[Advanced Techniques](documentation/PlayCanvas_Advanced_Techniques.md)**: Optimization and effects
- **[API Reference](documentation/PlayCanvas_API_Reference.md)**: Complete API documentation
- **[Gaussian Splatting Guide](documentation/PlayCanvas_Gaussian_Splatting_Guide.md)**: Splat implementation

### **Examples**
Check out example implementations in the `examples/` directory:
- Basic gallery setup
- Custom gesture handlers
- Multi-room installations
- Performance optimization techniques

## 🎨 Use Cases

### **Art Galleries & Museums**
- **Virtual Exhibitions**: Display digital art in physical spaces
- **Interactive Tours**: Self-guided experiences with spatial audio
- **Educational Content**: Contextual information through AR overlays

### **Commercial Applications**
- **Product Visualization**: Place 3D models in real environments
- **Retail Experiences**: Virtual try-before-you-buy
- **Trade Shows**: Interactive booth experiences

### **Educational Institutions**
- **STEM Visualization**: Complex 3D models in classroom settings
- **Historical Recreations**: Immersive historical experiences
- **Art Education**: Interactive 3D art appreciation

### **Entertainment**
- **Interactive Installations**: Public art with digital components
- **Event Experiences**: Conferences and festivals
- **Social Spaces**: Shared AR experiences

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guidelines](CONTRIBUTING.md) for details.

### **Development Workflow**
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### **Reporting Issues**
- Use the [Issue Tracker](https://github.com/kblood/playcanvas-spatial-gallery/issues)
- Include device information and browser version
- Provide steps to reproduce the issue
- Include screenshots or videos if applicable

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **[PlayCanvas Team](https://playcanvas.com/)** for the amazing 3D engine
- **[SuperSplat](https://supersplat.ai/)** for Gaussian splat optimization tools
- **[WebXR Community](https://immersive-web.github.io/)** for AR/VR web standards
- **[Gaussian Splatting Research](https://repo-sam.inria.fr/fungraph/3d-gaussian-splatting/)** for the core technology

## 🌐 Community

- **Discord**: [Join our community](https://discord.gg/playcanvas-spatial-gallery)
- **Forum**: [PlayCanvas Discussions](https://forum.playcanvas.com/)
- **Twitter**: [@PlayCanvas](https://twitter.com/playcanvas)
- **YouTube**: [Tutorials and Demos](https://youtube.com/playcanvas)

## 📊 Browser Support

| Browser | AR Support | VR Support | Desktop |
|---------|------------|------------|---------|
| Chrome (Android) | ✅ ARCore | ✅ Quest | ✅ |
| Safari (iOS) | ✅ ARKit | ✅ Vision Pro | ✅ |
| Edge (Windows) | ⚠️ Limited | ✅ WMR | ✅ |
| Firefox | ❌ | ✅ Flag | ✅ |

## 🔧 System Requirements

### **Minimum Requirements**
- **Mobile**: iOS 15.4+ / Android 8.0+
- **Desktop**: WebGL2 support
- **RAM**: 4GB
- **Storage**: 100MB available space

### **Recommended Requirements**
- **Mobile**: iOS 16+ / Android 11+
- **Desktop**: Dedicated GPU
- **RAM**: 8GB+
- **Storage**: 500MB available space

---

**Built with ❤️ using PlayCanvas and modern web technologies**

*For support and questions, please visit our [Issues page](https://github.com/kblood/playcanvas-spatial-gallery/issues) or join our community discussions.*