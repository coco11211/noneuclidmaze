// ===== Non-Euclidean Maze - Main Application =====
// A feature-rich 3D maze with portals, warped spaces, and impossible geometry

// ===== Configuration =====
const CONFIG = {
    graphics: {
        quality: 'medium',
        fov: 75,
        effects: true,
        particles: true,
        shadows: true,
        antialias: true
    },
    audio: {
        masterVolume: 0.7,
        musicVolume: 0.6,
        sfxVolume: 0.8
    },
    controls: {
        mouseSensitivity: 1.0,
        invertY: false,
        moveSpeed: 5.0,
        sprintMultiplier: 1.8
    }
};

// ===== Audio Manager =====
class AudioManager {
    constructor() {
        this.context = null;
        this.sounds = {};
        this.music = null;
        this.initialized = false;
    }

    async init() {
        try {
            this.context = new (window.AudioContext || window.webkitAudioContext)();
            this.initialized = true;
            this.createSyntheticSounds();
        } catch (e) {
            console.warn('Audio not available:', e);
        }
    }

    createSyntheticSounds() {
        // Create synthetic sounds using Web Audio API
        this.sounds = {
            step: this.createStepSound.bind(this),
            portal: this.createPortalSound.bind(this),
            ambient: this.createAmbientSound.bind(this),
            complete: this.createCompleteSound.bind(this),
            interact: this.createInteractSound.bind(this)
        };
    }

    createStepSound() {
        if (!this.initialized) return;
        const osc = this.context.createOscillator();
        const gain = this.context.createGain();

        osc.connect(gain);
        gain.connect(this.context.destination);

        osc.frequency.value = 100 + Math.random() * 50;
        osc.type = 'sine';
        gain.gain.value = CONFIG.audio.sfxVolume * CONFIG.audio.masterVolume * 0.1;

        osc.start();
        gain.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + 0.1);
        osc.stop(this.context.currentTime + 0.1);
    }

    createPortalSound() {
        if (!this.initialized) return;
        const osc = this.context.createOscillator();
        const gain = this.context.createGain();

        osc.connect(gain);
        gain.connect(this.context.destination);

        osc.frequency.value = 200;
        osc.type = 'sine';
        gain.gain.value = CONFIG.audio.sfxVolume * CONFIG.audio.masterVolume * 0.3;

        osc.start();
        osc.frequency.exponentialRampToValueAtTime(800, this.context.currentTime + 0.3);
        gain.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + 0.3);
        osc.stop(this.context.currentTime + 0.3);
    }

    createAmbientSound() {
        if (!this.initialized) return;
        const osc = this.context.createOscillator();
        const gain = this.context.createGain();
        const filter = this.context.createBiquadFilter();

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.context.destination);

        osc.frequency.value = 40 + Math.random() * 20;
        osc.type = 'sine';
        filter.type = 'lowpass';
        filter.frequency.value = 200;
        gain.gain.value = CONFIG.audio.musicVolume * CONFIG.audio.masterVolume * 0.05;

        osc.start();
        osc.frequency.linearRampToValueAtTime(45 + Math.random() * 20, this.context.currentTime + 2);

        setTimeout(() => {
            gain.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + 1);
            osc.stop(this.context.currentTime + 1);
        }, 2000);
    }

    createCompleteSound() {
        if (!this.initialized) return;
        const notes = [523.25, 587.33, 659.25, 783.99]; // C5, D5, E5, G5
        notes.forEach((freq, i) => {
            setTimeout(() => {
                const osc = this.context.createOscillator();
                const gain = this.context.createGain();

                osc.connect(gain);
                gain.connect(this.context.destination);

                osc.frequency.value = freq;
                osc.type = 'sine';
                gain.gain.value = CONFIG.audio.sfxVolume * CONFIG.audio.masterVolume * 0.2;

                osc.start();
                gain.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + 0.5);
                osc.stop(this.context.currentTime + 0.5);
            }, i * 100);
        });
    }

    createInteractSound() {
        if (!this.initialized) return;
        const osc = this.context.createOscillator();
        const gain = this.context.createGain();

        osc.connect(gain);
        gain.connect(this.context.destination);

        osc.frequency.value = 440;
        osc.type = 'sine';
        gain.gain.value = CONFIG.audio.sfxVolume * CONFIG.audio.masterVolume * 0.2;

        osc.start();
        gain.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + 0.2);
        osc.stop(this.context.currentTime + 0.2);
    }

    playSound(soundName) {
        if (this.sounds[soundName]) {
            this.sounds[soundName]();
        }
    }

    startAmbient() {
        if (!this.initialized) return;
        const playNext = () => {
            this.createAmbientSound();
            setTimeout(playNext, 3000 + Math.random() * 4000);
        };
        playNext();
    }
}

// ===== Particle System =====
class ParticleSystem {
    constructor(scene) {
        this.scene = scene;
        this.particles = [];
        this.particleGroups = new Map();
    }

    createPortalParticles(position, color) {
        if (!CONFIG.graphics.particles) return null;

        const geometry = new THREE.BufferGeometry();
        const vertices = [];
        const colors = [];

        for (let i = 0; i < 200; i++) {
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.random() * Math.PI;
            const r = 1 + Math.random() * 0.5;

            vertices.push(
                Math.sin(phi) * Math.cos(theta) * r,
                Math.sin(phi) * Math.sin(theta) * r,
                Math.cos(phi) * r
            );

            const c = new THREE.Color(color);
            colors.push(c.r, c.g, c.b);
        }

        geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
        geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

        const material = new THREE.PointsMaterial({
            size: 0.05,
            vertexColors: true,
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending
        });

        const particles = new THREE.Points(geometry, material);
        particles.position.copy(position);
        this.scene.add(particles);

        const particleData = {
            mesh: particles,
            geometry: geometry,
            velocities: vertices.map(() => ({
                x: (Math.random() - 0.5) * 0.02,
                y: (Math.random() - 0.5) * 0.02,
                z: (Math.random() - 0.5) * 0.02
            })),
            time: 0
        };

        this.particles.push(particleData);
        return particles;
    }

