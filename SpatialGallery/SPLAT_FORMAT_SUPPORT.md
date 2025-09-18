# .splat File Format Support in Spatial Gallery

## Overview

The Spatial Gallery now supports both **.ply** and **.splat** file formats for Gaussian Splat art objects. This document explains the differences, advantages, and implementation details for each format.

## Format Comparison

### .ply Files (Recommended)
- **Type**: Standard Gaussian splat format
- **Rendering**: Native PlayCanvas gsplat component
- **Performance**: Optimized GPU rendering
- **File Size**: Typically larger but well-compressed
- **Quality**: High-quality rendering with all features
- **Compatibility**: Full PlayCanvas feature support

### .splat Files (Also Supported)
- **Type**: Binary splat format
- **Rendering**: Custom point-based renderer
- **Performance**: Good performance with custom shaders
- **File Size**: Often more compact than .ply
- **Quality**: Good quality with custom material system
- **Compatibility**: Custom implementation, all features supported

## Implementation Details

### File Format Structure

#### .ply Files
Standard PLY format with Gaussian splat extensions:
```
ply
format binary_little_endian 1.0
element vertex [count]
property float x
property float y
property float z
property float nx
property float ny
property float nz
property uchar red
property uchar green
property uchar blue
property uchar alpha
end_header
[binary data follows]
```

#### .splat Files
Binary format with custom structure:
```
Header (4 bytes): splat count (uint32)
Per-splat data (32 bytes each):
  - Position: 3x float32 (12 bytes)
  - Normal: 3x float32 (12 bytes)
  - Color: 4x uint8 (4 bytes)
  - Reserved: 4 bytes for future use
```

### Asset Loading Process

#### .ply Files
```javascript
// Automatic handling by PlayCanvas
var plyAsset = new pc.Asset('artPiece', 'gsplat', {
    url: 'assets/art_piece.ply'
});

entity.addComponent('gsplat', {
    asset: plyAsset
});
```

#### .splat Files
```javascript
// Custom loading and parsing
var splatAsset = new pc.Asset('artPiece', 'binary', {
    url: 'assets/art_piece.splat'
});

// ArtObjectManager handles conversion internally
artManager.loadSplatAsset(splatAsset, index).then(convertedAsset => {
    // Creates custom mesh and material
    artManager.createSplatComponent(entity, convertedAsset);
});
```

## Performance Characteristics

### .ply Files
- **GPU Usage**: Optimized for Gaussian splat rendering
- **Memory**: Efficient GPU memory usage
- **Draw Calls**: Single draw call per object
- **LOD**: Native LOD support
- **Sorting**: Hardware-accelerated depth sorting

### .splat Files
- **GPU Usage**: Point-based rendering
- **Memory**: Custom vertex buffer management
- **Draw Calls**: Single draw call per object
- **LOD**: Custom LOD implementation
- **Sorting**: Software-based sorting

## Quality Differences

### Visual Quality
- **.ply**: Full Gaussian splat quality with alpha blending
- **.splat**: Point-based rendering with circular splats

### Rendering Features
- **.ply**: Advanced lighting, shadows, post-processing
- **.splat**: Basic lighting, custom shader effects

### Animation Support
- **.ply**: Full animation and morphing support
- **.splat**: Custom animation through shader parameters

## File Size Optimization

### .ply Files
```bash
# Use SuperSplat for optimization
1. Upload to supersplat.ai
2. Clean background and artifacts
3. Apply compression settings
4. Export optimized .ply file

# Typical compression ratios:
Original: 100MB → Optimized: 20-40MB
```

### .splat Files
```bash
# Custom optimization tools
1. Remove redundant splats
2. Quantize color values
3. Compress position data
4. Apply spatial culling

# Typical file sizes:
Similar scene: .ply 30MB → .splat 15-25MB
```

## Usage Recommendations

### Use .ply Files When:
- Maximum visual quality is required
- Using PlayCanvas native features
- Need advanced lighting and shadows
- Working with complex animations
- File size is not a primary concern

### Use .splat Files When:
- Smaller file sizes are critical
- Custom rendering effects are needed
- Working with legacy splat data
- Bandwidth optimization is important
- Custom shader development is planned

## Configuration in Spatial Gallery

