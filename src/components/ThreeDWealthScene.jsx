import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Timer } from 'three';

// 3D Wealth Scene Component using Three.js
export default function ThreeDWealthScene({ totalInvested, futureValue, goal }) {
  const mountRef = useRef(null);
  const rendererRef = useRef(null);
  const requestRef = useRef(null);

  // References for animating meshes
  const scales = useRef({ principal: 0.1, corpus: 0.1, goal: 0.1 });
  const meshesRef = useRef({});

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    // 1. Scene setup
    const scene = new THREE.Scene();

    // 2. Camera setup
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 3.5, 9);
    camera.lookAt(0, 1.8, 0);

    // 3. WebGL Renderer
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 4. Lights
    const ambientLight = new THREE.AmbientLight(0x0f172a, 1.5);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xfff5db, 2.5);
    dirLight.position.set(5, 10, 3);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 512;
    dirLight.shadow.mapSize.height = 512;
    scene.add(dirLight);

    const pointLight = new THREE.PointLight(0xcfa844, 2, 8);
    pointLight.position.set(0, 2, 2);
    scene.add(pointLight);

    // 5. Materials
    const principalMat = new THREE.MeshStandardMaterial({
      color: 0x1e40af, // Metallic Blue
      metalness: 0.8,
      roughness: 0.2,
      flatShading: false
    });

    const corpusMat = new THREE.MeshStandardMaterial({
      color: 0xcfa844, // Metallic Gold
      metalness: 0.9,
      roughness: 0.15,
      flatShading: false
    });

    const goalMat = new THREE.MeshStandardMaterial({
      color: 0x10b981, // Transparent Green
      transparent: true,
      opacity: 0.15,
      depthWrite: false
    });

    const goalWireMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      wireframe: true,
      transparent: true,
      opacity: 0.4
    });

    // 6. Grid and Base Plane
    const gridHelper = new THREE.GridHelper(8, 8, 0xcfa844, 0x1e293b);
    gridHelper.position.y = 0;
    scene.add(gridHelper);

    // 7. Add 3D stack models (Cylinders)
    // Base geometry: Cylinder with radius 0.6, height 1. Set origin at base (offset height later)
    const geom = new THREE.CylinderGeometry(0.5, 0.5, 1, 32);

    const principalMesh = new THREE.Mesh(geom, principalMat);
    principalMesh.position.set(-2, 0, 0);
    principalMesh.castShadow = true;
    principalMesh.receiveShadow = true;
    scene.add(principalMesh);

    const corpusMesh = new THREE.Mesh(geom, corpusMat);
    corpusMesh.position.set(0, 0, 0);
    corpusMesh.castShadow = true;
    corpusMesh.receiveShadow = true;
    scene.add(corpusMesh);

    const goalMesh = new THREE.Mesh(geom, goalMat);
    goalMesh.position.set(2, 0, 0);
    scene.add(goalMesh);

    const goalWireMesh = new THREE.Mesh(geom, goalWireMat);
    goalWireMesh.position.set(2, 0, 0);
    scene.add(goalWireMesh);

    meshesRef.current = {
      principal: principalMesh,
      corpus: corpusMesh,
      goal: goalMesh,
      goalWire: goalWireMesh
    };

    // 8. Sparkle Particles for Success
    const particleCount = 40;
    const particleGeom = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 1.5;
      positions[i + 1] = Math.random() * 4;
      positions[i + 2] = (Math.random() - 0.5) * 1.5;
    }
    particleGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xcfa844,
      size: 0.08,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending
    });
    const sparkles = new THREE.Points(particleGeom, particleMat);
    sparkles.position.set(0, 0, 0);
    scene.add(sparkles);

    // Resize Observer
    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const { width: newWidth, height: newHeight } = entry.contentRect;
        if (newWidth === 0 || newHeight === 0) continue;
        
        camera.aspect = newWidth / newHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(newWidth, newHeight);
      }
    });
    resizeObserver.observe(container);

    // Animation Loop
    const timer = new Timer();
    const animate = () => {
      requestRef.current = requestAnimationFrame(animate);
      timer.update();
      const elapsed = timer.getElapsed();

      // Smooth interpolation (lerping)
      scales.current.principal += (scales.current.targetPrincipal - scales.current.principal) * 0.12;
      scales.current.corpus += (scales.current.targetCorpus - scales.current.corpus) * 0.12;
      scales.current.goal += (scales.current.targetGoal - scales.current.goal) * 0.12;

      // Apply Y scale and position offset (so they grow upwards from the grid)
      if (meshesRef.current.principal) {
        meshesRef.current.principal.scale.set(1, Math.max(scales.current.principal, 0.05), 1);
        meshesRef.current.principal.position.y = scales.current.principal / 2;
        meshesRef.current.principal.rotation.y = elapsed * 0.2;
      }
      if (meshesRef.current.corpus) {
        meshesRef.current.corpus.scale.set(1, Math.max(scales.current.corpus, 0.05), 1);
        meshesRef.current.corpus.position.y = scales.current.corpus / 2;
        meshesRef.current.corpus.rotation.y = -elapsed * 0.3;
      }
      if (meshesRef.current.goal) {
        const sG = Math.max(scales.current.goal, 0.05);
        meshesRef.current.goal.scale.set(1.05, sG, 1.05);
        meshesRef.current.goal.position.y = sG / 2;
        meshesRef.current.goalWire.scale.set(1.06, sG, 1.06);
        meshesRef.current.goalWire.position.y = sG / 2;
      }

      // Rotate sparkles
      sparkles.rotation.y = elapsed * 0.5;

      // If futureValue exceeds goal, release sparkles up
      const positionsArray = sparkles.geometry.attributes.position.array;
      const showSparkles = futureValue >= goal;
      sparkles.visible = showSparkles;

      if (showSparkles) {
        for (let i = 1; i < positionsArray.length; i += 3) {
          positionsArray[i] += 0.03; // Float up
          if (positionsArray[i] > scales.current.corpus + 1) {
            positionsArray[i] = 0; // Reset at base
          }
        }
        sparkles.geometry.attributes.position.needsUpdate = true;
      }

      // Rotate camera gently
      camera.position.x = Math.sin(elapsed * 0.15) * 0.8;

      renderer.render(scene, camera);
    };

    animate();

    // Clean up
    return () => {
      resizeObserver.disconnect();
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      if (container && renderer.domElement) {
        container.removeChild(renderer.domElement);
      }
      geom.dispose();
      principalMat.dispose();
      corpusMat.dispose();
      goalMat.dispose();
      goalWireMat.dispose();
      particleGeom.dispose();
      particleMat.dispose();
      renderer.dispose();
    };
  }, []);

  // Update target heights whenever parameters change
  useEffect(() => {
    // Max value for scaling
    const maxVal = Math.max(futureValue, goal, 100000);
    // Height units inside Three.js scene (max height 4 units)
    scales.current.targetPrincipal = (totalInvested / maxVal) * 4;
    scales.current.targetCorpus = (futureValue / maxVal) * 4;
    scales.current.targetGoal = (goal / maxVal) * 4;
  }, [totalInvested, futureValue, goal]);

  return (
    <div className="scene-3d-wealth-wrapper">
      <div ref={mountRef} className="scene-canvas-3d" />
      <div className="scene-labels">
        <span className="label-item principal"><span className="dot" />Invested</span>
        <span className="label-item corpus"><span className="dot" />Future Value</span>
        <span className="label-item goal"><span className="dot" />Your Goal</span>
      </div>
    </div>
  );
}
