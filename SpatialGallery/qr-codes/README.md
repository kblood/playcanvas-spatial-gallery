# QR Code Assets for Spatial Gallery

## Overview

This folder contains QR code assets for the Spatial Gallery Mixed Reality Art Installation. These QR codes serve as spatial anchors that establish coordinate systems for placing Gaussian Splat art objects in physical space.

## QR Code Types

### 1. Primary Anchor Codes
- **Purpose**: Establish the main coordinate system for the gallery space
- **Recommended placement**: Center of your physical space, at eye level
- **Data format**: `ANCHOR:PRIMARY:{unique_id}`

### 2. Secondary Anchor Codes
- **Purpose**: Provide backup tracking and multi-room support
- **Recommended placement**: Corners or walls of the space
- **Data format**: `ANCHOR:SECONDARY:{unique_id}`

### 3. Gallery Trigger Codes
- **Purpose**: Activate special modes and predefined exhibitions
- **Recommended placement**: Near entrance or specific display areas
- **Data format**: `GALLERY:{command}:{parameters}`

### 4. Interactive Codes
- **Purpose**: Trigger specific actions or load particular art pieces
- **Recommended placement**: Next to information displays or seating areas
- **Data format**: `ACTION:{action_type}:{data}`

## QR Code Data Specifications

### Primary Anchor Format
```
ANCHOR:PRIMARY:GALLERY_001
```
- `ANCHOR:PRIMARY` - Identifies this as a primary spatial anchor
- `GALLERY_001` - Unique identifier for this gallery installation

### Secondary Anchor Format
```
ANCHOR:SECONDARY:GALLERY_001_N
ANCHOR:SECONDARY:GALLERY_001_E
ANCHOR:SECONDARY:GALLERY_001_S
ANCHOR:SECONDARY:GALLERY_001_W
```
- Direction suffixes (N/E/S/W) help with spatial orientation

### Gallery Trigger Format
```
GALLERY:EXHIBITION_MODE
GALLERY:CLEAR_ALL
GALLERY:SAVE_STATE
GALLERY:LOAD_PRESET:CLASSICAL
```

### Interactive Action Format
```
ACTION:PLACE_ART:0
ACTION:TELEPORT:CENTER
ACTION:INFO:ABOUT_ARTIST
ACTION:LIGHTING:EVENING
```

## Printing Guidelines

### Size Requirements
- **Minimum size**: 10cm x 10cm (4" x 4")
- **Recommended size**: 15cm x 15cm (6" x 6")
- **Maximum distance**: 3 meters for reliable detection

### Print Quality
- **Resolution**: Minimum 300 DPI
- **Paper**: White, matte finish preferred
- **Contrast**: High contrast black on white
- **Lamination**: Recommended for durability

### Placement Guidelines
- **Height**: 0.8m to 2.0m from floor (eye level range)
- **Lighting**: Even, non-reflective lighting
- **Background**: Plain, light-colored wall
- **Stability**: Firmly mounted, no movement
- **Accessibility**: Clear line of sight, no obstructions

## Physical Installation

### Room Setup
1. **Measure your space** and identify key areas
2. **Place primary anchor** in the center of the main gallery area
3. **Position secondary anchors** at room boundaries
4. **Install trigger codes** near interactive areas
5. **Test detection** from various angles and distances

### Multi-Room Installation
For larger installations spanning multiple rooms:
- Use unique prefixes for each room (`ROOM_A_001`, `ROOM_B_001`)
- Ensure some overlap between detection zones
- Consider visitor flow and natural movement patterns

## Usage in Application

### QR Code Detection
The Spatial Gallery application will:
1. **Scan for QR codes** using device camera
2. **Parse the data** to determine code type and parameters
3. **Establish spatial anchors** based on code position
4. **Execute commands** embedded in trigger codes
5. **Maintain tracking** even when codes are temporarily obscured

