'use client';

import { useTranslations } from 'next-intl';
import { useId, type KeyboardEvent, type Ref } from 'react';
import type { CharacterStatus } from '@/features/characters';
import { useCharacterLabels } from '@/features/characters/use-character-labels';
import './character-search.styles.css';

export type CharacterSearchProps = {
  name: string;
  status?: CharacterStatus;
  inputRef?: Ref<HTMLInputElement>;
  onNameChange: (name: string) => void;
  onStatusChange: (status?: CharacterStatus) => void;
};

const STATUSES: (CharacterStatus | undefined)[] = [undefined, 'alive', 'dead', 'unknown'];

export function CharacterSearch({
  name,
  status,
  inputRef,
  onNameChange,
  onStatusChange,
}: CharacterSearchProps) {
  const t = useTranslations('search');
  const labels = useCharacterLabels();
  const inputId = useId();

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape' && name) {
      event.preventDefault();
      event.stopPropagation();
      onNameChange('');
    }
  };

  return (
    <div className="character-search">
      <label htmlFor={inputId} className="character-search__label">
        {t('label')}
      </label>
      <div className="character-search__field">
        <svg
          className="character-search__icon"
          viewBox="0 0 24 24"
          aria-hidden="true"
          focusable="false"
        >
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m15.5 15.5 5 5" />
        </svg>
        <input
          ref={inputRef}
          id={inputId}
          type="search"
          className="character-search__input"
          placeholder={t('placeholder')}
          autoComplete="off"
          spellCheck={false}
          value={name}
          onChange={(event) => onNameChange(event.target.value)}
          onKeyDown={handleKeyDown}
        />
        {name && (
          <button
            type="button"
            className="character-search__clear"
            aria-label={t('clearText')}
            onClick={() => onNameChange('')}
          >
            <span aria-hidden="true">✕</span>
          </button>
        )}
      </div>
      <div className="character-search__statuses" role="group" aria-label={t('statusLabel')}>
        {STATUSES.map((option) => (
          <button
            key={option ?? 'all'}
            type="button"
            className="character-search__status"
            data-status={option ?? 'all'}
            aria-pressed={status === option}
            onClick={() => onStatusChange(option)}
          >
            {option ? labels.status(option) : t('all')}
          </button>
        ))}
      </div>
    </div>
  );
}
