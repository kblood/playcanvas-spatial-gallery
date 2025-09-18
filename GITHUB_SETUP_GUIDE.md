# GitHub Setup Guide

This guide will walk you through publishing the PlayCanvas Spatial Gallery project to GitHub at https://github.com/kblood.

## 📋 Prerequisites

- GitHub account (kblood)
- Git installed on your computer
- Command line access (Terminal/Command Prompt)

## 🚀 Step-by-Step Publishing Instructions

### **1. Initialize Local Git Repository**

Open your terminal/command prompt and navigate to the project directory:

```bash
cd "c:\LLM\PlayCanvasProject"

# Initialize git repository
git init

# Add all files to staging
git add .

# Create initial commit
git commit -m "Initial commit: PlayCanvas Spatial Gallery

- Complete Mixed Reality Art Installation
- Support for .ply and .splat Gaussian splat formats
- QR code spatial anchoring system
- Cross-platform WebXR compatibility
- Comprehensive documentation and examples"
```

### **2. Create GitHub Repository**

1. **Go to GitHub**: Navigate to https://github.com/kblood
2. **Create New Repository**:
   - Click the "+" icon in the top right
   - Select "New repository"
3. **Repository Settings**:
   - **Repository name**: `playcanvas-spatial-gallery`
   - **Description**: `Mixed Reality Art Installation with Gaussian Splatting and QR Code Spatial Anchoring`
   - **Visibility**: Public (recommended for open source)
   - **Initialize repository**: Leave unchecked (we have local files)
   - **Add .gitignore**: None (we have our own)
   - **Choose a license**: None (we have MIT license file)

4. **Click "Create repository"**

### **3. Connect Local Repository to GitHub**

```bash
# Add GitHub remote (replace with your actual repository URL)
git remote add origin https://github.com/kblood/playcanvas-spatial-gallery.git

# Verify remote was added
git remote -v

# Push to GitHub
git branch -M main
git push -u origin main
```

### **4. Verify Upload**

Check that all files are properly uploaded:
- Visit https://github.com/kblood/playcanvas-spatial-gallery
- Verify all folders and files are present
- Check that README.md displays properly
- Ensure documentation links work

### **5. Configure Repository Settings**

#### **General Settings**
1. Go to repository Settings → General
2. **Features**: Enable Issues, Wiki, Discussions
3. **Pull Requests**: Enable merge commits, squash merging
4. **Social Preview**: Upload a preview image if available

#### **Pages (Optional)**
1. Go to Settings → Pages
2. Source: Deploy from a branch
3. Branch: main / (root)
4. This will create a GitHub Pages site for documentation

#### **Discussions**
1. Go to Settings → General
2. Enable Discussions feature
3. Create categories:
   - **General**: General discussions about the project
   - **Ideas**: Feature requests and suggestions
   - **Q&A**: Questions and help
   - **Show and tell**: Community showcases

### **6. Set Up Branch Protection (Recommended)**

1. Go to Settings → Branches
2. Add rule for `main` branch:
   - Require pull request reviews before merging
   - Require status checks to pass before merging
   - Include administrators
   - Allow force pushes (unchecked)
   - Allow deletions (unchecked)

## 📁 Repository Structure Overview

Your repository should now contain:

```
playcanvas-spatial-gallery/
├── .github/                           # GitHub-specific files
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.md
│   │   └── feature_request.md
│   └── workflows/
│       └── ci.yml                     # GitHub Actions CI
├── SpatialGallery/                    # Main project
│   ├── scripts/                       # PlayCanvas scripts
│   ├── qr-codes/                      # QR code setup
│   ├── README.md
│   ├── IMPLEMENTATION_GUIDE.md
│   └── SPLAT_FORMAT_SUPPORT.md
├── documentation/                     # Learning resources
│   ├── PlayCanvas_Getting_Started.md
│   ├── PlayCanvas_Advanced_Techniques.md
│   ├── PlayCanvas_API_Reference.md
│   └── PlayCanvas_Gaussian_Splatting_Guide.md
├── .gitignore                         # Git ignore rules
├── CONTRIBUTING.md                    # Contribution guidelines
├── GITHUB_SETUP_GUIDE.md             # This file
├── LICENSE                           # MIT license
├── README.md                         # Main project README
└── package.json                      # Project metadata
```

## 🏷️ Creating Releases

### **First Release (v1.0.0)**

```bash
# Tag the current commit
git tag -a v1.0.0 -m "Release v1.0.0: Initial PlayCanvas Spatial Gallery

Features:
- Mixed Reality Art Installation
- Gaussian Splatting (.ply and .splat support)
- QR Code Spatial Anchoring
- WebXR AR/VR compatibility
- Cross-platform support
- Comprehensive documentation"

# Push tags to GitHub
git push origin --tags
```

