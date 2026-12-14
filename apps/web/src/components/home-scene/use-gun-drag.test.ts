import { act, renderHook } from '@testing-library/react';
import { applyDrag, clamp, LIMITS, useGunDrag, type DragState } from './use-gun-drag';

const state = (): DragState => ({ active: true, moved: 0, x: 0, y: 0, yaw: 0, pitch: 0 });

const pointerDown = (x: number, y: number) =>
  ({ clientX: x, clientY: y, stopPropagation: jest.fn() }) as never;

const pointer = (type: string, x = 0, y = 0) =>
  act(() => {
    window.dispatchEvent(new MouseEvent(type, { clientX: x, clientY: y }));
  });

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

  it('treats a press without movement as a click', () => {
    const onClick = jest.fn();
    const { result } = renderHook(() => useGunDrag(onClick, jest.fn()));
    act(() => result.current.start(pointerDown(10, 10)));
    expect(document.body).toHaveStyle({ cursor: 'grabbing' });
    pointer('pointerup');
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(document.body).toHaveStyle({ cursor: '' });
  });

  it('rotates instead of clicking when the pointer is dragged', () => {
    const onClick = jest.fn();
    const invalidate = jest.fn();
    const { result } = renderHook(() => useGunDrag(onClick, invalidate));
    act(() => result.current.start(pointerDown(10, 10)));
    pointer('pointermove', 60, 20);
    pointer('pointerup');
    expect(onClick).not.toHaveBeenCalled();
    expect(invalidate).toHaveBeenCalled();
    expect(result.current.drag.current.yaw).toBeGreaterThan(0);
  });

  it('ignores pointer moves when nothing is being dragged', () => {
    const invalidate = jest.fn();
    renderHook(() => useGunDrag(jest.fn(), invalidate));
    pointer('pointermove', 60, 20);
    expect(invalidate).not.toHaveBeenCalled();
  });
});