### Setting Up Both Formats
```javascript
// In ArtObjectManager configuration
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
```

### Asset Organization
```
Assets/
├── Splats/
│   ├── .ply files/
│   │   ├── sculpture_david.ply
│   │   ├── painting_starry_night.ply
│   │   └── monument_liberty.ply
│   └── .splat files/
│       ├── abstract_art_01.splat
│       ├── modern_sculpture.splat
│       └── digital_creation.splat
```

## Conversion Between Formats

### .ply to .splat Conversion
```javascript
function convertPlyToSplat(plyData) {
    // Extract splat data from PLY
    var splats = parsePlyFile(plyData);

    // Create binary .splat format
    var buffer = new ArrayBuffer(4 + splats.length * 32);
    var view = new DataView(buffer);

    // Write header
    view.setUint32(0, splats.length, true);

    // Write splat data
    var offset = 4;
    for (var i = 0; i < splats.length; i++) {
        var splat = splats[i];

        // Position (12 bytes)
        view.setFloat32(offset, splat.x, true);
        view.setFloat32(offset + 4, splat.y, true);
        view.setFloat32(offset + 8, splat.z, true);

        // Normal (12 bytes)
        view.setFloat32(offset + 12, splat.nx, true);
        view.setFloat32(offset + 16, splat.ny, true);
        view.setFloat32(offset + 20, splat.nz, true);

        // Color (4 bytes)
        view.setUint8(offset + 24, splat.red);
        view.setUint8(offset + 25, splat.green);
        view.setUint8(offset + 26, splat.blue);
        view.setUint8(offset + 27, splat.alpha);

        offset += 32;
    }

    return buffer;
}
```

### .splat to .ply Conversion
```javascript
function convertSplatToPly(splatData) {
    // Parse binary .splat data
    var splats = parseSplatBinary(splatData);

    // Generate PLY header
    var header = generatePlyHeader(splats.length);

    // Convert to PLY binary format
    var plyData = createPlyBinary(header, splats);

    return plyData;
}
```

## Troubleshooting

### Common Issues with .splat Files

#### File Not Loading
```javascript
// Check file format
console.log('File size:', asset.file.size);
console.log('Expected header:', new DataView(arrayBuffer).getUint32(0, true));

// Verify MIME type
// .splat files should be uploaded as 'binary' assets
```

#### Rendering Issues
```javascript
// Check splat count
if (splatData.splatCount === 0) {
    console.error('No splats found in file');
}

// Verify data integrity
if (splatData.positions.length !== splatData.splatCount * 3) {
    console.error('Position data length mismatch');
}
```

#### Performance Problems
```javascript
// Monitor splat count
if (splatData.splatCount > 100000) {
    console.warn('High splat count may impact performance');
    // Consider LOD or culling
}

// Check memory usage
var estimatedMemory = splatData.splatCount * 32; // bytes per splat
console.log('Estimated memory usage:', estimatedMemory / 1024 / 1024, 'MB');
```

## Future Enhancements

### Planned Features
- **Automatic Format Detection**: Detect format from file extension
- **Dynamic Conversion**: Convert between formats at runtime
- **Streaming Support**: Load large .splat files progressively
- **Compression**: Apply additional compression to .splat files
- **Hybrid Rendering**: Combine .ply and .splat rendering techniques

### Performance Optimizations
- **GPU Culling**: Implement GPU-based splat culling
- **Instancing**: Support for multiple instances of the same splat
- **Temporal Reprojection**: Reduce rendering cost through reprojection
- **Adaptive Quality**: Automatically adjust quality based on performance

## Best Practices

1. **Format Selection**: Use .ply for quality, .splat for size
2. **Asset Organization**: Keep formats separate for clarity
3. **Performance Testing**: Test both formats on target devices
4. **Fallback Support**: Provide .ply fallbacks for .splat files
5. **Documentation**: Document which format is used for each asset

## Support and Resources

- **PlayCanvas Forum**: Community support for implementation questions
- **GitHub Issues**: Report bugs or request features
- **Performance Profiling**: Use PlayCanvas profiler for optimization
- **Format Specifications**: Refer to official format documentation

The dual format support in Spatial Gallery provides flexibility for different use cases while maintaining high performance and visual quality across all supported platforms.