### Coordinate System
- **Origin**: Set at the primary anchor QR code location
- **Y-axis**: Points upward (gravity vector)
- **X-axis**: Points to the right when facing the QR code
- **Z-axis**: Points forward from the QR code (right-hand rule)
- **Units**: Meters

### Fallback Behavior
If QR codes cannot be detected:
- Application falls back to device-only tracking
- Users can manually place anchor points
- Previously established anchors are remembered
- System attempts to reacquire QR tracking periodically

## QR Code Generator Tools

### Online Generators
- **QR Code Generator**: https://www.qr-code-generator.com/
- **QRStuff**: https://www.qrstuff.com/
- **Denso Wave**: https://www.qrcode.com/en/

### Programming Libraries
```javascript
// Node.js example using qrcode library
const QRCode = require('qrcode');

async function generateAnchorQR(anchorId) {
    const data = `ANCHOR:PRIMARY:${anchorId}`;
    const options = {
        width: 512,
        margin: 4,
        color: {
            dark: '#000000',
            light: '#FFFFFF'
        }
    };

    return await QRCode.toDataURL(data, options);
}
```

### Custom Data Validation
Ensure your QR codes follow the format:
```
^(ANCHOR|GALLERY|ACTION):[A-Z_]+:[A-Z0-9_]+$
```

## Security Considerations

### Data Privacy
- QR codes contain no personal information
- All data is publicly readable
- Unique IDs are non-sequential for security

### Physical Security
- Codes should be placed in controlled environments
- Consider tamper-evident mounting
- Regular inspection for damage or replacement

### Digital Security
- Validate all QR code data before processing
- Implement rate limiting for command execution
- Log all anchor activations for monitoring

## Troubleshooting

### Common Issues

**QR Code Not Detected**
- Check lighting conditions
- Ensure code is flat and undamaged
- Verify minimum size requirements
- Clean camera lens

**Tracking Unstable**
- Reduce camera movement speed
- Improve lighting consistency
- Check for reflective surfaces nearby
- Ensure QR code is firmly mounted

**Wrong Coordinate System**
- Verify QR code orientation
- Check for rotation during mounting
- Confirm code data format
- Restart application to reset tracking

### Diagnostic Tools
- Enable performance overlay in app settings
- Use browser developer tools for debugging
- Check console logs for QR detection messages
- Test with known working QR codes first

## Maintenance

### Regular Checks
- **Weekly**: Visual inspection for damage
- **Monthly**: Clean codes and check mounting
- **Quarterly**: Test detection from all angles
- **Annually**: Replace worn or damaged codes

### Replacement Schedule
- Paper codes: 6-12 months depending on environment
- Laminated codes: 12-24 months
- Plastic/metal codes: 2-5 years

## Advanced Features

### Dynamic QR Codes
For advanced installations, consider QR codes that:
- Link to web services for dynamic content
- Update exhibition information in real-time
- Provide visitor analytics and tracking
- Enable social media integration

### Multi-Language Support
```
GALLERY:LANGUAGE:EN
GALLERY:LANGUAGE:ES
GALLERY:LANGUAGE:FR
```

### Accessibility Features
```
ACTION:AUDIO_DESCRIPTION:ON
ACTION:HIGH_CONTRAST:ON
ACTION:LARGE_TEXT:ON
```

## Testing Checklist

Before deploying your QR codes:
- [ ] All codes scan correctly with multiple devices
- [ ] Data format follows specification
- [ ] Codes are the correct size (minimum 10cm)
- [ ] Print quality is high contrast and clear
- [ ] Mounting is secure and level
- [ ] Lighting is adequate and even
- [ ] No reflective surfaces cause interference
- [ ] Detection works from multiple angles
- [ ] Application responds correctly to each code type
- [ ] Fallback behavior works when codes are obscured

## Support

For technical support with QR code implementation:
- Review the main project documentation
- Check the PlayCanvas forum for community support
- Refer to WebXR image tracking specifications
- Test with the provided sample codes first

Remember: The quality and placement of your QR codes directly impacts the user experience of your Spatial Gallery installation!