    update(deltaTime) {
        this.particles.forEach(particle => {
            const positions = particle.geometry.attributes.position.array;
            particle.time += deltaTime;

            for (let i = 0; i < positions.length; i += 3) {
                positions[i] += particle.velocities[i / 3].x;
                positions[i + 1] += particle.velocities[i / 3].y;
                positions[i + 2] += particle.velocities[i / 3].z;

                // Orbit effect
                const angle = particle.time * 0.5;
                const radius = Math.sqrt(positions[i] ** 2 + positions[i + 2] ** 2);
                positions[i] = Math.cos(angle + i) * radius;
                positions[i + 2] = Math.sin(angle + i) * radius;
            }

            particle.geometry.attributes.position.needsUpdate = true;
            particle.mesh.rotation.y += deltaTime * 0.5;
        });
    }

    clear() {
        this.particles.forEach(particle => {
            this.scene.remove(particle.mesh);
            particle.geometry.dispose();
            particle.mesh.material.dispose();
        });
        this.particles = [];
    }
}

// ===== Portal System =====
class Portal {
    constructor(position, rotation, linkedPortal = null, color = 0x667eea) {
        this.position = position;
        this.rotation = rotation;
        this.linkedPortal = linkedPortal;
        this.color = color;
        this.mesh = null;
        this.frame = null;
    }

    create(scene) {
        // Portal surface
        const geometry = new THREE.PlaneGeometry(2, 3);
        const material = new THREE.MeshBasicMaterial({
            color: this.color,
            transparent: true,
            opacity: 0.7,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending
        });

        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.position.copy(this.position);
        this.mesh.rotation.y = this.rotation;

        // Portal frame
        const frameGeometry = new THREE.TorusGeometry(1.5, 0.1, 16, 32);
        const frameMaterial = new THREE.MeshStandardMaterial({
            color: this.color,
            emissive: this.color,
            emissiveIntensity: 0.5,
            metalness: 0.8,
            roughness: 0.2
        });

        this.frame = new THREE.Mesh(frameGeometry, frameMaterial);
        this.frame.position.copy(this.position);
        this.frame.rotation.y = this.rotation;
        this.frame.rotation.x = Math.PI / 2;

        scene.add(this.mesh);
        scene.add(this.frame);

        this.mesh.userData.portal = this;
        this.frame.userData.portal = this;
    }

    update(deltaTime) {
        if (this.mesh) {
            this.mesh.material.opacity = 0.5 + Math.sin(Date.now() * 0.003) * 0.2;
            this.frame.rotation.z += deltaTime * 0.5;
        }
    }

    getExitPosition() {
        if (!this.linkedPortal) return this.position.clone();

        const exitPos = this.linkedPortal.position.clone();
        const forwardOffset = new THREE.Vector3(0, 0, 2);
        forwardOffset.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.linkedPortal.rotation);
        exitPos.add(forwardOffset);

        return exitPos;
    }

    getExitRotation() {
        if (!this.linkedPortal) return this.rotation;
        return this.linkedPortal.rotation;
    }
}

// ===== Level Definition System =====
class LevelDefinition {
    constructor(id, name, description, difficulty) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.difficulty = difficulty;
        this.rooms = [];
        this.portals = [];
        this.artifacts = [];
        this.startPosition = new THREE.Vector3(0, 1, 0);
        this.exitPosition = new THREE.Vector3(0, 1, 20);
    }
}

// ===== Level Manager =====
class LevelManager {
    constructor() {
        this.levels = this.createLevels();
        this.currentLevel = null;
        this.currentLevelIndex = 0;
    }

