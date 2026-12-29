import type { CSSProperties } from 'react';
import type { Project } from '@/content/site';

// how the flat screen picture lies on the glass of each device
const GLASS = {
  laptop: 'matrix3d(0.74951149,0.14849909,0,0.00015890384,0.017287941,0.72839824,0,-6.7904971e-05,0,0,1,0,234.8,557.70001,0,1)',
  'laptop-mirrored': 'matrix3d(0.51187129,-0.13175055,0,-0.0001409818,-0.080765563,0.64624556,0,-6.0246232e-05,0,0,1,0,345.70001,600.20001,0,1)',
  phone: 'matrix3d(0.70286605,-0.32905809,0,-0.00018187164,-0.3680545,0.82271416,0,-0.00027552962,0,0,1,0,527.09998,419.39999,0,1)',
};
const url = (name: string) => `url(${name.startsWith('/') ? name : `/work/${name}.webp`})`;

/** A laptop on a ledge or a phone in the air, with the project on its screen. Drawn at 512 x 618. */
export function DeviceScene({ project }: { project: Project }) {
  const { device, screen } = project,
    mirror = device === 'laptop-mirrored';
  const flip: CSSProperties | undefined = mirror ? { transform: 'scaleX(-1)' } : undefined;
  if (device === 'phone')
    return (
      <span className="dv" style={{ left: -51, top: -69, transform: 'scale(0.53)' }}>
        <span className="dv-all dv-lean" style={{ backgroundImage: url('phone-room') }} />
        <span className="dv-mist" style={{ top: 760, height: 520 }} />
        <span className="dv-float">
          <span style={{ left: 366, top: 334, width: 430, height: 758, backgroundSize: '100% 100%', backgroundImage: url('phone') }} />
          <span className="dv-screen" style={{ width: 264, height: 572, borderRadius: 44, backgroundImage: url(screen), transform: GLASS.phone }} />
          <span style={{ left: 602, top: 380, width: 74, height: 48, backgroundImage: url('phone-notch') }} />
        </span>
      </span>
    );
  return (
    <span className="dv" style={{ left: mirror ? -9 : -76, top: -123, transform: 'scale(0.55)' }}>
      <span className="dv-lean">
        <span className="dv-all" style={{ backgroundImage: url('laptop'), ...flip }} />
        <span className="dv-screen" style={{ width: 800, height: 500, borderRadius: 8, backgroundImage: url(screen), transform: GLASS[device] }} />
        <span className="dv-all" style={flip}>
          <span style={{ position: 'absolute', left: 484, top: 570, width: 64, height: 32, backgroundImage: url('laptop-notch') }} />
        </span>
      </span>
      <span className="dv-mist" style={{ top: 1080, height: 380 }} />
    </span>
  );
}
