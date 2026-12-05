/**
 * @file features/hero/props.js
 * @summary Builds the hero's letter E and gold safety helmet.
 */

/**
 * Builds the 3D letter E with bevel and depth.
 * @param {typeof import('three')} THREE Three.js instance.
 * @param {THREE.Material} material Metal material.
 * @param {object} options Scale and hover options.
 * @returns {THREE.Group} Group containing letter E.
 */
export function createLetterE(
  THREE,
  material,
  { segMul = 1, hoverTargets } = {},
) {
  const group = new THREE.Group();
  const thickness = 0.6;
  const height = 2.3;
  const barW = 0.42;
  const stemW = barW;
  const halfW = 1.75;
  const shape = new THREE.Shape();
  shape.moveTo(-halfW, -height / 2);
  shape.lineTo(halfW, -height / 2);
  shape.lineTo(halfW, -height / 2 + barW);
  shape.lineTo(-halfW + stemW, -height / 2 + barW);
  shape.lineTo(-halfW + stemW, -barW / 2);
  shape.lineTo(halfW * 0.48, -barW / 2);
  shape.lineTo(halfW * 0.48, barW / 2);
  shape.lineTo(-halfW + stemW, barW / 2);
  shape.lineTo(-halfW + stemW, height / 2 - barW);
  shape.lineTo(halfW, height / 2 - barW);
  shape.lineTo(halfW, height / 2);
  shape.lineTo(-halfW, height / 2);
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.06,
    bevelSegments: Math.max(2, Math.round(5 * segMul)),
    curveSegments: Math.max(6, Math.round(12 * segMul)),
  });
  geom.center();
  geom.computeVertexNormals();
  const letter = new THREE.Mesh(geom, material);
  letter.castShadow = true;
  group.add(letter);
  hoverTargets.push(letter);
  return group;
}

/**
 * Builds the gold safety helmet.
 * @param {typeof import('three')} THREE Three.js instance.
 * @param {object} options Materials, scale and hover options.
 * @returns {THREE.Group} Helmet group.
 */
export function createHelmet(
  THREE,
  { domeMat, brimMat, segMul = 1, hoverTargets } = {},
) {
  const group = new THREE.Group();

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(
      0.98,
      Math.max(22, Math.round(44 * segMul)),
      Math.max(16, Math.round(32 * segMul)),
      0,
      Math.PI * 2,
      0,
      Math.PI / 1.9,
    ),
    domeMat,
  );
  dome.castShadow = true;
  group.add(dome);
  hoverTargets.push(dome);

  const bottomRim = new THREE.Mesh(
    new THREE.TorusGeometry(
      1.0,
      0.04,
      Math.max(6, Math.round(12 * segMul)),
      Math.max(32, Math.round(64 * segMul)),
    ),
    brimMat,
  );
  bottomRim.rotation.x = Math.PI / 2;
  bottomRim.position.y = -0.02;
  group.add(bottomRim);

  const brim = new THREE.Mesh(
    new THREE.CylinderGeometry(
      1.05,
      1.02,
      0.06,
      Math.max(28, Math.round(56 * segMul)),
      1,
      true,
      -Math.PI / 2,
      Math.PI,
    ),
    brimMat,
  );
  brim.rotation.x = Math.PI / 2;
  brim.position.y = -0.02;
  group.add(brim);
  hoverTargets.push(brim);

  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(
      1.0,
      1.0,
      0.12,
      Math.max(28, Math.round(56 * segMul)),
    ),
    domeMat,
  );
  band.position.y = 0.2;
  group.add(band);

  for (const sign of [-1, 1]) {
    const relief = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.9, 0.12),
      domeMat,
    );
    relief.position.set(sign * 0.28, 0.5, 0.8);
    relief.rotation.x = -0.35;
    group.add(relief);
    hoverTargets.push(relief);
  }

  const vent = new THREE.Mesh(
    new THREE.CylinderGeometry(
      0.09,
      0.09,
      0.16,
      Math.max(8, Math.round(18 * segMul)),
    ),
    brimMat,
  );
  vent.position.y = 0.98;
  group.add(vent);

  return group;
}
