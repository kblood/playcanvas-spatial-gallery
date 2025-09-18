# Contributing to PlayCanvas Spatial Gallery

Thank you for your interest in contributing to the PlayCanvas Spatial Gallery project! This document provides guidelines and information for contributors.

## 🌟 Ways to Contribute

### **Code Contributions**
- Bug fixes and improvements
- New features and enhancements
- Performance optimizations
- Documentation improvements
- Test coverage expansion

### **Content Contributions**
- Example implementations
- Tutorial content
- Asset optimization guides
- Use case documentation

### **Community Contributions**
- Issue reporting and triage
- Community support in discussions
- Feature suggestions and feedback
- Testing on different devices

## 📋 Before You Start

### **Prerequisites**
- Familiarity with JavaScript and PlayCanvas
- Understanding of WebXR concepts
- Experience with 3D graphics programming (helpful)
- Git and GitHub workflow knowledge

### **Development Environment**
1. Fork the repository
2. Clone your fork locally
3. Set up PlayCanvas development environment
4. Review the codebase and documentation

## 🐛 Reporting Issues

### **Bug Reports**
When reporting bugs, please include:

```markdown
**Environment:**
- Device: [e.g., iPhone 14, Meta Quest 3]
- Browser: [e.g., Safari 16.4, Chrome 119]
- OS: [e.g., iOS 17.1, Android 13]

**Steps to Reproduce:**
1. Step one
2. Step two
3. Step three

**Expected Behavior:**
What should happen

**Actual Behavior:**
What actually happens

**Screenshots/Videos:**
If applicable, add visual evidence

**Console Logs:**
Include any error messages
```

### **Feature Requests**
For new features, please describe:
- The problem you're trying to solve
- Your proposed solution
- Any alternative solutions considered
- Additional context or use cases

## 💻 Development Guidelines

### **Code Style**
- Follow existing JavaScript style conventions
- Use meaningful variable and function names
- Comment complex logic and algorithms
- Keep functions focused and small

### **File Organization**
```
scripts/
├── core/           # Core system scripts
├── components/     # Reusable components
├── utils/          # Utility functions
└── examples/       # Example implementations
```

### **Documentation**
- Update README.md for significant changes
- Add JSDoc comments for new functions
- Include examples for new features
- Update implementation guides as needed

### **Testing**
- Test on multiple devices and browsers
- Verify performance on mobile devices
- Test both .ply and .splat file formats
- Ensure QR code tracking works reliably

## 🔄 Development Workflow

### **1. Setting Up Your Fork**
```bash
# Fork the repository on GitHub
git clone https://github.com/YOUR_USERNAME/playcanvas-spatial-gallery.git
cd playcanvas-spatial-gallery

# Add upstream remote
git remote add upstream https://github.com/kblood/playcanvas-spatial-gallery.git
```

### **2. Creating a Feature Branch**
```bash
# Update your main branch
git checkout main
git pull upstream main

# Create a feature branch
git checkout -b feature/your-feature-name
```

### **3. Making Changes**
- Make your changes in small, logical commits
- Test thoroughly on target devices
- Update documentation as needed
- Follow the code style guidelines

### **4. Committing Changes**
```bash
# Stage your changes
git add .

# Commit with descriptive message
git commit -m "Add gesture support for .splat files

- Implement pinch gestures for .splat objects
- Update GestureController for binary format
- Add performance optimizations for mobile
- Update documentation with examples"
```

### **5. Submitting a Pull Request**
```bash
# Push to your fork
git push origin feature/your-feature-name

# Create a Pull Request on GitHub
```

## 📝 Pull Request Guidelines

### **PR Description Template**
```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix (non-breaking change that fixes an issue)
- [ ] New feature (non-breaking change that adds functionality)
- [ ] Breaking change (fix or feature that would cause existing functionality to not work as expected)
- [ ] Documentation update

## Testing
- [ ] Tested on mobile AR devices
- [ ] Tested on VR headsets
- [ ] Tested with .ply files
- [ ] Tested with .splat files
- [ ] Performance tested on low-end devices

## Screenshots/Videos
If applicable, add visual evidence of changes

## Checklist
- [ ] Code follows project style guidelines
- [ ] Self-review completed
- [ ] Documentation updated
- [ ] Tests added/updated
- [ ] No breaking changes (or clearly documented)
```

