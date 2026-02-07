/**
 * K-Means 3D Visualization
 */

const container = document.getElementById('canvas-container');

// Scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a0a12);

// Camera
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 20;

// Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
container.appendChild(renderer.domElement);

const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.autoRotate = true;

// Lights
scene.add(new THREE.AmbientLight(0xffffff, 0.5));
const light = new THREE.PointLight(0xffffff, 1);
light.position.set(10, 10, 10);
scene.add(light);

// Data Generation
const clusterCount = 3;
const pointsPerCluster = 50;
const centers = [
    new THREE.Vector3(5, 5, 0),
    new THREE.Vector3(-5, -5, 0),
    new THREE.Vector3(5, -5, 5)
];
const colors = [0xff0000, 0x00ff00, 0x0000ff];

// Create Centroids
centers.forEach((center, i) => {
    const geo = new THREE.IcosahedronGeometry(1, 0);
    const mat = new THREE.MeshStandardMaterial({ color: colors[i], wireframe: true });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(center);
    scene.add(mesh);
});

// Create Points
centers.forEach((center, i) => {
    const geo = new THREE.SphereGeometry(0.2, 8, 8);
    const mat = new THREE.MeshBasicMaterial({ color: colors[i] });

    for (let j = 0; j < pointsPerCluster; j++) {
        const mesh = new THREE.Mesh(geo, mat);
        // Random spread around center
        mesh.position.set(
            center.x + (Math.random() - 0.5) * 6,
            center.y + (Math.random() - 0.5) * 6,
            center.z + (Math.random() - 0.5) * 6
        );
        scene.add(mesh);
    }
});

function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
}

animate();

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