    createLevels() {
        const levels = [];

        // Level 1: Introduction - Simple portals
        const level1 = new LevelDefinition(1, 'Portal Basics', 'Learn to navigate through portals', 1);
        level1.rooms = [
            { position: new THREE.Vector3(0, 0, 0), size: new THREE.Vector3(10, 5, 10), color: 0x1a1a2e },
            { position: new THREE.Vector3(0, 0, 20), size: new THREE.Vector3(10, 5, 10), color: 0x1a1a2e },
        ];
        level1.portals = [
            { pos: new THREE.Vector3(0, 1.5, 8), rot: 0, link: 1, color: 0x667eea },
            { pos: new THREE.Vector3(0, 1.5, 12), rot: Math.PI, link: 0, color: 0x764ba2 }
        ];
        level1.startPosition = new THREE.Vector3(0, 1, -3);
        level1.exitPosition = new THREE.Vector3(0, 1, 23);
        levels.push(level1);

        // Level 2: Non-Euclidean Room - Room bigger on inside
        const level2 = new LevelDefinition(2, 'Impossible Room', 'Rooms larger inside than outside', 2);
        level2.rooms = [
            { position: new THREE.Vector3(0, 0, 0), size: new THREE.Vector3(8, 5, 8), color: 0x1a1a2e },
            { position: new THREE.Vector3(0, 0, 30), size: new THREE.Vector3(20, 5, 20), color: 0x16213e, nonEuclidean: true },
            { position: new THREE.Vector3(0, 0, 70), size: new THREE.Vector3(8, 5, 8), color: 0x1a1a2e },
        ];
        level2.portals = [
            { pos: new THREE.Vector3(0, 1.5, 6), rot: 0, link: 1, color: 0x667eea },
            { pos: new THREE.Vector3(0, 1.5, 20), rot: Math.PI, link: 0, color: 0x764ba2 },
            { pos: new THREE.Vector3(0, 1.5, 40), rot: 0, link: 3, color: 0x667eea },
            { pos: new THREE.Vector3(0, 1.5, 64), rot: Math.PI, link: 2, color: 0x764ba2 }
        ];
        level2.startPosition = new THREE.Vector3(0, 1, -3);
        level2.exitPosition = new THREE.Vector3(0, 1, 73);
        levels.push(level2);

        // Level 3: Warped Corridor - Visual Shepard tone effect
        const level3 = new LevelDefinition(3, 'Infinite Corridor', 'Experience endless ascension', 3);
        level3.rooms = [
            { position: new THREE.Vector3(0, 0, 0), size: new THREE.Vector3(8, 5, 8), color: 0x1a1a2e },
            { position: new THREE.Vector3(0, 0, 20), size: new THREE.Vector3(6, 5, 30), color: 0x0f3460, warped: true },
            { position: new THREE.Vector3(0, 0, 60), size: new THREE.Vector3(8, 5, 8), color: 0x1a1a2e },
        ];
        level3.portals = [
            { pos: new THREE.Vector3(0, 1.5, 6), rot: 0, link: 1, color: 0x667eea },
            { pos: new THREE.Vector3(0, 1.5, 14), rot: Math.PI, link: 0, color: 0x764ba2 },
            { pos: new THREE.Vector3(0, 1.5, 46), rot: 0, link: 3, color: 0x667eea },
            { pos: new THREE.Vector3(0, 1.5, 54), rot: Math.PI, link: 2, color: 0x764ba2 }
        ];
        level3.startPosition = new THREE.Vector3(0, 1, -3);
        level3.exitPosition = new THREE.Vector3(0, 1, 63);
        levels.push(level3);

        // Level 4: Portal Maze - Multiple interconnected portals
        const level4 = new LevelDefinition(4, 'Portal Network', 'Navigate a web of portals', 4);
        level4.rooms = [
            { position: new THREE.Vector3(0, 0, 0), size: new THREE.Vector3(15, 5, 15), color: 0x1a1a2e },
            { position: new THREE.Vector3(20, 0, 0), size: new THREE.Vector3(15, 5, 15), color: 0x16213e },
            { position: new THREE.Vector3(-20, 0, 0), size: new THREE.Vector3(15, 5, 15), color: 0x1a1a4e },
            { position: new THREE.Vector3(0, 0, 20), size: new THREE.Vector3(15, 5, 15), color: 0x2e1a1a },
        ];
        level4.portals = [
            { pos: new THREE.Vector3(6, 1.5, 0), rot: -Math.PI/2, link: 1, color: 0x667eea },
            { pos: new THREE.Vector3(14, 1.5, 0), rot: Math.PI/2, link: 0, color: 0x764ba2 },
            { pos: new THREE.Vector3(-6, 1.5, 0), rot: Math.PI/2, link: 3, color: 0xea6667 },
            { pos: new THREE.Vector3(-14, 1.5, 0), rot: -Math.PI/2, link: 2, color: 0xa2764b },
            { pos: new THREE.Vector3(0, 1.5, 6), rot: 0, link: 5, color: 0x67ea66 },
            { pos: new THREE.Vector3(0, 1.5, 14), rot: Math.PI, link: 4, color: 0x4ba276 }
        ];
        level4.startPosition = new THREE.Vector3(0, 1, -6);
        level4.exitPosition = new THREE.Vector3(0, 1, 26);
        level4.artifacts = [
            { position: new THREE.Vector3(20, 1, 6), collected: false },
            { position: new THREE.Vector3(-20, 1, -6), collected: false },
            { position: new THREE.Vector3(6, 1, 20), collected: false }
        ];
        levels.push(level4);

        // Level 5: Escher's Dream - Complex impossible geometry
        const level5 = new LevelDefinition(5, "Escher's Dream", 'Master impossible geometries', 5);
        level5.rooms = [
            { position: new THREE.Vector3(0, 0, 0), size: new THREE.Vector3(10, 5, 10), color: 0x1a1a2e },
            { position: new THREE.Vector3(0, 10, 20), size: new THREE.Vector3(10, 5, 10), color: 0x16213e, nonEuclidean: true },
            { position: new THREE.Vector3(0, -10, 40), size: new THREE.Vector3(10, 5, 10), color: 0x1a1a4e, warped: true },
            { position: new THREE.Vector3(0, 0, 60), size: new THREE.Vector3(15, 8, 15), color: 0x2e1a1a },
        ];
        level5.portals = [
            { pos: new THREE.Vector3(0, 1.5, 8), rot: 0, link: 1, color: 0x667eea },
            { pos: new THREE.Vector3(0, 11.5, 12), rot: Math.PI, link: 0, color: 0x764ba2 },
            { pos: new THREE.Vector3(0, 11.5, 28), rot: 0, link: 3, color: 0xea6667 },
            { pos: new THREE.Vector3(0, -8.5, 32), rot: Math.PI, link: 2, color: 0xa2764b },
            { pos: new THREE.Vector3(0, -8.5, 48), rot: 0, link: 5, color: 0x67ea66 },
            { pos: new THREE.Vector3(0, 1.5, 52), rot: Math.PI, link: 4, color: 0x4ba276 }
        ];
        level5.startPosition = new THREE.Vector3(0, 1, -4);
        level5.exitPosition = new THREE.Vector3(0, 1, 68);
        level5.artifacts = [
            { position: new THREE.Vector3(4, 11, 20), collected: false },
            { position: new THREE.Vector3(-4, -9, 40), collected: false },
            { position: new THREE.Vector3(0, 1, 60), collected: false }
        ];
        levels.push(level5);

        return levels;
    }

    getLevel(index) {
        return this.levels[index] || this.levels[0];
    }

    getTotalLevels() {
        return this.levels.length;
    }
}

