/**
 * @file features/hero/gear.js
 * @summary Builds the hero's extruded industrial gear.
 */

/**
 * Creates a robust gear through ExtrudeGeometry.
 * @param {typeof import('three')} THREE Three.js instance.
 * @param {object} options Gear and material options.
 * @returns {THREE.Group} Gear group.
 */
export function createGear(
  THREE,
  {
    segMul = 1,
    graphiteMat,
    brushedMat,
    steelMat,
    hoverTargets,
    teeth = 16,
    rootRadius = 1.75,
    tipRadius = 2.35,
    depth = 0.55,
    hubRadius = 0.5,
    boltRadius = 0.18,
    bolts = 6,
  } = {},
) {
  const group = new THREE.Group();
  const step = (Math.PI * 2) / teeth;
  const toothWidth = step * 0.34;
  const flankWidth = step * 0.12;
  const gapHalf = step * 0.04;

  function polar(r, a) {
    return { x: Math.cos(a) * r, y: Math.sin(a) * r };
  }

  const shape = new THREE.Shape();
  const pts = [];
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    pts.push(polar(rootRadius, a - gapHalf));
    pts.push(polar(rootRadius, a - toothWidth));
    pts.push(polar(tipRadius, a - toothWidth + flankWidth));
    pts.push(polar(tipRadius, a + toothWidth - flankWidth));
    pts.push(polar(rootRadius, a + toothWidth));
    pts.push(polar(rootRadius, a + gapHalf));
  }
  shape.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) shape.lineTo(pts[i].x, pts[i].y);
  shape.closePath();

  const hubHole = new THREE.Path();
  hubHole.absarc(0, 0, hubRadius, 0, Math.PI * 2, true);
  shape.holes.push(hubHole);

  if (bolts > 0) {
    for (let i = 0; i < bolts; i++) {
      const a = (i / bolts) * Math.PI * 2;
      const cx = Math.cos(a) * rootRadius * 0.62;
      const cy = Math.sin(a) * rootRadius * 0.62;
      const sub = new THREE.Path();
      sub.absarc(cx, cy, boltRadius, 0, Math.PI * 2, true);
      shape.holes.push(sub);
    }
  }

  const bodyGeom = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.05,
    bevelSegments: Math.max(2, Math.round(4 * segMul)),
    curveSegments: Math.max(12, Math.round(28 * segMul)),
  });
  bodyGeom.center();
  bodyGeom.computeVertexNormals();
  const body = new THREE.Mesh(bodyGeom, graphiteMat);
  body.castShadow = true;
  group.add(body);
  hoverTargets.push(body);

  const ringInner = rootRadius * 0.78;
  const ringOuter = rootRadius * 0.96;
  const ringGeom = new THREE.RingGeometry(
    ringInner,
    ringOuter,
    Math.max(32, Math.round(96 * segMul)),
  );
  const ringFace = new THREE.Mesh(ringGeom, steelMat);
  ringFace.position.z = depth / 2 + 0.001;
  group.add(ringFace);
  hoverTargets.push(ringFace);
  const ringBack = ringFace.clone();
  ringBack.position.z = -(depth / 2 + 0.001);
  ringBack.rotation.y = Math.PI;
  group.add(ringBack);

  const hubExtrude = depth * 1.35;
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(
      hubRadius * 1.08,
      hubRadius * 1.08,
      hubExtrude,
      Math.max(16, Math.round(32 * segMul)),
    ),
    steelMat,
  );
  hub.rotation.x = Math.PI / 2;
  group.add(hub);
  hoverTargets.push(hub);

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(
      rootRadius * 0.86,
      0.06,
      Math.max(8, Math.round(18 * segMul)),
      Math.max(32, Math.round(96 * segMul)),
    ),
    brushedMat,
  );
  rim.position.set(0, 0, depth / 2 + 0.04);
  group.add(rim);
  hoverTargets.push(rim);

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const pin = new THREE.Mesh(
      new THREE.CylinderGeometry(
        0.06,
        0.06,
        depth * 1.6,
        Math.max(6, Math.round(12 * segMul)),
      ),
      steelMat,
    );
    pin.position.set(
      Math.cos(a) * hubRadius * 0.58,
      Math.sin(a) * hubRadius * 0.58,
      0,
    );
    pin.rotation.x = Math.PI / 2;
    group.add(pin);
  }

  return group;
}
