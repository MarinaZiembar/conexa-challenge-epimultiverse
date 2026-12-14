import { applyDrag, clamp, LIMITS, type DragState } from './use-gun-drag';

const state = (): DragState => ({ active: true, moved: 0, x: 0, y: 0, yaw: 0, pitch: 0 });

describe('gun drag', () => {
  it('clamps values', () => {
    expect(clamp(2, 1)).toBe(1);
    expect(clamp(-2, 1)).toBe(-1);
    expect(clamp(0.5, 1)).toBe(0.5);
  });

  it('rotates within the limits and tracks the distance', () => {
    const drag = state();
    applyDrag(drag, 1000, 1000);
    expect(drag.yaw).toBe(LIMITS.yaw);
    expect(drag.pitch).toBe(LIMITS.pitch);
    expect(drag.moved).toBe(2000);
    expect(drag).toMatchObject({ x: 1000, y: 1000 });
  });

  it('treats a tiny movement as a click', () => {
    const drag = state();
    applyDrag(drag, 2, 1);
    expect(drag.moved).toBeLessThan(6);
  });
});