// ===== Player Controller =====
class PlayerController {
    constructor(camera, scene) {
        this.camera = camera;
        this.scene = scene;
        this.velocity = new THREE.Vector3();
        this.direction = new THREE.Vector3();
        this.rotation = new THREE.Euler(0, 0, 0, 'YXZ');

        this.moveForward = false;
        this.moveBackward = false;
        this.moveLeft = false;
        this.moveRight = false;
        this.sprint = false;
        this.canJump = false;

        this.isLocked = false;
        this.lastStepTime = 0;

        this.raycaster = new THREE.Raycaster();
        this.nearbyPortal = null;
        this.nearbyArtifact = null;

        this.setupControls();
    }

    setupControls() {
        document.addEventListener('keydown', (e) => {
            switch (e.code) {
                case 'KeyW': this.moveForward = true; break;
                case 'KeyS': this.moveBackward = true; break;
                case 'KeyA': this.moveLeft = true; break;
                case 'KeyD': this.moveRight = true; break;
                case 'ShiftLeft': this.sprint = true; break;
            }
        });

        document.addEventListener('keyup', (e) => {
            switch (e.code) {
                case 'KeyW': this.moveForward = false; break;
                case 'KeyS': this.moveBackward = false; break;
                case 'KeyA': this.moveLeft = false; break;
                case 'KeyD': this.moveRight = false; break;
                case 'ShiftLeft': this.sprint = false; break;
            }
        });

        document.addEventListener('mousemove', (e) => {
            if (!this.isLocked) return;

            const movementX = e.movementX || 0;
            const movementY = e.movementY || 0;

            this.rotation.y -= movementX * 0.002 * CONFIG.controls.mouseSensitivity;
            this.rotation.x -= movementY * 0.002 * CONFIG.controls.mouseSensitivity * (CONFIG.controls.invertY ? -1 : 1);

            this.rotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, this.rotation.x));
        });
    }

    update(deltaTime, portals, artifacts, audioManager) {
        if (!this.isLocked) return;

        // Update camera rotation
        this.camera.rotation.copy(this.rotation);

        // Calculate movement direction
        this.direction.z = Number(this.moveForward) - Number(this.moveBackward);
        this.direction.x = Number(this.moveRight) - Number(this.moveLeft);
        this.direction.normalize();

        // Apply movement
        const speed = CONFIG.controls.moveSpeed * (this.sprint ? CONFIG.controls.sprintMultiplier : 1);

        if (this.moveForward || this.moveBackward) {
            this.velocity.z = -this.direction.z * speed * deltaTime;
        } else {
            this.velocity.z *= 0.9;
        }

        if (this.moveLeft || this.moveRight) {
            this.velocity.x = -this.direction.x * speed * deltaTime;
        } else {
            this.velocity.x *= 0.9;
        }

        // Apply velocity
        const movement = this.velocity.clone();
        movement.applyEuler(new THREE.Euler(0, this.rotation.y, 0));
        this.camera.position.add(movement);

        // Play footstep sounds
        if ((this.moveForward || this.moveBackward || this.moveLeft || this.moveRight) &&
            Date.now() - this.lastStepTime > (this.sprint ? 300 : 500)) {
            audioManager.playSound('step');
            this.lastStepTime = Date.now();
        }

        // Check for portal collisions
        this.checkPortalTeleport(portals, audioManager);

        // Check for nearby interactables
        this.checkNearbyObjects(portals, artifacts);
    }

    checkPortalTeleport(portals, audioManager) {
        portals.forEach(portal => {
            if (!portal.linkedPortal) return;

            const distance = this.camera.position.distanceTo(portal.position);
            if (distance < 1.5) {
                // Teleport through portal
                const exitPos = portal.getExitPosition();
                const exitRot = portal.getExitRotation();

                this.camera.position.copy(exitPos);
                this.rotation.y = exitRot;

                audioManager.playSound('portal');
            }
        });
    }

    checkNearbyObjects(portals, artifacts) {
        this.raycaster.setFromCamera(new THREE.Vector2(0, 0), this.camera);

        // Check portals
        this.nearbyPortal = null;
        portals.forEach(portal => {
            const distance = this.camera.position.distanceTo(portal.position);
            if (distance < 3) {
                this.nearbyPortal = portal;
            }
        });

        // Check artifacts
        this.nearbyArtifact = null;
        artifacts.forEach(artifact => {
            if (artifact.collected) return;
            const distance = this.camera.position.distanceTo(artifact.position);
            if (distance < 2) {
                this.nearbyArtifact = artifact;
            }
        });
    }

    lock() {
        this.isLocked = true;
    }

    unlock() {
        this.isLocked = false;
    }

    setPosition(position) {
        this.camera.position.copy(position);
    }

    setRotation(y) {
        this.rotation.y = y;
    }
}

// ===== Main Game Engine =====
class NonEuclideanMaze {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.player = null;
        this.audioManager = new AudioManager();
        this.particleSystem = null;
        this.levelManager = new LevelManager();

        this.portals = [];
        this.artifacts = [];
        this.rooms = [];

        this.clock = new THREE.Clock();
        this.isPlaying = false;
        this.isPaused = false;
        this.startTime = 0;
        this.currentLevelIndex = 0;

        this.artifactsCollected = 0;
        this.totalArtifacts = 0;

