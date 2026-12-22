import * as THREE from 'three';
import { createFraming } from './framing';
import { button, captureHome, coarse, meshesWithin, requireNode, restoreHome } from './stage';
import type { PlayContext, PlaySession } from './types';

type PenState = 'rest' | 'held' | 'spinning' | 'dropped';

export const penspinning = (context: PlayContext): PlaySession => {
  const { scene, camera, room, stats, controls } = context;
  const copy = context.copy;
  const pen = requireNode(room, 'Skill toy penspinning pen');
  const home = captureHome(pen);
  const homeBounds = new THREE.Box3().setFromObject(pen);
  const homeCenter = homeBounds.getCenter(new THREE.Vector3());
  const localCenter = pen.worldToLocal(homeCenter.clone());
  const supports = ['Floor', 'Genkan tile floor', 'Low table top'].flatMap((name) =>
    meshesWithin(requireNode(room, name))
  );
  const rest = room.getObjectByName('Skill toy pen rest');
  if (rest) supports.push(...meshesWithin(rest));
  const supportRay = new THREE.Raycaster();
  const down = new THREE.Vector3(0, -1, 0);
  const raycaster = new THREE.Raycaster();
  const aim = new THREE.Vector2();
  const plane = new THREE.Plane();
  const planeNormal = new THREE.Vector3();
  const planeOffset = new THREE.Vector3();
  const pointerVelocity = new THREE.Vector3();
  const position = new THREE.Vector3();
  const velocity = new THREE.Vector3();
  const angularAxis = new THREE.Vector3(0, 0, 1);
  const localLongAxis = new THREE.Vector3(1, 0, 0);
  const gravity = new THREE.Vector3(0, -9.81, 0);
  const sceneRight = new THREE.Vector3();
  const sceneUp = new THREE.Vector3();
  const forward = new THREE.Vector3();
  let state: PenState = 'rest';
  let chargingAt = 0;
  let charge = 0;
  let spin = 0;
  let spinAngle = 0;
  let spinTime = 0;
  let catchWindow = false;
  let grabbedPointer = false;
  let previousTimestamp = 0;
  let feedback = '';
  let feedbackUntil = 0;
  const render = () => {
    if (feedback && performance.now() < feedbackUntil) stats.textContent = feedback;
    else if (state === 'spinning')
      stats.textContent = catchWindow ? copy.penspinning.catch : copy.penspinning.spinning;
    else if (state === 'dropped') stats.textContent = copy.penspinning.dropped;
    else if (state === 'held' && chargingAt)
      stats.textContent = `${copy.penspinning.charge} ${Math.round(charge * 100)}%`;
    else if (state === 'held') stats.textContent = copy.penspinning.sonic;
    else stats.textContent = copy.penspinning.pickUp;
  };
  const setCenter = (center: THREE.Vector3) => {
    position.copy(center);
    pen.position
      .copy(center)
      .sub(localCenter.clone().multiply(pen.scale).applyQuaternion(pen.quaternion));
    pen.updateWorldMatrix(true, true);
  };
  const syncCenter = () => {
    pen.updateWorldMatrix(true, true);
    position.copy(new THREE.Box3().setFromObject(pen).getCenter(new THREE.Vector3()));
  };
  const aimPlane = (point: THREE.Vector3) => {
    camera.getWorldDirection(planeNormal);
    plane.setFromNormalAndCoplanarPoint(planeNormal, point);
  };
  const updateHeldPosition = (ndc: THREE.Vector2) => {
    if (state !== 'held') return;
    raycaster.setFromCamera(ndc, camera);
    const point = new THREE.Vector3();
    if (!raycaster.ray.intersectPlane(plane, point)) return;
    const next = point.add(planeOffset);
    const now = performance.now();
    const elapsed = Math.max(0.001, (now - previousTimestamp) / 1000);
    pointerVelocity.copy(next).sub(position).divideScalar(elapsed).clampLength(0, 8);
    setCenter(next);
    if (pointerVelocity.lengthSq() > 0.04) {
      const penAxis = localLongAxis.clone().applyQuaternion(pen.quaternion).normalize();
      const axis = new THREE.Vector3().crossVectors(penAxis, pointerVelocity);
      if (axis.lengthSq() > 1e-6) angularAxis.copy(axis.normalize());
    }
    previousTimestamp = now;
  };
  const pickUp = (ndc = new THREE.Vector2()) => {
    if (state !== 'rest' && state !== 'dropped') return;
    scene.attach(pen);
    pen.matrixAutoUpdate = true;
    state = 'held';
    syncCenter();
    aim.copy(ndc);
    raycaster.setFromCamera(ndc, camera);
    aimPlane(position);
    const point = new THREE.Vector3();
    if (raycaster.ray.intersectPlane(plane, point)) planeOffset.copy(position).sub(point);
    else planeOffset.set(0, 0, 0);
    previousTimestamp = performance.now();
    pointerVelocity.set(0, 0, 0);
    grabbedPointer = true;
    render();
  };
  const drop = () => {
    if (state !== 'held' && state !== 'spinning') return;
    if (state === 'held') {
      syncCenter();
      velocity.copy(pointerVelocity).multiplyScalar(0.18);
    }
    chargingAt = 0;
    charge = 0;
    spin = 0;
    catchWindow = false;
    feedback = '';
    feedbackUntil = 0;
    state = 'dropped';
    grabbedPointer = false;
    render();
  };
  const startCharge = () => {
    if (state !== 'held' || chargingAt) return;
    feedback = '';
    feedbackUntil = 0;
    chargingAt = performance.now();
    charge = 0;
    render();
  };
  const sonic = () => {
    if (state !== 'held') return;
    const charged = chargingAt ? Math.min(1, (performance.now() - chargingAt) / 1200) : 0;
    const flick = pointerVelocity.length();
    chargingAt = 0;
    if (charged < 0.12 && flick < 0.35) {
      charge = 0;
      pointerVelocity.set(0, 0, 0);
      render();
      return;
    }
    charge = charged;
    syncCenter();
    camera.getWorldDirection(forward);
    sceneRight.crossVectors(forward, camera.up).normalize();
    sceneUp.crossVectors(sceneRight, forward).normalize();
    const flickDirection = pointerVelocity.lengthSq()
      ? pointerVelocity.clone().normalize()
      : sceneRight.clone();
    const penAxis = localLongAxis.clone().applyQuaternion(pen.quaternion).normalize();
    const axis = new THREE.Vector3().crossVectors(penAxis, flickDirection);
    angularAxis.copy(axis.lengthSq() > 1e-5 ? axis.normalize() : sceneUp);
    spin = Math.min(34, 7 + charged * 21 + flick * 0.7);
    spinTime = 0;
    spinAngle = 0;
    position.add(sceneRight.clone().multiplyScalar(0.07)).addScaledVector(sceneUp, 0.025);
    velocity.copy(pointerVelocity).multiplyScalar(0.18).addScaledVector(forward, 0.22);
    state = 'spinning';
    grabbedPointer = false;
    render();
  };
  const catchPen = () => {
    if (state !== 'spinning') return;
    if (!catchWindow) {
      drop();
      return;
    }
    state = 'held';
    spin = 0;
    velocity.set(0, 0, 0);
    pointerVelocity.set(0, 0, 0);
    chargingAt = 0;
    charge = 0;
    catchWindow = false;
    feedback = copy.penspinning.caught;
    feedbackUntil = performance.now() + 900;
    aimPlane(position);
    raycaster.setFromCamera(aim, camera);
    const point = new THREE.Vector3();
    if (raycaster.ray.intersectPlane(plane, point)) planeOffset.copy(position).sub(point);
    previousTimestamp = performance.now();
    render();
  };
  const reset = () => {
    chargingAt = 0;
    charge = 0;
    spin = 0;
    spinAngle = 0;
    spinTime = 0;
    catchWindow = false;
    velocity.set(0, 0, 0);
    pointerVelocity.set(0, 0, 0);
    grabbedPointer = false;
    feedback = '';
    feedbackUntil = 0;
    restoreHome(pen, home);
    position.copy(homeCenter);
    state = 'rest';
    render();
  };
  const chargeButton = button(copy.penspinning.charge, () => {});
  chargeButton.addEventListener('pointerdown', (event) => {
    event.stopPropagation();
    chargeButton.setPointerCapture(event.pointerId);
    startCharge();
  });
  const releaseCharge = (event: Event) => {
    event.stopPropagation();
    if (state === 'held' && chargingAt) sonic();
  };
  chargeButton.addEventListener('pointerup', releaseCharge);
  chargeButton.addEventListener('pointercancel', releaseCharge);
  controls.append(
    button(copy.penspinning.pickUp, () => pickUp()),
    chargeButton,
    button(copy.penspinning.catch, catchPen),
    button(copy.penspinning.drop, drop),
    button(copy.penspinning.reset, reset)
  );
  render();
  const framing = createFraming(context, {
    center: homeCenter.clone().add(new THREE.Vector3(0, 0.05, 0)),
    direction: new THREE.Vector3(-0.3, -0.5, -0.72),
    width: 0.34,
    height: 0.36,
    distance: 0.9
  });
  return {
    get pose() {
      return framing.pose;
    },
    cursor: 'grab',
    intro: coarse() ? copy.penspinning.touchIntro : copy.penspinning.intro,
    update: (dt) => {
      framing.tick(dt);
      if (state === 'held') {
        if (chargingAt) charge = Math.min(1, (performance.now() - chargingAt) / 1200);
        render();
        return;
      }
      if (state !== 'spinning' && state !== 'dropped') return;
      let remaining = Math.max(0, dt);
      while (remaining > 0) {
        const step = Math.min(remaining, 1 / 120);
        remaining -= step;
        const previousBounds = new THREE.Box3().setFromObject(pen);
        if (state === 'spinning') {
          spinTime += step;
          const previousAngle = spinAngle;
          spinAngle += spin * step;
          const phase = ((spinAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
          catchWindow = spinTime > 0.28 && (phase < 0.52 || phase > Math.PI * 2 - 0.52);
          const orbitRadius = 0.07;
          const oldOrbit = new THREE.Vector3(
            Math.cos(previousAngle),
            0,
            Math.sin(previousAngle)
          ).multiplyScalar(orbitRadius);
          const newOrbit = new THREE.Vector3(
            Math.cos(spinAngle),
            0,
            Math.sin(spinAngle)
          ).multiplyScalar(orbitRadius);
          position.add(newOrbit.sub(oldOrbit));
          spin = Math.max(0, spin - step * (4.2 + spin * 0.025));
          if (spin < 4.5 && !catchWindow) drop();
        } else {
          catchWindow = false;
        }
        velocity.addScaledVector(gravity, step);
        position.addScaledVector(velocity, step);
        pen.quaternion.premultiply(
          new THREE.Quaternion().setFromAxisAngle(angularAxis, spin * step)
        );
        setCenter(position);
        const bounds = new THREE.Box3().setFromObject(pen);
        supportRay.set(
          new THREE.Vector3(
            position.x,
            Math.max(previousBounds.min.y, bounds.min.y) + 0.001,
            position.z
          ),
          down
        );
        const support = supportRay.intersectObjects(supports, false)[0];
        const penetration = support ? support.point.y - bounds.min.y : 0;
        if (penetration > 0) {
          position.y += penetration;
          if (velocity.y < 0) velocity.y *= -0.12;
          velocity.x *= Math.exp(-step * 4);
          velocity.z *= Math.exp(-step * 4);
          setCenter(position);
          if (Math.abs(velocity.y) < 0.04) {
            velocity.y = 0;
            if (state === 'dropped') {
              const axis = localLongAxis.clone().applyQuaternion(pen.quaternion).normalize();
              const restingAxis = new THREE.Vector3(axis.x, 0, axis.z);
              if (restingAxis.lengthSq() < 1e-8) restingAxis.set(1, 0, 0);
              pen.quaternion.premultiply(
                new THREE.Quaternion().setFromUnitVectors(axis, restingAxis.normalize())
              );
              setCenter(position);
              const restingBounds = new THREE.Box3().setFromObject(pen);
              position.y += support!.point.y - restingBounds.min.y;
              setCenter(position);
            }
          }
        }
      }
      render();
    },
    pointerDown: (ndc) => {
      aim.copy(ndc);
      if (state === 'spinning') {
        raycaster.setFromCamera(ndc, camera);
        if (raycaster.intersectObject(pen, true).length) catchPen();
        else drop();
        return;
      }
      if (state === 'held') {
        startCharge();
        grabbedPointer = true;
        return;
      }
      raycaster.setFromCamera(ndc, camera);
      if (raycaster.intersectObject(pen, true).length) pickUp(ndc);
    },
    pointerMove: (ndc) => {
      aim.copy(ndc);
      if (state === 'held' && grabbedPointer) updateHeldPosition(ndc);
    },
    pointerUp: () => {
      if (state !== 'held' || !grabbedPointer) return;
      grabbedPointer = false;
      if (chargingAt || pointerVelocity.length() > 0.55) sonic();
    },
    keyDown: (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return false;
      if (event.key === ' ') {
        if (event.repeat) return true;
        if (state === 'spinning') catchPen();
        else if (state === 'rest' || state === 'dropped') pickUp();
        else startCharge();
        return true;
      }
      if (event.key.toLowerCase() === 's' && state === 'held') {
        if (!event.repeat) sonic();
        return true;
      }
      if (event.key.toLowerCase() === 'r') {
        if (!event.repeat) reset();
        return true;
      }
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        if (state !== 'held') return false;
        camera.getWorldDirection(forward);
        sceneRight.crossVectors(forward, camera.up).normalize();
        setCenter(
          position.clone().addScaledVector(sceneRight, event.key === 'ArrowRight' ? 0.02 : -0.02)
        );
        return true;
      }
      return false;
    },
    keyUp: (event) => {
      if (event.key !== ' ') return false;
      if (state === 'held' && chargingAt) sonic();
      return true;
    },
    dispose: () => {
      framing.dispose();
      reset();
    }
  };
};
