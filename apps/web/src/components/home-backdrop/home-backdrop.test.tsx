import { act, fireEvent, render, screen } from '@testing-library/react';
import { cameraMode, HomeBackdrop, SCENE_TIMEOUT } from './home-backdrop';
import { useExperienceStore } from '@/store/experience.store';

const mockPush = jest.fn();
let mockWebGL = true;
let mockReducedMotion = false;

type SceneProps = {
  mode: string;
  reducedMotion: boolean;
  onReady: () => void;
  onActivate: () => void;
  onCover: () => void;
  onDone: () => void;
};

jest.mock(
  'next/dynamic',
  () => () =>
    function FakeScene(props: SceneProps) {
      return (
        <div data-testid="scene" data-mode={props.mode} data-reduced={props.reducedMotion}>
          <button onClick={props.onReady}>ready</button>
          <button onClick={props.onActivate}>activate</button>
          <button onClick={props.onCover}>cover</button>
          <button onClick={props.onDone}>done</button>
        </div>
      );
    },
);

jest.mock('../home-scene/scene-config', () => ({ supportsWebGL: () => mockWebGL }));
jest.mock('@/i18n/navigation', () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock('@/shared/providers/preferences-provider', () => ({
  usePreferences: () => ({ reducedMotion: mockReducedMotion }),
}));

const mount = () => {
  const view = render(<HomeBackdrop />);
  act(() => jest.advanceTimersByTime(60));
  return view;
};

const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

beforeEach(() => {
  jest.useFakeTimers();
  mockPush.mockClear();
  mockWebGL = true;
  mockReducedMotion = false;
  useExperienceStore.setState({ phase: 'home', cover: 'hidden', rect: null, sceneReady: false });
});

afterEach(() => jest.useRealTimers());

describe('cameraMode', () => {
  it('maps the phase to the camera movement', () => {
    expect(cameraMode('home', false)).toBe('rest');
    expect(cameraMode('entering', false)).toBe('entering');
    expect(cameraMode('leaving', true)).toBe('leaving');
    expect(cameraMode('leaving', false)).toBe('rest');
  });
});

describe('HomeBackdrop', () => {
  it('keeps the static fallback when WebGL is not available', () => {
    mockWebGL = false;
    mount();
    expect(screen.queryByTestId('scene')).not.toBeInTheDocument();
    expect(screen.getByTestId('home-sky')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByTestId('home-backdrop')).toHaveAttribute('data-ready', 'false');
  });

  it('loads the scene after mount and shows it once ready', () => {
    mount();
    expect(screen.getByTestId('scene')).toHaveAttribute('data-mode', 'rest');
    expect(screen.getByTestId('scene-loader')).toHaveAttribute('aria-hidden', 'true');
    click('ready');
    expect(screen.queryByTestId('scene-loader')).not.toBeInTheDocument();
    expect(screen.getByTestId('home-backdrop')).toHaveAttribute('data-ready', 'true');
  });

  it('does not show the loader without WebGL', () => {
    mockWebGL = false;
    mount();
    expect(screen.queryByTestId('scene-loader')).not.toBeInTheDocument();
  });

  it('hides the loader if the scene never finishes loading', () => {
    mount();
    act(() => jest.advanceTimersByTime(SCENE_TIMEOUT));
    expect(screen.queryByTestId('scene-loader')).not.toBeInTheDocument();
  });

  it('enters the portal when the gun is clicked', () => {
    mount();
    click('activate');
    expect(useExperienceStore.getState().phase).toBe('entering');
    expect(screen.getByTestId('scene')).toHaveAttribute('data-mode', 'entering');
    click('cover');
    expect(useExperienceStore.getState().cover).toBe('full');
    click('done');
    expect(mockPush).toHaveBeenCalledWith('/compare');
  });

  it('navigates without the zoom when motion is reduced', () => {
    mockReducedMotion = true;
    mount();
    expect(screen.getByTestId('scene')).toHaveAttribute('data-reduced', 'true');
    click('activate');
    expect(useExperienceStore.getState().phase).toBe('home');
    expect(mockPush).toHaveBeenCalledWith('/compare');
  });

  it('does not get stuck if the zoom never finishes', () => {
    mount();
    click('activate');
    act(() => jest.advanceTimersByTime(SCENE_TIMEOUT));
    expect(mockPush).toHaveBeenCalledWith('/compare');
  });

  it('zooms out of the portal when coming back from the app', () => {
    useExperienceStore.setState({ phase: 'leaving', cover: 'full' });
    mount();
    expect(screen.getByTestId('scene')).toHaveAttribute('data-mode', 'leaving');
    click('ready');
    expect(useExperienceStore.getState().cover).toBe('fading');
    click('done');
    expect(useExperienceStore.getState().phase).toBe('home');
  });

  it('removes the cover right away when coming back without WebGL', () => {
    mockWebGL = false;
    useExperienceStore.setState({ phase: 'leaving', cover: 'full' });
    mount();
    act(() => jest.advanceTimersByTime(1));
    expect(useExperienceStore.getState()).toMatchObject({ phase: 'home', cover: 'fading' });
  });
});