        this.canvas = document.getElementById('game-canvas');
    }

    async init() {
        await this.audioManager.init();
        this.setupRenderer();
        this.setupScene();
        this.setupLights();
        this.setupPlayer();
        this.particleSystem = new ParticleSystem(this.scene);

        this.setupEventListeners();

        // Start render loop
        this.animate();
    }

    setupRenderer() {
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            antialias: CONFIG.graphics.antialias
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.shadowMap.enabled = CONFIG.graphics.shadows;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    setupScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x050510);
        this.scene.fog = new THREE.Fog(0x050510, 10, 50);
    }

    setupLights() {
        // Ambient light
        const ambient = new THREE.AmbientLight(0x404060, 0.4);
        this.scene.add(ambient);

        // Directional light
        const directional = new THREE.DirectionalLight(0x667eea, 0.6);
        directional.position.set(5, 10, 5);
        directional.castShadow = CONFIG.graphics.shadows;
        this.scene.add(directional);
    }

    setupPlayer() {
        this.camera = new THREE.PerspectiveCamera(
            CONFIG.graphics.fov,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camera.position.set(0, 1.6, 5);

        this.player = new PlayerController(this.camera, this.scene);
    }

    setupEventListeners() {
        window.addEventListener('resize', () => this.onWindowResize());

        // Pointer lock for FPS controls
        this.canvas.addEventListener('click', () => {
            if (this.isPlaying && !this.isPaused) {
                this.canvas.requestPointerLock();
            }
        });

        document.addEventListener('pointerlockchange', () => {
            if (document.pointerLockElement === this.canvas) {
                this.player.lock();
            } else {
                this.player.unlock();
            }
        });

        // Game controls
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Escape' && this.isPlaying) {
                this.togglePause();
            }
            if (e.code === 'Tab' && this.isPlaying) {
                e.preventDefault();
                this.toggleMap();
            }
            if (e.code === 'KeyE' && this.isPlaying) {
                this.interact();
            }
        });
    }

    loadLevel(levelIndex) {
        this.clearLevel();

        const level = this.levelManager.getLevel(levelIndex);
        this.currentLevelIndex = levelIndex;

        // Create rooms
        level.rooms.forEach(roomData => {
            this.createRoom(roomData);
        });

        // Create portals
        const portalObjects = [];
        level.portals.forEach(portalData => {
            const portal = new Portal(
                portalData.pos,
                portalData.rot,
                null,
                portalData.color
            );
            portal.create(this.scene);
            portalObjects.push(portal);

            // Create portal particles
            this.particleSystem.createPortalParticles(portalData.pos, portalData.color);
        });

        // Link portals
        level.portals.forEach((portalData, index) => {
            if (portalData.link !== undefined) {
                portalObjects[index].linkedPortal = portalObjects[portalData.link];
            }
        });

        this.portals = portalObjects;

        // Create artifacts
        this.artifacts = [];
        if (level.artifacts) {
            level.artifacts.forEach(artifactData => {
                this.createArtifact(artifactData.position);
            });
            this.totalArtifacts = level.artifacts.length;
        } else {
            this.totalArtifacts = 0;
        }
        this.artifactsCollected = 0;

        // Create exit
        this.createExit(level.exitPosition);

        // Set player position
        this.player.setPosition(level.startPosition);
        this.player.setRotation(0);

        // Update HUD
        this.updateHUD();
    }

    createRoom(roomData) {
        const { position, size, color, nonEuclidean, warped } = roomData;

        // Floor
        const floorGeometry = new THREE.PlaneGeometry(size.x, size.z);
        const floorMaterial = new THREE.MeshStandardMaterial({
            color: color,
            roughness: 0.8,
            metalness: 0.2
        });
        const floor = new THREE.Mesh(floorGeometry, floorMaterial);
        floor.rotation.x = -Math.PI / 2;
        floor.position.set(position.x, position.y, position.z);
        floor.receiveShadow = true;
        this.scene.add(floor);
        this.rooms.push(floor);

        // Walls
        const wallHeight = size.y;
        const wallMaterial = new THREE.MeshStandardMaterial({
            color: color * 0.8,
            roughness: 0.9,
            metalness: 0.1
        });

        // Add grid pattern for non-Euclidean effect
        if (nonEuclidean || warped) {
            const gridHelper = new THREE.GridHelper(size.x, 10, 0x667eea, 0x667eea);
            gridHelper.position.set(position.x, position.y + 0.01, position.z);
            gridHelper.material.opacity = 0.2;
            gridHelper.material.transparent = true;
            this.scene.add(gridHelper);
            this.rooms.push(gridHelper);
        }

        // Create walls (4 sides)
        const walls = [
            { pos: [0, wallHeight/2, size.z/2], rot: [0, 0, 0], dim: [size.x, wallHeight] },
            { pos: [0, wallHeight/2, -size.z/2], rot: [0, Math.PI, 0], dim: [size.x, wallHeight] },
            { pos: [size.x/2, wallHeight/2, 0], rot: [0, Math.PI/2, 0], dim: [size.z, wallHeight] },
            { pos: [-size.x/2, wallHeight/2, 0], rot: [0, -Math.PI/2, 0], dim: [size.z, wallHeight] }
        ];

        walls.forEach(wall => {
            const wallGeometry = new THREE.PlaneGeometry(wall.dim[0], wall.dim[1]);
            const wallMesh = new THREE.Mesh(wallGeometry, wallMaterial);
            wallMesh.position.set(
                position.x + wall.pos[0],
                position.y + wall.pos[1],
                position.z + wall.pos[2]
            );
            wallMesh.rotation.set(wall.rot[0], wall.rot[1], wall.rot[2]);
            wallMesh.receiveShadow = true;
            this.scene.add(wallMesh);
            this.rooms.push(wallMesh);
        });

        // Ceiling
        const ceilingGeometry = new THREE.PlaneGeometry(size.x, size.z);
        const ceilingMaterial = new THREE.MeshStandardMaterial({
            color: color * 0.5,
            roughness: 0.9
        });
        const ceiling = new THREE.Mesh(ceilingGeometry, ceilingMaterial);
        ceiling.rotation.x = Math.PI / 2;
        ceiling.position.set(position.x, position.y + wallHeight, position.z);
        this.scene.add(ceiling);
        this.rooms.push(ceiling);

        // Add point lights for warped rooms
        if (warped) {
            const light = new THREE.PointLight(0x667eea, 1, 20);
            light.position.set(position.x, position.y + wallHeight - 1, position.z);
            this.scene.add(light);
            this.rooms.push(light);
        }
    }

    createArtifact(position) {
        const geometry = new THREE.OctahedronGeometry(0.3);
        const material = new THREE.MeshStandardMaterial({
            color: 0xffd700,
            emissive: 0xffd700,
            emissiveIntensity: 0.5,
            metalness: 0.8,
            roughness: 0.2
        });

        const artifact = new THREE.Mesh(geometry, material);
        artifact.position.copy(position);
        this.scene.add(artifact);

        const artifactData = {
            mesh: artifact,
            position: position,
            collected: false,
            rotationSpeed: 1 + Math.random()
        };

        this.artifacts.push(artifactData);

        // Add glow light
        const light = new THREE.PointLight(0xffd700, 0.5, 5);
        light.position.copy(position);
        this.scene.add(light);
        artifactData.light = light;
    }

    createExit(position) {
        const geometry = new THREE.CylinderGeometry(1.5, 1.5, 0.2, 32);
        const material = new THREE.MeshStandardMaterial({
            color: 0x4ade80,
            emissive: 0x4ade80,
            emissiveIntensity: 0.7,
            metalness: 0.8,
            roughness: 0.2,
            transparent: true,
            opacity: 0.8
        });

        const exit = new THREE.Mesh(geometry, material);
        exit.position.copy(position);
        exit.position.y = 0.1;
        exit.userData.isExit = true;
        this.scene.add(exit);
        this.rooms.push(exit);

        // Add light
        const light = new THREE.PointLight(0x4ade80, 1, 10);
        light.position.copy(position);
        light.position.y = 2;
        this.scene.add(light);
        this.rooms.push(light);

        this.exitMesh = exit;
    }

    clearLevel() {
        // Remove all rooms
        this.rooms.forEach(room => {
            this.scene.remove(room);
            if (room.geometry) room.geometry.dispose();
            if (room.material) room.material.dispose();
        });
        this.rooms = [];

        // Remove all portals
        this.portals.forEach(portal => {
            if (portal.mesh) {
                this.scene.remove(portal.mesh);
                portal.mesh.geometry.dispose();
                portal.mesh.material.dispose();
            }
            if (portal.frame) {
                this.scene.remove(portal.frame);
                portal.frame.geometry.dispose();
                portal.frame.material.dispose();
            }
        });
        this.portals = [];

        // Remove all artifacts
        this.artifacts.forEach(artifact => {
            this.scene.remove(artifact.mesh);
            artifact.mesh.geometry.dispose();
            artifact.mesh.material.dispose();
            if (artifact.light) this.scene.remove(artifact.light);
        });
        this.artifacts = [];

        // Clear particles
        this.particleSystem.clear();

        this.exitMesh = null;
    }

    startGame(levelIndex = 0) {
        this.isPlaying = true;
        this.isPaused = false;
        this.startTime = Date.now();

        this.loadLevel(levelIndex);

        document.getElementById('game-container').classList.remove('hidden');
        document.getElementById('game-hud').classList.remove('hidden');

        this.audioManager.startAmbient();

        this.canvas.requestPointerLock();
    }

    stopGame() {
        this.isPlaying = false;
        this.clearLevel();

        document.getElementById('game-container').classList.add('hidden');
        document.getElementById('game-hud').classList.add('hidden');

        if (document.pointerLockElement) {
            document.exitPointerLock();
        }
    }

    togglePause() {
        this.isPaused = !this.isPaused;

        if (this.isPaused) {
            document.getElementById('pause-menu').classList.remove('hidden');
            if (document.pointerLockElement) {
                document.exitPointerLock();
            }
        } else {
            document.getElementById('pause-menu').classList.add('hidden');
            this.canvas.requestPointerLock();
        }
    }

    toggleMap() {
        const mapOverlay = document.getElementById('map-overlay');
        const isHidden = mapOverlay.classList.contains('hidden');

        if (isHidden) {
            mapOverlay.classList.remove('hidden');
            this.drawMap();
            if (document.pointerLockElement) {
                document.exitPointerLock();
            }
        } else {
            mapOverlay.classList.add('hidden');
            this.canvas.requestPointerLock();
        }
    }

    drawMap() {
        const canvas = document.getElementById('map-canvas');
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = '#0f0f23';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const scale = 5;
        const offsetX = canvas.width / 2;
        const offsetY = canvas.height / 2;

        // Draw rooms
        ctx.strokeStyle = '#667eea';
        ctx.lineWidth = 2;
        this.rooms.forEach(room => {
            if (room.geometry && room.geometry.type === 'PlaneGeometry') {
                const x = offsetX + room.position.x * scale;
                const y = offsetY + room.position.z * scale;
                ctx.strokeRect(x - 20, y - 20, 40, 40);
            }
        });

        // Draw portals
        this.portals.forEach(portal => {
            const x = offsetX + portal.position.x * scale;
            const y = offsetY + portal.position.z * scale;

            ctx.fillStyle = `#${portal.color.toString(16).padStart(6, '0')}`;
            ctx.beginPath();
            ctx.arc(x, y, 5, 0, Math.PI * 2);
            ctx.fill();
        });

        // Draw player
        const playerX = offsetX + this.camera.position.x * scale;
        const playerY = offsetY + this.camera.position.z * scale;

        ctx.fillStyle = '#4ade80';
        ctx.beginPath();
        ctx.arc(playerX, playerY, 8, 0, Math.PI * 2);
        ctx.fill();

        // Draw direction indicator
        ctx.strokeStyle = '#4ade80';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(playerX, playerY);
        ctx.lineTo(
            playerX + Math.sin(this.player.rotation.y) * 15,
            playerY + Math.cos(this.player.rotation.y) * 15
        );
        ctx.stroke();
    }

    interact() {
        if (this.player.nearbyArtifact && !this.player.nearbyArtifact.collected) {
            this.collectArtifact(this.player.nearbyArtifact);
        }
    }

    collectArtifact(artifact) {
        artifact.collected = true;
        this.artifactsCollected++;

        this.scene.remove(artifact.mesh);
        if (artifact.light) this.scene.remove(artifact.light);

        this.audioManager.playSound('interact');
        this.updateHUD();
    }

    checkLevelComplete() {
        if (!this.exitMesh) return;

        const distance = this.camera.position.distanceTo(this.exitMesh.position);
        if (distance < 2) {
            this.completeLevel();
        }
    }

    completeLevel() {
        this.isPlaying = false;

        const elapsedTime = Math.floor((Date.now() - this.startTime) / 1000);
        const minutes = Math.floor(elapsedTime / 60);
        const seconds = elapsedTime % 60;

        document.getElementById('completion-time').textContent =
            `${minutes}:${seconds.toString().padStart(2, '0')}`;
        document.getElementById('completion-artifacts').textContent =
            `${this.artifactsCollected}/${this.totalArtifacts}`;

        document.getElementById('level-complete').classList.remove('hidden');

        this.audioManager.playSound('complete');

        if (document.pointerLockElement) {
            document.exitPointerLock();
        }
    }

    nextLevel() {
        document.getElementById('level-complete').classList.add('hidden');

        if (this.currentLevelIndex < this.levelManager.getTotalLevels() - 1) {
            this.startGame(this.currentLevelIndex + 1);
        } else {
            // All levels complete
            alert('Congratulations! You have completed all levels!');
            this.returnToMenu();
        }
    }

    restartLevel() {
        document.getElementById('level-complete').classList.add('hidden');
        this.startGame(this.currentLevelIndex);
    }

    returnToMenu() {
        this.stopGame();
        document.getElementById('main-menu').classList.add('active');
    }

    updateHUD() {
        document.getElementById('current-level').textContent = this.currentLevelIndex + 1;
        document.getElementById('artifacts-count').textContent =
            `${this.artifactsCollected}/${this.totalArtifacts}`;

        // Show interaction prompt
        const prompt = document.getElementById('interaction-prompt');
        if (this.player && this.player.nearbyArtifact && !this.player.nearbyArtifact.collected) {
            prompt.classList.add('visible');
        } else {
            prompt.classList.remove('visible');
        }
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        if (this.isPlaying && !this.isPaused) {
            const deltaTime = this.clock.getDelta();

            // Update player
            this.player.update(deltaTime, this.portals, this.artifacts, this.audioManager);

            // Update portals
            this.portals.forEach(portal => portal.update(deltaTime));

            // Update artifacts
            this.artifacts.forEach(artifact => {
                if (!artifact.collected) {
                    artifact.mesh.rotation.y += deltaTime * artifact.rotationSpeed;
                    artifact.mesh.position.y = artifact.position.y + Math.sin(Date.now() * 0.002) * 0.2;
                }
            });

            // Update particles
            this.particleSystem.update(deltaTime);

            // Update exit animation
            if (this.exitMesh) {
                this.exitMesh.rotation.y += deltaTime;
            }

            // Check level completion
            this.checkLevelComplete();

            // Update HUD
            this.updateHUD();
        }

        this.renderer.render(this.scene, this.camera);
    }
}

