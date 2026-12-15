'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import './sound-toggle.styles.css';

export const SOUND_URL = '/audio/rick-and-morty-intro.mp3';
const VOLUME = 0.5;

function createAudio() {
  const audio = new Audio(SOUND_URL);
  audio.loop = true;
  audio.volume = VOLUME;
  return audio;
}

export function SoundToggle() {
  const t = useTranslations('header');
  const [isOn, setIsOn] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);

  useEffect(() => () => audio.current?.pause(), []);

  const toggle = () => {
    if (isOn) {
      audio.current?.pause();
      setIsOn(false);
      return;
    }
    audio.current ??= createAudio();
    setIsOn(true);
    audio.current.play().catch(() => setIsOn(false));
  };

  return (
    <button
      type="button"
      className="sound-toggle"
      aria-label={t('sound')}
      title={t('sound')}
      aria-pressed={isOn}
      onClick={toggle}
    >
      <svg
        viewBox="0 0 24 24"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path className="sound-toggle__speaker" d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
        {isOn ? (
          <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
        ) : (
          <path d="M16 9.5l5 5M21 9.5l-5 5" />
        )}
      </svg>
    </button>
  );
}