### **Review Process**
1. **Automated Checks**: GitHub Actions will run basic checks
2. **Code Review**: Maintainers will review your code
3. **Testing**: Changes will be tested on various devices
4. **Approval**: Once approved, your PR will be merged

## 🎯 Areas for Contribution

### **High Priority**
- Mobile performance optimizations
- Additional .splat format variants
- Hand tracking improvements
- Cross-platform compatibility fixes

### **Medium Priority**
- UI/UX enhancements
- Additional gesture support
- Audio integration features
- Analytics and tracking

### **Low Priority**
- Code refactoring
- Documentation improvements
- Example applications
- Tool integrations

## 🧪 Testing Guidelines

### **Manual Testing Checklist**
- [ ] QR code detection works in various lighting conditions
- [ ] Art objects place correctly relative to anchors
- [ ] Gestures work smoothly on touch devices
- [ ] VR controllers function properly
- [ ] Performance is acceptable on target devices
- [ ] No memory leaks during extended use

### **Browser Testing**
Test on these platforms:
- **iOS**: Safari on iPhone/iPad with ARKit
- **Android**: Chrome with ARCore
- **Desktop**: Chrome, Edge, Firefox
- **VR**: Quest Browser, Vision Pro Safari

### **Performance Testing**
- Monitor FPS (target: 30+ mobile, 60+ desktop, 90+ VR)
- Check memory usage (keep under 500MB on mobile)
- Test with multiple art objects
- Verify smooth animations and interactions

## 🏷️ Coding Standards

### **JavaScript Style**
```javascript
// Use camelCase for variables and functions
var myVariable = 'value';
function myFunction() {
    // Function body
}

// Use PascalCase for classes and constructors
var MyClass = pc.createScript('myClass');

// Use UPPER_CASE for constants
var MAX_ART_OBJECTS = 10;

// Use meaningful names
var artObjectManager = this.entity.script.artObjectManager;

// Comment complex logic
// Calculate world position from anchor-relative coordinates
var worldPos = this.anchorToWorldSpace(relativePosition);
```

### **PlayCanvas Conventions**
```javascript
// Script initialization pattern
MyScript.prototype.initialize = function() {
    // Setup code here
};

// Event handling pattern
this.app.on('eventName', this.onEventHandler, this);

// Cleanup pattern
MyScript.prototype.destroy = function() {
    // Cleanup event listeners
    this.app.off('eventName', this.onEventHandler, this);
};
```

## 📚 Resources

### **PlayCanvas Documentation**
- [PlayCanvas Developer Site](https://developer.playcanvas.com/)
- [PlayCanvas API Reference](https://api.playcanvas.com/)
- [PlayCanvas Forum](https://forum.playcanvas.com/)

### **WebXR Resources**
- [WebXR Specification](https://www.w3.org/TR/webxr/)
- [WebXR Samples](https://immersive-web.github.io/webxr-samples/)
- [MDN WebXR Guide](https://developer.mozilla.org/en-US/docs/Web/API/WebXR_Device_API)

### **Gaussian Splatting**
- [3D Gaussian Splatting Paper](https://repo-sam.inria.fr/fungraph/3d-gaussian-splatting/)
- [SuperSplat Editor](https://supersplat.ai/)
- [PlayCanvas Gaussian Splatting Guide](documentation/PlayCanvas_Gaussian_Splatting_Guide.md)

## 🤝 Community

### **Communication Channels**
- **GitHub Issues**: Bug reports and feature requests
- **GitHub Discussions**: General questions and ideas
- **PlayCanvas Forum**: Technical discussions
- **Discord**: Real-time community chat

### **Code of Conduct**
- Be respectful and inclusive
- Provide constructive feedback
- Help others learn and grow
- Focus on the project's goals

## 🏆 Recognition

Contributors will be recognized in:
- GitHub contributors page
- Project documentation
- Release notes for significant contributions
- Community showcase features

## ❓ Questions?

If you have questions about contributing:
1. Check the existing documentation
2. Search GitHub issues and discussions
3. Ask in the community channels
4. Open a new discussion for general questions

Thank you for helping make PlayCanvas Spatial Gallery better for everyone! 🚀