// ===== UI Manager =====
class UIManager {
    constructor(game) {
        this.game = game;
        this.setupMenus();
    }

    setupMenus() {
        // Main Menu
        document.getElementById('start-game').addEventListener('click', () => {
            this.hideAllScreens();
            this.game.startGame(0);
        });

        document.getElementById('level-select').addEventListener('click', () => {
            this.showLevelSelect();
        });

        document.getElementById('settings-btn').addEventListener('click', () => {
            this.showSettings();
        });

        document.getElementById('instructions-btn').addEventListener('click', () => {
            this.showInstructions();
        });

        // Level Select
        document.getElementById('close-level-select').addEventListener('click', () => {
            document.getElementById('level-select-screen').classList.remove('active');
            document.getElementById('main-menu').classList.add('active');
        });

        // Settings
        document.getElementById('close-settings').addEventListener('click', () => {
            document.getElementById('settings-screen').classList.remove('active');
            document.getElementById('main-menu').classList.add('active');
        });

        this.setupSettingsControls();

        // Instructions
        document.getElementById('close-instructions').addEventListener('click', () => {
            document.getElementById('instructions-screen').classList.remove('active');
            document.getElementById('main-menu').classList.add('active');
        });

        // Pause Menu
        document.getElementById('resume-btn').addEventListener('click', () => {
            this.game.togglePause();
        });

        document.getElementById('restart-btn').addEventListener('click', () => {
            this.game.togglePause();
            this.game.startGame(this.game.currentLevelIndex);
        });

        document.getElementById('pause-settings-btn').addEventListener('click', () => {
            document.getElementById('pause-menu').classList.add('hidden');
            this.showSettings();
        });

        document.getElementById('exit-btn').addEventListener('click', () => {
            this.game.stopGame();
            document.getElementById('pause-menu').classList.add('hidden');
            this.hideAllScreens();
            document.getElementById('main-menu').classList.add('active');
        });

        // HUD Controls
        document.getElementById('map-btn').addEventListener('click', () => {
            this.game.toggleMap();
        });

        document.getElementById('pause-btn').addEventListener('click', () => {
            this.game.togglePause();
        });

        document.getElementById('close-map').addEventListener('click', () => {
            this.game.toggleMap();
        });

        // Level Complete
        document.getElementById('next-level-btn').addEventListener('click', () => {
            this.game.nextLevel();
        });

        document.getElementById('replay-btn').addEventListener('click', () => {
            this.game.restartLevel();
        });

        document.getElementById('complete-menu-btn').addEventListener('click', () => {
            document.getElementById('level-complete').classList.add('hidden');
            this.game.returnToMenu();
        });
    }

