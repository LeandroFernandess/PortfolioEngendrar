/**
 * @file features/hero/background.js
 * @summary Builds the hero's industrial background, grid, sparks and lines.
 */

import { makeGradientMaterial, setOpacity } from "./materials.js";

/**
 * Adds the background plane, grid, beams, sparks and technical lines.
 * @param {typeof import('three')} THREE Three.js instance.
 * @param {object} options Scene context and theme values.
 * @returns {object} Background references used by the theme applicator.
 */
export function createBackground(
  THREE,
  { scene, colors, steelMat, segMul = 1, perfProfile = "high" } = {},
) {
  const bgGeom = new THREE.PlaneGeometry(60, 36);
  const bgMatGrad = makeGradientMaterial(THREE, colors.bg, colors.bgEnd);
  const bgPlane = new THREE.Mesh(bgGeom, bgMatGrad);
  bgPlane.position.set(0, 0, -12);
  scene.add(bgPlane);

  const grid = new THREE.GridHelper(40, 40, colors.grid, colors.grid);
  grid.position.set(0, -3.4, -3);
  grid.rotation.x = -0.12;
  setOpacity(grid, 0.18);
  scene.add(grid);

  const beamMat = steelMat.clone();
  beamMat.color = new THREE.Color(colors.beam);
  for (const x of [-8, 8]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.18, 14, 0.18), beamMat);
    beam.position.set(x, 0, -6);
    scene.add(beam);
    for (let i = 0; i < 4; i++) {
      const crossbar = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 0.1, 0.1),
        beamMat,
      );
      crossbar.position.set(x + (x < 0 ? 1.1 : -1.1), -2 + i * 1.6, -6);
      scene.add(crossbar);
    }
  }

  const sparkCount = perfProfile === "low" ? 40 : 80;
  const sparkGeom = new THREE.BufferGeometry();
  const sparkPos = new Float32Array(sparkCount * 3);
  const sparkVel = new Float32Array(sparkCount);
  for (let i = 0; i < sparkCount; i++) {
    sparkPos[i * 3] = (Math.random() - 0.5) * 18;
    sparkPos[i * 3 + 1] = (Math.random() - 0.5) * 8;
    sparkPos[i * 3 + 2] = (Math.random() - 0.5) * 6 - 1;
    sparkVel[i] = 0.002 + Math.random() * 0.004;
  }
  sparkGeom.setAttribute("position", new THREE.BufferAttribute(sparkPos, 3));
  const sparkMat = new THREE.PointsMaterial({
    color: colors.spark,
    size: 0.035,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const sparks = new THREE.Points(sparkGeom, sparkMat);
  scene.add(sparks);

  const lineMat = new THREE.LineBasicMaterial({
    color: colors.line,
    transparent: true,
    opacity: 0.25,
  });
  for (const angle of [0, Math.PI / 2]) {
    const pts = [new THREE.Vector3(-9, 0, 0), new THREE.Vector3(9, 0, 0)];
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      lineMat,
    );
    line.rotation.z = angle;
    line.position.z = -2;
    scene.add(line);
  }

  return {
    bgMatGrad,
    grid,
    beamMat,
    sparkCount,
    sparkGeom,
    sparkMat,
    sparkVel,
    lineMat,
  };
}
