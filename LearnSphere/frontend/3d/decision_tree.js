/**
 * Decision Tree 3D Visualization
 */

const container = document.getElementById('canvas-container');

// Scene Setup
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a0a12);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 5, 10);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
container.appendChild(renderer.domElement);

const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);
const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
dirLight.position.set(5, 10, 5);
scene.add(dirLight);

// Tree Structure Data
const treeData = {
    position: { x: 0, y: 4, z: 0 },
    label: "Root",
    children: [
        {
            position: { x: -3, y: 2, z: 0 },
            label: "True",
            color: 0x2ecc71,
            children: [
                { position: { x: -4.5, y: 0, z: 0 }, label: "Leaf A", color: 0x27ae60 },
                { position: { x: -1.5, y: 0, z: 0 }, label: "Leaf B", color: 0x27ae60 }
            ]
        },
        {
            position: { x: 3, y: 2, z: 0 },
            label: "False",
            color: 0xe74c3c,
            children: [
                { position: { x: 1.5, y: 0, z: 0 }, label: "Leaf C", color: 0xc0392b },
                { position: { x: 4.5, y: 0, z: 0 }, label: "Leaf D", color: 0xc0392b }
            ]
        }
    ]
};

const nodeGeometry = new THREE.BoxGeometry(1, 1, 1);
const nodeMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff });
const lineMaterial = new THREE.LineBasicMaterial({ color: 0xaaaaaa });

function createTree(data, parentPos) {
    // Create Node
    const geometry = data.children ? new THREE.SphereGeometry(0.6, 32, 32) : new THREE.BoxGeometry(0.8, 0.8, 0.8);
    const material = nodeMaterial.clone();
    if (data.color) material.color.setHex(data.color);

    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(data.position.x, data.position.y, data.position.z);

    // Animation: Pop in
    mesh.scale.set(0, 0, 0);
    gsap.to(mesh.scale, { x: 1, y: 1, z: 1, duration: 1, ease: "back.out(1.7)" });

    scene.add(mesh);

    // Connection to Parent
    if (parentPos) {
        const points = [new THREE.Vector3(parentPos.x, parentPos.y, parentPos.z), mesh.position];
        const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
        const line = new THREE.Line(lineGeo, lineMaterial);
        scene.add(line);
    }

    // Children
    if (data.children) {
        data.children.forEach(child => createTree(child, data.position));
    }
}

createTree(treeData, null);

// Animation Loop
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