    setupSettingsControls() {
        // Quality
        const qualitySelect = document.getElementById('quality-select');
        qualitySelect.addEventListener('change', (e) => {
            CONFIG.graphics.quality = e.target.value;
            this.applyGraphicsSettings();
        });

        // FOV
        const fovSlider = document.getElementById('fov-slider');
        const fovValue = document.getElementById('fov-value');
        fovSlider.addEventListener('input', (e) => {
            CONFIG.graphics.fov = parseInt(e.target.value);
            fovValue.textContent = `${CONFIG.graphics.fov}°`;
            if (this.game.camera) {
                this.game.camera.fov = CONFIG.graphics.fov;
                this.game.camera.updateProjectionMatrix();
            }
        });

        // Effects
        document.getElementById('effects-toggle').addEventListener('change', (e) => {
            CONFIG.graphics.effects = e.target.checked;
        });

        document.getElementById('particles-toggle').addEventListener('change', (e) => {
            CONFIG.graphics.particles = e.target.checked;
        });

        // Audio
        const masterVolume = document.getElementById('master-volume');
        const masterVolumeValue = document.getElementById('master-volume-value');
        masterVolume.addEventListener('input', (e) => {
            CONFIG.audio.masterVolume = parseInt(e.target.value) / 100;
            masterVolumeValue.textContent = `${e.target.value}%`;
        });

        const musicVolume = document.getElementById('music-volume');
        const musicVolumeValue = document.getElementById('music-volume-value');
        musicVolume.addEventListener('input', (e) => {
            CONFIG.audio.musicVolume = parseInt(e.target.value) / 100;
            musicVolumeValue.textContent = `${e.target.value}%`;
        });

        const sfxVolume = document.getElementById('sfx-volume');
        const sfxVolumeValue = document.getElementById('sfx-volume-value');
        sfxVolume.addEventListener('input', (e) => {
            CONFIG.audio.sfxVolume = parseInt(e.target.value) / 100;
            sfxVolumeValue.textContent = `${e.target.value}%`;
        });

        // Controls
        const sensitivitySlider = document.getElementById('mouse-sensitivity');
        const sensitivityValue = document.getElementById('sensitivity-value');
        sensitivitySlider.addEventListener('input', (e) => {
            CONFIG.controls.mouseSensitivity = parseFloat(e.target.value);
            sensitivityValue.textContent = parseFloat(e.target.value).toFixed(1);
        });

        document.getElementById('invert-y').addEventListener('change', (e) => {
            CONFIG.controls.invertY = e.target.checked;
        });
    }

