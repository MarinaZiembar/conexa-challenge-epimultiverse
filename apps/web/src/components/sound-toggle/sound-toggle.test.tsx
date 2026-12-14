import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from '../../../test/axe';
import { render } from '../../../test/render';
import { SOUND_URL, SoundToggle } from './sound-toggle';

let play: jest.SpyInstance;
let pause: jest.SpyInstance;

beforeEach(() => {
  play = jest.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
  pause = jest.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => undefined);
});

afterEach(() => jest.restoreAllMocks());

describe('SoundToggle', () => {
  it('starts muted and does not load the music', () => {
    render(<SoundToggle />);
    expect(screen.getByRole('button', { name: 'Música' })).toHaveAttribute('aria-pressed', 'false');
    expect(play).not.toHaveBeenCalled();
  });

  it('plays the intro in a loop and stops it again', async () => {
    render(<SoundToggle />);
    const button = screen.getByRole('button', { name: 'Música' });

    await userEvent.click(button);
    expect(button).toHaveAttribute('aria-pressed', 'true');
    const audio = play.mock.contexts[0] as HTMLAudioElement;
    expect(audio.src).toContain(SOUND_URL);
    expect(audio.loop).toBe(true);

    await userEvent.click(button);
    expect(button).toHaveAttribute('aria-pressed', 'false');
    expect(pause).toHaveBeenCalled();
  });

  it('goes back to muted if the browser blocks the playback', async () => {
    play.mockRejectedValue(new Error('NotAllowedError'));
    render(<SoundToggle />);
    const button = screen.getByRole('button', { name: 'Música' });
    await userEvent.click(button);
    expect(button).toHaveAttribute('aria-pressed', 'false');
  });

  it('stops the music when it leaves the page', async () => {
    const { unmount } = render(<SoundToggle />);
    await userEvent.click(screen.getByRole('button', { name: 'Música' }));
    unmount();
    expect(pause).toHaveBeenCalled();
  });

  it('is translated and has no accessibility violations', async () => {
    const { container } = render(<SoundToggle />, { locale: 'en' });
    expect(screen.getByRole('button', { name: 'Music' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
