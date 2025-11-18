# Non-Euclidean Maze

A feature-rich 3D maze experience featuring portals, warped spaces, impossible geometry, and visual Shepard tone effects. Navigate through mind-bending environments that defy traditional physics and spatial logic.

![Non-Euclidean Maze](https://img.shields.io/badge/Status-Ready-brightgreen) ![Platform](https://img.shields.io/badge/Platform-Windows%2011-blue) ![Technology](https://img.shields.io/badge/Technology-Three.js-orange)

## Features

### Core Mechanics
- **Portal System**: Seamlessly teleport between connected spaces with real-time portal rendering
- **Non-Euclidean Geometry**: Experience rooms that are larger on the inside than outside
- **Warped Spaces**: Navigate through curved geometries where gravity and perspective shift
- **Visual Shepard Tones**: Infinite corridors and staircases that seem to extend forever
- **Reality Shifting**: Space itself is non-linear - walking in one direction might bring you back from another

### Gameplay Features
- **5 Unique Levels**: Progressively challenging impossible geometries
- **First-Person Controls**: Smooth WASD + Mouse movement with sprint capability
- **Artifact Collection**: Find hidden collectibles in paradoxical spaces
- **Multiple Difficulty Levels**: From simple portal navigation to complex Escher-like structures
- **Level Selection**: Choose any completed level to replay

### Technical Features
- **Figma-Level UI/UX**: Professionally designed interface with smooth animations
- **Advanced Graphics**: Particle effects, dynamic lighting, shadows, and post-processing
- **Quality Settings**: Adjustable graphics from Low to Ultra for optimal performance
- **Audio System**: Procedurally generated sound effects and ambient audio
- **Performance Optimized**: Runs smoothly on modern hardware with configurable settings
- **Responsive Design**: Scales beautifully across different screen sizes

## Installation & Running on Windows 11

### Method 1: Direct Browser (Recommended)

1. **Download the Files**
   - Download all files (`index.html`, `styles.css`, `app.js`)
   - Place them in a folder (e.g., `C:\NonEuclideanMaze`)

2. **Open in Browser**
   - Double-click `index.html`
   - The application will open in your default browser
   - **Recommended Browsers**: Chrome, Edge, or Firefox

3. **Start Playing**
   - Wait for the loading screen to complete
   - Click "Start Journey" to begin

### Method 2: Local Web Server (Better Performance)

If you experience any issues with the direct method, use a local web server:

#### Using Python (if installed):
```bash
cd C:\path\to\NonEuclideanMaze
python -m http.server 8000
```
Then open `http://localhost:8000` in your browser.

#### Using Node.js (if installed):
```bash
cd C:\path\to\NonEuclideanMaze
npx http-server -p 8000
```
Then open `http://localhost:8000` in your browser.

### Method 3: VS Code Live Server

1. Install Visual Studio Code
2. Install "Live Server" extension
3. Right-click `index.html` and select "Open with Live Server"

## Controls

### Movement
- **W A S D**: Move forward, left, backward, right
- **Mouse**: Look around (first-person camera)
- **Shift**: Sprint (faster movement)

### Actions
- **E**: Interact (collect artifacts)
- **ESC**: Pause game
- **Tab**: Open map (shows spatial layout)

### Menu Navigation
- **Mouse Click**: Select menu options
- **Scroll**: Navigate through settings

## Gameplay Guide

### Understanding Non-Euclidean Mechanics

1. **Portals**
   - Walk through glowing portals to teleport instantly
   - Look through portals to see your destination
   - Portals are color-coded (blue and purple pairs)
   - Each portal connects to exactly one other portal

2. **Impossible Rooms**
   - Some rooms appear small from outside but are vast inside
   - Don't trust your spatial memory
   - The architecture defies normal geometry
   - Use landmarks and the map to navigate

3. **Warped Spaces**
   - Corridors that seem to bend reality
   - Visual Shepard tone effects create infinite-seeming spaces
   - You may feel like you're always ascending or descending
   - These spaces loop back on themselves in impossible ways

4. **Reality Shifts**
   - Walking forward might bring you back from a different direction
   - Space is non-linear in these areas
   - Use the map to understand true spatial relationships

### Level Overview

**Level 1: Portal Basics**
- Difficulty: ⭐
- Learn the fundamental portal mechanics
- Simple two-room layout with one portal pair

**Level 2: Impossible Room**
- Difficulty: ⭐⭐
- Experience your first non-Euclidean space
- A room that's much larger inside than outside

**Level 3: Infinite Corridor**
- Difficulty: ⭐⭐⭐
- Navigate through warped space with visual Shepard tone effects
- Experience the sensation of endless movement

**Level 4: Portal Network**
- Difficulty: ⭐⭐⭐⭐
- Multiple interconnected rooms with several portal pairs
- Collect 3 hidden artifacts
- Complex navigation puzzle

**Level 5: Escher's Dream**
- Difficulty: ⭐⭐⭐⭐⭐
- Master all impossible geometry concepts
- Combines non-Euclidean rooms, warped spaces, and complex portals
- Ultimate challenge with 3 artifacts to find

### Objectives

1. **Primary Goal**: Reach the green exit portal in each level
2. **Secondary Goal**: Collect all artifacts (golden octahedrons)
3. **Challenge**: Complete each level as quickly as possible

### Tips

- Use the map (Tab) to understand spatial relationships
- Portal colors help identify connected pairs
- Artifacts are optional but add challenge
- Listen to audio cues for portals and interactions
- Sprint (Shift) to move faster between areas
- Take time to appreciate the impossible geometries

## Settings & Configuration

### Graphics Settings

**Quality Presets:**
- **Low**: Minimal effects, best performance
- **Medium**: Balanced quality and performance (default)
- **High**: Enhanced visuals with all effects
- **Ultra**: Maximum quality for high-end systems

**Individual Options:**
- **Field of View**: 60° - 110° (default: 75°)
- **Visual Effects**: Enable/disable post-processing
- **Particles**: Toggle particle systems around portals

### Audio Settings

- **Master Volume**: Overall audio level
- **Music**: Ambient background audio
- **Sound Effects**: Footsteps, portals, interactions

### Controls Settings

- **Mouse Sensitivity**: 0.1 - 2.0 (default: 1.0)
- **Invert Y-Axis**: Toggle inverted mouse look

## Technical Requirements

### Minimum Requirements
- **OS**: Windows 11 (also works on Windows 10, macOS, Linux)
- **Browser**: Chrome 90+, Edge 90+, Firefox 88+
- **RAM**: 4 GB
- **GPU**: Any GPU with WebGL support
- **Display**: 1280x720 resolution

### Recommended Requirements
- **OS**: Windows 11
- **Browser**: Chrome (latest), Edge (latest)
- **RAM**: 8 GB
- **GPU**: Dedicated GPU with WebGL 2.0 support
- **Display**: 1920x1080 or higher

### Browser Requirements
- WebGL enabled (default in modern browsers)
- JavaScript enabled
- Pointer Lock API support (for first-person controls)
- Web Audio API support (for sound)

## Troubleshooting

### Performance Issues
1. Lower graphics quality in settings
2. Disable particles and visual effects
3. Close other browser tabs
4. Use Chrome or Edge for best performance
5. Update your graphics drivers

### Controls Not Working
1. Ensure you've clicked on the game canvas
2. Check that pointer lock is enabled (click canvas)
3. Try pressing ESC and resuming the game
4. Refresh the page if issues persist

### Audio Not Playing
1. Check browser audio permissions
2. Unmute your browser/system
3. Adjust volume in settings menu
4. Try a different browser

### Black Screen
1. Check browser console for errors (F12)
2. Ensure WebGL is supported and enabled
3. Update your browser to the latest version
4. Try a different browser

### Portal/Geometry Issues
1. This is likely part of the non-Euclidean experience!
2. If genuinely broken, refresh the page
3. Try lowering graphics quality

## Architecture & Technology

### Built With
- **Three.js**: 3D rendering engine
- **WebGL**: Hardware-accelerated graphics
- **Web Audio API**: Procedural sound generation
- **HTML5 Canvas**: Rendering surface
- **CSS3**: Modern UI styling with animations
- **Vanilla JavaScript**: No framework dependencies

### Key Systems
- **Rendering Engine**: Three.js-based 3D renderer
- **Portal System**: Real-time teleportation with visual feedback
- **Non-Euclidean Manager**: Handles impossible geometry
- **Player Controller**: First-person movement and interaction
- **Level Manager**: Dynamic level loading and progression
- **Particle System**: Visual effects for portals and artifacts
- **Audio Manager**: Procedural sound generation
- **UI Manager**: Menu system and HUD

## Performance Optimization

The application includes several optimizations:
- Efficient geometry culling
- Optimized particle systems
- Dynamic quality scaling
- Level-specific rendering optimization
- Memory management for level transitions
- Configurable graphics settings

## Known Limitations

- Portal rendering uses simplified render-to-texture (visual approximation)
- Very complex non-Euclidean spaces may cause disorientation (by design!)
- Older integrated GPUs may struggle with Ultra quality settings
- Mobile devices not officially supported (desktop recommended)

## Future Enhancements (Potential)

- Additional levels with more complex geometries
- Multiplayer support
- Level editor
- VR support
- More advanced portal rendering
- Additional artifacts and collectibles
- Time trial mode
- Leaderboards

## Credits

**Concept**: Non-Euclidean geometry, inspired by games like Portal, Antichamber, and Manifold Garden

**Technology**: Three.js library for 3D rendering

**Design Philosophy**: Figma-level UI/UX with focus on polish and user experience

## License

This project is provided as-is for personal use and enjoyment.

## Support

For issues, questions, or feedback:
- Check the Troubleshooting section above
- Ensure your system meets minimum requirements
- Try different browsers if experiencing issues
- Review the gameplay guide for mechanics clarification

---

**Enjoy your journey through impossible spaces!**

Remember: In non-Euclidean geometry, the shortest distance between two points is rarely a straight line. Trust your instincts, but don't trust your eyes. Reality is more flexible than you think.

Happy exploring! 🌀✨
