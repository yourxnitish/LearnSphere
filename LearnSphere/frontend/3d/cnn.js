/**
 * CNN 3D Visualization
 * Visualizes layers as 3D blocks (Feature Maps)
 */

const container = document.getElementById('canvas-container');

// Scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a0a12);

// Camera
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(5, 5, 20);

// Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
container.appendChild(renderer.domElement);

const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

// Lights
scene.add(new THREE.AmbientLight(0xffffff, 0.5));
const light = new THREE.DirectionalLight(0xffffff, 1);
light.position.set(5, 10, 7);
scene.add(light);

// Layer Data
const layers = [
    { name: "Input", width: 4, height: 4, depth: 0.2, color: 0x3498db, x: -10 },
    { name: "Conv1", width: 3.5, height: 3.5, depth: 1, color: 0xe74c3c, x: -5 },
    { name: "Pool1", width: 2, height: 2, depth: 1, color: 0xf1c40f, x: 0 },
    { name: "Conv2", width: 1.5, height: 1.5, depth: 2, color: 0xe74c3c, x: 4 },
    { name: "FC", width: 0.5, height: 4, depth: 0.5, color: 0x9b59b6, x: 8 },
    { name: "Output", width: 0.5, height: 2, depth: 0.5, color: 0x2ecc71, x: 10 }
];

layers.forEach((layer, i) => {
    const geometry = new THREE.BoxGeometry(layer.width, layer.height, layer.depth);
    const material = new THREE.MeshStandardMaterial({
        color: layer.color,
        transparent: true,
        opacity: 0.8
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(layer.x, 0, 0);
    scene.add(mesh);

    // Edges
    const edges = new THREE.EdgesGeometry(geometry);
    const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0xffffff }));
    mesh.add(line);

    // Connector Lines (simplified)
    if (i < layers.length - 1) {
        const nextLayer = layers[i + 1];
        const lineGeo = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(layer.x, 0, 0),
            new THREE.Vector3(nextLayer.x, 0, 0)
        ]);
        const connector = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: 0x555555 }));
        scene.add(connector);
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