    applyGraphicsSettings() {
        const qualitySettings = {
            low: { shadows: false, antialias: false, particleCount: 50 },
            medium: { shadows: true, antialias: true, particleCount: 100 },
            high: { shadows: true, antialias: true, particleCount: 200 },
            ultra: { shadows: true, antialias: true, particleCount: 300 }
        };

        const settings = qualitySettings[CONFIG.graphics.quality];
        CONFIG.graphics.shadows = settings.shadows;
        CONFIG.graphics.antialias = settings.antialias;

        if (this.game.renderer) {
            this.game.renderer.shadowMap.enabled = settings.shadows;
        }
    }

    showLevelSelect() {
        this.hideAllScreens();
        document.getElementById('level-select-screen').classList.add('active');
        this.populateLevelSelect();
    }

    populateLevelSelect() {
        const levelGrid = document.getElementById('level-grid');
        levelGrid.innerHTML = '';

        const totalLevels = this.game.levelManager.getTotalLevels();

        for (let i = 0; i < totalLevels; i++) {
            const level = this.game.levelManager.getLevel(i);
            const levelCard = document.createElement('div');
            levelCard.className = 'level-card';

            levelCard.innerHTML = `
                <div class="level-number">Level ${level.id}</div>
                <div class="level-name">${level.name}</div>
                <div class="level-desc">${level.description}</div>
                <div class="level-stars">${'★'.repeat(level.difficulty)}${'☆'.repeat(5 - level.difficulty)}</div>
            `;

            levelCard.addEventListener('click', () => {
                this.hideAllScreens();
                this.game.startGame(i);
            });

            levelGrid.appendChild(levelCard);
        }
    }

    showSettings() {
        this.hideAllScreens();
        document.getElementById('settings-screen').classList.add('active');
    }

    showInstructions() {
        this.hideAllScreens();
        document.getElementById('instructions-screen').classList.add('active');
    }

    hideAllScreens() {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
    }
}

// ===== Application Initialization =====
let game;
let uiManager;

window.addEventListener('DOMContentLoaded', async () => {
    // Simulate loading
    const loadingProgress = document.getElementById('loading-progress');
    const loadingText = document.getElementById('loading-text');

    const loadingSteps = [
        { progress: 20, text: 'Loading geometry engine...' },
        { progress: 40, text: 'Generating non-Euclidean spaces...' },
        { progress: 60, text: 'Initializing portal network...' },
        { progress: 80, text: 'Warping reality...' },
        { progress: 100, text: 'Ready!' }
    ];

    for (const step of loadingSteps) {
        await new Promise(resolve => setTimeout(resolve, 500));
        loadingProgress.style.width = `${step.progress}%`;
        loadingText.textContent = step.progress;
    }

    // Initialize game
    game = new NonEuclideanMaze();
    await game.init();

    // Initialize UI
    uiManager = new UIManager(game);

    // Hide loading screen and show main menu
    await new Promise(resolve => setTimeout(resolve, 500));
    document.getElementById('loading-screen').style.opacity = '0';
    setTimeout(() => {
        document.getElementById('loading-screen').classList.remove('active');
        document.getElementById('main-menu').classList.add('active');
    }, 500);
});

// Handle page visibility for performance
document.addEventListener('visibilitychange', () => {
    if (document.hidden && game && game.isPlaying && !game.isPaused) {
        game.togglePause();
    }
});
