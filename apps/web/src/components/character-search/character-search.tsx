'use client';

import { useTranslations } from 'next-intl';
import { useId, type KeyboardEvent, type Ref } from 'react';
import { StatusFilter } from '../status-filter';
import type { CharacterStatus } from '@/features/characters';
import './character-search.styles.css';

export type CharacterSearchProps = {
  name: string;
  status?: CharacterStatus;
  isTooShort?: boolean;
  inputRef?: Ref<HTMLInputElement>;
  onNameChange: (name: string) => void;
  onStatusChange: (status?: CharacterStatus) => void;
};

export function CharacterSearch({
  name,
  status,
  isTooShort = false,
  inputRef,
  onNameChange,
  onStatusChange,
}: CharacterSearchProps) {
  const t = useTranslations('search');
  const inputId = useId();
  const hintId = useId();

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
      <div className="character-search__row">
        <div className="character-search__field">
          <svg
            className="character-search__icon"
            strokeLinecap="round"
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
            aria-describedby={hintId}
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
        <StatusFilter status={status} onChange={onStatusChange} />
      </div>
      <p id={hintId} className="character-search__hint" aria-live="polite">
        {isTooShort ? t('minLength') : null}
      </p>
    </div>
  );
}
