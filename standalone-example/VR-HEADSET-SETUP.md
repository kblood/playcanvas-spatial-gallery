# 🥽 VR Headset Setup Guide

## Quick Start

1. **Double-click** `start-vr-server.bat` or `quick-start.bat`
2. **Note the HTTPS URL** displayed (e.g., `https://192.168.50.8:8443`)
3. **Open your VR headset browser** and go to that URL
4. **Accept the security warning** (self-signed certificate)
5. **Click "Start VR"** button in the app

## Detailed Instructions

### Step 1: Start the Server

**Option A: Full Setup (Recommended)**
- Double-click `start-vr-server.bat`
- Follow the on-screen instructions

**Option B: Quick Start**
- Double-click `quick-start.bat`
- Copy the displayed URL

### Step 2: VR Headset Connection

#### Meta Quest (Quest 2, Quest 3, Quest Pro)
1. Put on your headset
2. Open the **Browser** app
3. Navigate to the HTTPS URL from Step 1
4. **Accept the certificate warning**:
   - Click "Advanced"
   - Click "Proceed to [IP address] (unsafe)"
5. The Spatial Gallery should load

#### Other VR Headsets
- **HTC Vive/Valve Index**: Use SteamVR browser or desktop view
- **Windows Mixed Reality**: Use Edge browser in VR
- **Pico**: Use built-in browser
- **Apple Vision Pro**: Use Safari in visionOS

### Step 3: Using the Application

1. **Wait for loading** - You'll see "Spatial Gallery ready!"
2. **Click "Start VR"** to enter VR mode
3. **Use controllers** to point and click for placing objects
4. **Use "Place Art"** button to add new art pieces
5. **Use "Clear All"** to remove all objects

## Troubleshooting

### "This site can't be reached"
- ✅ **Check WiFi**: Ensure VR headset is on same network as computer
- ✅ **Check IP**: Verify the IP address is correct
- ✅ **Check Firewall**: Windows Firewall might be blocking port 8443

### "Your connection is not private" / Security Warning
- ✅ **This is expected** with self-signed certificates
- ✅ **Click "Advanced"** then **"Proceed anyway"**
- ✅ **This is safe** for local development

### VR Mode Won't Start
- ✅ **HTTPS required**: Must use https:// not http://
- ✅ **Browser support**: Not all VR browsers support WebXR
- ✅ **Try desktop first**: Test on computer to verify it works

### Performance Issues
- ✅ **Close other apps** on VR headset
- ✅ **Check network**: Ensure strong WiFi signal
- ✅ **Reduce quality**: The app automatically adjusts, but network lag can affect performance

## Network Configuration

### Finding Your IP Address
If the batch file doesn't show your IP correctly:

1. **Open Command Prompt**
2. **Type**: `ipconfig`
3. **Look for "IPv4 Address"** under your WiFi adapter
4. **Use that IP** in the format: `https://YOUR_IP:8443`

### Firewall Setup
If you can't connect from VR headset:

1. **Windows Security** → **Firewall & network protection**
2. **Allow an app through firewall**
3. **Allow "Node.js"** or the server app
4. **Or temporarily disable** Windows Firewall for testing

## Supported VR Headsets

| Headset | Browser | WebXR Support | Status |
|---------|---------|---------------|--------|
| Meta Quest 2/3/Pro | Built-in Browser | ✅ Full | Recommended |
| HTC Vive | SteamVR Browser | ✅ Full | Good |
| Valve Index | SteamVR Browser | ✅ Full | Good |
| Windows Mixed Reality | Edge | ✅ Limited | Basic |
| Pico 4 | Built-in Browser | ✅ Full | Good |
| Apple Vision Pro | Safari | ✅ VR Only | Limited AR |

## Development Notes

### Certificates
- **Self-signed certificates** are created automatically
- **Valid for 365 days** from creation
- **Recreate** by deleting `cert.pem` and `key.pem`, then restarting

### Server Configuration
- **Port**: 8443 (HTTPS)
- **Binding**: All network interfaces (0.0.0.0)
- **CORS**: Enabled for cross-origin requests
- **SSL**: Required for WebXR functionality

### File Structure
```
standalone-example/
├── start-vr-server.bat     # Full setup script
├── quick-start.bat         # Minimal setup script
├── cert.pem               # SSL certificate (auto-generated)
├── key.pem                # SSL private key (auto-generated)
├── index.html             # Main application
├── main.js                # Application logic
└── modules/               # Gallery modules
```

## Advanced Usage

### Custom IP/Port
Edit the batch files to use different settings:
```batch
REM Change port from 8443 to 9443
--listen tcp://0.0.0.0:9443
```

### Production Deployment
For production use:
- Use **proper SSL certificates** (Let's Encrypt, etc.)
- Use **reverse proxy** (nginx, Apache)
- Configure **proper domain name**
- Enable **additional security** measures

## Getting Help

### Common Commands
```bash
# Check if server is running
netstat -an | findstr 8443

# Check network connectivity
ping YOUR_IP

# Test HTTPS locally
curl -k https://localhost:8443
```

### Support Resources
- [WebXR Device API Documentation](https://immersive-web.github.io/webxr/)
- [PlayCanvas WebXR Guide](https://developer.playcanvas.com/user-manual/xr/)
- [Meta Quest Browser Documentation](https://developer.oculus.com/documentation/web/)

---

**Happy VR Development! 🥽✨**