/**
 * Dashboard - Unlocked Models Gallery
 * Renders interactive 3D rewards based on user progress.
 */

document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('model-showcase');
    if (!container) return;

    // Setup Scene
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, container.clientWidth / container.clientHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });

    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    // Light
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(5, 5, 5);
    scene.add(dirLight);

    // Models Collection (Procedural for now)
    const models = [];

    // 1. Python Snake (Abstract Twisted Torus)
    const geo1 = new THREE.TorusKnotGeometry(0.8, 0.3, 100, 16);
    const mat1 = new THREE.MeshStandardMaterial({ color: 0xf1c40f, roughness: 0.3, metalness: 0.8 });
    const trophy = new THREE.Mesh(geo1, mat1);
    scene.add(trophy);

    // Floating Particles around it
    const particlesGeo = new THREE.BufferGeometry();
    const particleCount = 50;
    const pos = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i++) {
        pos[i] = (Math.random() - 0.5) * 5;
    }

    particlesGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const particlesMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.05, transparent: true, opacity: 0.6 });
    const particles = new THREE.Points(particlesGeo, particlesMat);
    scene.add(particles);

    camera.position.z = 4;

    // Interaction
    let mouseX = 0;
    let mouseY = 0;

    container.addEventListener('mousemove', (e) => {
        const rect = container.getBoundingClientRect();
        mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        mouseY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    });

    function animate() {
        requestAnimationFrame(animate);

        // Rotate Trophy
        trophy.rotation.y += 0.01;
        trophy.rotation.x += 0.005;

        // Mouse Influence
        trophy.rotation.y += mouseX * 0.05;
        trophy.rotation.x += -mouseY * 0.05;

        // Particles Float
        particles.rotation.y -= 0.002;

        renderer.render(scene, camera);
    }

    animate();

    // Responsive
    new ResizeObserver(() => {
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
    }).observe(container);
});
