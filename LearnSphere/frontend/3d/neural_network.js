/**
 * Neural Network 3D Visualization
 * Visualizes a simple fully connected network (Input -> Hidden -> Output)
 */

const container = document.getElementById('canvas-container');

// Scene Setup
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a0a12);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 15;
camera.position.y = 2;

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
container.appendChild(renderer.domElement);

// Controls
const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);
const pointLight = new THREE.PointLight(0xffffff, 1);
pointLight.position.set(10, 10, 10);
scene.add(pointLight);

// Neural Network Structure
const layers = [4, 6, 6, 3]; // Nodes per layer
const layerDistance = 4;
const nodeDistance = 1.5;
const nodes = [];
const connections = [];

const nodeGeometry = new THREE.SphereGeometry(0.4, 32, 32);
const nodeMaterial = new THREE.MeshStandardMaterial({ color: 0x00cec9, emissive: 0x00cec9, emissiveIntensity: 0.2 });
const connectionMaterial = new THREE.LineBasicMaterial({ color: 0x6c5ce7, transparent: true, opacity: 0.3 });

function createNetwork() {
    // Create Nodes
    layers.forEach((nodeCount, layerIndex) => {
        const layerNodes = [];
        const x = (layerIndex - (layers.length - 1) / 2) * layerDistance;

        for (let i = 0; i < nodeCount; i++) {
            const y = (i - (nodeCount - 1) / 2) * nodeDistance;

            const node = new THREE.Mesh(nodeGeometry, nodeMaterial.clone());
            node.position.set(x, y, 0);
            scene.add(node);
            layerNodes.push(node);

            // Interaction Data
            node.userData = { type: 'node', layer: layerIndex, index: i };
        }
        nodes.push(layerNodes);
    });

    // Create Connections
    for (let i = 0; i < nodes.length - 1; i++) {
        const currentLayer = nodes[i];
        const nextLayer = nodes[i + 1];

        currentLayer.forEach(startNode => {
            nextLayer.forEach(endNode => {
                const points = [startNode.position, endNode.position];
                const geometry = new THREE.BufferGeometry().setFromPoints(points);
                const line = new THREE.Line(geometry, connectionMaterial);
                scene.add(line);
                connections.push(line);
            });
        });
    }
}

createNetwork();

// Raycasting for Interaction
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

function onMouseMove(event) {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
}

window.addEventListener('mousemove', onMouseMove);

// Animation Loop
function animate() {
    requestAnimationFrame(animate);

    controls.update();

    // Pulses
    const time = Date.now() * 0.001;
    nodes.forEach(layer => {
        layer.forEach(node => {
            node.scale.setScalar(1 + Math.sin(time * 2 + node.position.x) * 0.1);
        });
    });

    // Highlight on Hover
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(scene.children);

    if (intersects.length > 0) {
        const object = intersects[0].object;
        if (object.userData.type === 'node') {
            object.material.emissiveIntensity = 0.8;
            object.material.color.setHex(0xffffff);
        }
    } else {
        // Reset colors
        nodes.forEach(layer => {
            layer.forEach(node => {
                node.material.emissiveIntensity = 0.2;
                node.material.color.setHex(0x00cec9);
            });
        });
    }

    renderer.render(scene, camera);
}

animate();

// Resize Handler
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
