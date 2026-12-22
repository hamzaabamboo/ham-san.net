import * as THREE from 'three';
import { calm, roomRoot } from './stage';
import type { PlayContext } from './types';

export const createPops = ({ camera, stats }: PlayContext) => {
  const root = roomRoot(stats);
  const stage = root.querySelector<HTMLElement>('[data-room-stage]');
  const layer = document.createElement('div');
  layer.className = 'room-game-layer';
  layer.setAttribute('aria-hidden', 'true');
  root.append(layer);
  const place = (node: HTMLElement, at: THREE.Vector3) => {
    const point = at.clone().project(camera);
    const width = stage?.clientWidth ?? window.innerWidth;
    const height = stage?.clientHeight ?? window.innerHeight;
    const inset = node.offsetWidth / 2 + 10;
    const x = THREE.MathUtils.clamp(((point.x + 1) / 2) * width, inset, width - inset);
    node.style.left = `${x}px`;
    node.style.top = `${((1 - point.y) / 2) * height}px`;
  };
  return {
    pop(text: string, at: THREE.Vector3, big = false) {
      const node = document.createElement('p');
      node.className = big ? 'room-game-pop room-game-pop-big' : 'room-game-pop';
      node.textContent = text;
      layer.append(node);
      place(node, at);
      const rise = calm(stats)
        ? [{ opacity: 1 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }]
        : [
            { opacity: 0, transform: 'translate(-50%, -20%) scale(0.7)' },
            { opacity: 1, transform: 'translate(-50%, -70%) scale(1.08)', offset: 0.14 },
            { opacity: 1, transform: 'translate(-50%, -85%) scale(1)', offset: 0.65 },
            { opacity: 0, transform: 'translate(-50%, -130%) scale(1)' }
          ];
      const animation = node.animate(rise, { duration: big ? 1500 : 950, easing: 'ease-out' });
      animation.onfinish = animation.oncancel = () => node.remove();
      const shown = layer.querySelectorAll('.room-game-pop');
      if (shown.length > 4) shown[0].remove();
    },
    tag(className: string) {
      const node = document.createElement('p');
      node.className = `room-game-tag ${className}`;
      node.hidden = true;
      layer.append(node);
      return {
        node,
        show(text: string, at: THREE.Vector3) {
          node.hidden = false;
          if (node.textContent !== text) node.textContent = text;
          place(node, at);
        },
        hide() {
          node.hidden = true;
        }
      };
    },
    dispose: () => layer.remove()
  };
};
