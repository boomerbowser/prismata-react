import type { Metadata } from 'next';
import { MotionGuide } from '../../_guides/MotionGuide';

export const metadata: Metadata = { title: 'Motion', description: 'Every motion recipe in Prismata, played by the components themselves, and the four WebGL 2 shaders.' };

export default function Motion() {
  return <MotionGuide />;
}
