// Culorile, placa de drum și copacul folosite de mai multe jocuri 3D.
import * as T from '../../lib/three.min.js';
import { corp, cilindru, grup } from './unelte.js';

const mat = (color, roughness = 0.9) => new T.MeshStandardMaterial({ color, metalness: 0, roughness });
export const F = {
  iarba: mat('#446631', 1), iarbaDeal: mat('#3d6030', 1), bordura: mat('#9a1c12', 0.7), asfalt: mat('#3f464b', 0.95), alb: mat('#f7f5ee', 0.7), rosu: mat('#b8281c', 0.6), negru: mat('#22282b', 0.7),
  trunchi: mat('#80593a'), frunze: mat('#33692f'), frunze2: mat('#4a7a35'), portocaliu: mat('#f0761f', 0.6), beton: mat('#c9c5ba'), galben: mat('#f4bd2e', 0.6), albastru: mat('#2f7fc1', 0.6),
  zapada: mat('#b4c3ce', 1), zapadaDeal: mat('#a3b5c2', 1), drumAlb: mat('#8497a3', 0.8), noroi: mat('#523a28', 1), glod: mat('#4b3322', 0.62), balta: mat('#2e2018', 0.12), lemn: mat('#a8743f'), lemnTaiat: mat('#e0b67c'), carton: mat('#b98a55'),
};
export const plan = (l, a, m, x, y, z) => { const o = corp(new T.PlaneGeometry(l, a), m, [x, y, z], [-Math.PI / 2, 0, 0]); o.castShadow = false; return o; };

export function copac(x, z, h, m, nins) {
  const coroana = [[0, 0.62, 0, 0.27], [0.12, 0.5, 0.1, 0.2], [-0.13, 0.52, -0.06, 0.19]].map(([a, b, c, r]) => {
    const o = corp(new T.SphereGeometry(r * h, 9, 7), m, [x + a * h, b * h, z + c * h]);
    o.scale.y = 1.15;
    return o;
  });
  const caciula = nins ? [corp(new T.SphereGeometry(0.25 * h, 9, 5, 0, 2 * Math.PI, 0, 1.1), F.zapada, [x, 0.7 * h, z])] : [];
  return [cilindru(0.16 * h / 5, h * 0.45, F.trunchi, [x, h * 0.2, z], 'y', 0.12 * h / 5, 6), ...coroana, ...caciula];
}
