'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useId, useRef, useState, type FocusEvent, type KeyboardEvent } from 'react';
import type { CharacterStatus } from '@/features/characters';
import { useCharacterLabels } from '@/features/characters/use-character-labels';
import './status-filter.styles.css';

export type StatusFilterProps = {
  status?: CharacterStatus;
  onChange: (status?: CharacterStatus) => void;
};

const STATUSES: (CharacterStatus | undefined)[] = [undefined, 'alive', 'dead', 'unknown'];

export function StatusFilter({ status, onChange }: StatusFilterProps) {
  const t = useTranslations('search');
  const labels = useCharacterLabels();
  const popoverId = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const label = (option?: CharacterStatus) => (option ? labels.status(option) : t('all'));

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('pointerdown', closeOnOutsideClick);
    root.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus();
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick);
  }, [isOpen]);

  const close = (returnFocus: boolean) => {
    setIsOpen(false);
    if (returnFocus) {
      trigger.current?.focus();
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape' && isOpen) {
      event.stopPropagation();
      close(true);
    }
  };

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!root.current?.contains(event.relatedTarget as Node | null)) {
      setIsOpen(false);
    }
  };

  const choose = (option?: CharacterStatus) => {
    onChange(option);
    close(true);
  };

  return (
    <div
      ref={root}
      className="status-filter"
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
      role="presentation"
    >
      <button
        ref={trigger}
        type="button"
        className="status-filter__trigger"
        aria-label={status ? t('filterButtonActive', { status: label(status) }) : t('filterButton')}
        aria-expanded={isOpen}
        aria-controls={popoverId}
        data-active={status !== undefined}
        onClick={() => setIsOpen((open) => !open)}
      >
        <svg viewBox="0 0 24 24" strokeLinecap="round" aria-hidden="true" focusable="false">
          <path d="M4 6h16M7 12h10M10 18h4" />
        </svg>
      </button>
      <div
        id={popoverId}
        className="status-filter__popover"
        role="group"
        aria-label={t('statusLabel')}
        hidden={!isOpen}
      >
        {STATUSES.map((option) => (
          <button
            key={option ?? 'all'}
            type="button"
            className="status-filter__option"
            aria-pressed={status === option}
            onClick={() => choose(option)}
          >
            <span className="status-filter__check" aria-hidden="true">
              {status === option ? '✓' : ''}
            </span>
            {label(option)}
          </button>
        ))}
      </div>
    </div>
  );
}