### **Create GitHub Release**
1. Go to repository → Releases
2. Click "Create a new release"
3. Choose tag: v1.0.0
4. Release title: "PlayCanvas Spatial Gallery v1.0.0"
5. Description: Copy from tag message, add details
6. Attach any demo files or assets
7. Click "Publish release"

## 🔧 Setting Up GitHub Actions

The CI workflow (`.github/workflows/ci.yml`) will automatically:
- ✅ Lint JavaScript code
- ✅ Validate project structure
- ✅ Check documentation links
- ✅ Verify PlayCanvas compatibility
- ✅ Run security checks
- ✅ Test mobile compatibility

### **First Action Run**
After pushing to GitHub:
1. Go to Actions tab
2. You should see the CI workflow running
3. Fix any issues that are reported
4. Commit and push fixes

## 📊 Setting Up Issue Labels

Create these labels for better issue organization:

```bash
# Bug-related
bug, critical, high-priority, mobile-bug, vr-bug

# Features
enhancement, feature-request, performance, ui-ux

# Platform-specific
ios, android, desktop, quest, vision-pro

# Component-specific
gaussian-splatting, qr-tracking, spatial-anchors, gestures

# Process
documentation, help-wanted, good-first-issue, duplicate
```

## 🎯 Next Steps After Publishing

### **1. Community Setup**
- Write a launch post for PlayCanvas forum
- Share on relevant social media
- Submit to WebXR showcases
- Reach out to AR/VR communities

### **2. Documentation Improvements**
- Add live demo links
- Create video tutorials
- Write blog posts about implementation
- Add more examples and use cases

### **3. Community Features**
- Set up GitHub Discussions
- Create contribution guidelines
- Set up issue templates
- Plan community events

### **4. Continuous Integration**
- Add automated testing
- Set up code quality checks
- Create deployment pipelines
- Monitor performance metrics

## 🛠️ Maintenance Commands

### **Regular Updates**
```bash
# Pull latest changes
git pull origin main

# Add new changes
git add .
git commit -m "Update: description of changes"
git push origin main
```

### **Creating Feature Branches**
```bash
# Create and switch to feature branch
git checkout -b feature/new-feature-name

# Work on feature, then push
git push origin feature/new-feature-name

# Create Pull Request on GitHub
```

### **Syncing Forks (for contributors)**
```bash
# Add upstream remote (contributors)
git remote add upstream https://github.com/kblood/playcanvas-spatial-gallery.git

# Sync with upstream
git fetch upstream
git checkout main
git merge upstream/main
git push origin main
```

## 🔍 Monitoring Your Repository

### **GitHub Insights**
- **Traffic**: Monitor page views and clones
- **Community**: Track issues, PRs, discussions
- **Security**: Monitor for vulnerabilities
- **Dependency graph**: Track project dependencies

### **Useful GitHub Features**
- **Notifications**: Configure for issues and PRs
- **Watching**: Different levels of repository watching
- **Stars**: Track project popularity
- **Forks**: Monitor community contributions

## 📱 Mobile Repository Access

- **GitHub Mobile App**: Manage issues and PRs on mobile
- **GitHub CLI**: Command-line repository management
- **VS Code GitHub Extension**: Integrated development

## 🎉 Success Indicators

Your repository is successfully set up when:
- ✅ All files are uploaded and accessible
- ✅ README displays properly with working links
- ✅ GitHub Actions run without errors
- ✅ Issues and discussions are enabled
- ✅ Project is discoverable through search
- ✅ Contributors can easily find and understand the project

## 🆘 Troubleshooting

### **Common Issues**

**Large Files Rejected**
```bash
# If you accidentally commit large files
git rm --cached large-file.ply
echo "*.ply" >> .gitignore
git add .gitignore
git commit -m "Remove large files and update gitignore"
```

**Authentication Issues**
```bash
# Use personal access token instead of password
# Generate token: GitHub Settings → Developer settings → Personal access tokens
git remote set-url origin https://username:token@github.com/kblood/playcanvas-spatial-gallery.git
```

**Branch Issues**
```bash
# If main branch doesn't exist
git branch -M main
git push -u origin main
```

## 📞 Getting Help

- **GitHub Docs**: https://docs.github.com/
- **Git Documentation**: https://git-scm.com/docs
- **PlayCanvas Forum**: https://forum.playcanvas.com/
- **Community Support**: Create a discussion in your repository

---

**Your PlayCanvas Spatial Gallery is now ready for the world! 🚀**

The repository URL will be: `https://github.com/kblood/playcanvas-spatial-gallery`