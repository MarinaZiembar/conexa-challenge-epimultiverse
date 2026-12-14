'use client';

import { Button, EmptyState, Skeleton } from '@epimultiverse/ui';
import { useTranslations } from 'next-intl';
import { useEffect, useId, useRef, useState } from 'react';
import { CharacterGrid } from '../character-grid';
import { OfflineNotice } from '../offline-notice';
import { Pagination } from '../pagination';
import { useCharacters } from '@/features/characters';
import type { Character } from '@/features/characters';
import { useSelectionStore, type Slot } from '@/store/selection.store';
import './character-picker.styles.css';

export type CharacterPickerProps = {
  slot: Slot;
};

const SKELETONS = Array.from({ length: 8 }, (_, index) => index);

function PickerSkeleton() {
  return (
    <div className="character-picker__skeletons">
      {SKELETONS.map((index) => (
        <Skeleton key={index} height="12rem" radius="1.25rem" />
      ))}
    </div>
  );
}

type PickerView = 'loading' | 'offline' | 'error' | 'list';

type QueryState = {
  isPending: boolean;
  isError: boolean;
  isPaused: boolean;
  isPlaceholderData: boolean;
};

export function pickerView({
  isPending,
  isError,
  isPaused,
  isPlaceholderData,
}: QueryState): PickerView {
  if (isPaused && (isPending || isPlaceholderData)) {
    return 'offline';
  }
  if (isPending) {
    return 'loading';
  }
  return isError ? 'error' : 'list';
}

type PickerBodyProps = {
  view: PickerView;
  slot: Slot;
  characters?: Character[];
  onRetry: () => void;
};

function PickerBody({ view, slot, characters = [], onRetry }: PickerBodyProps) {
  const t = useTranslations('picker');
  const tCommon = useTranslations('common');
  const current = useSelectionStore((state) => (slot === 1 ? state.character1 : state.character2));
  const other = useSelectionStore((state) => (slot === 1 ? state.character2 : state.character1));
  const select = useSelectionStore((state) => state.select);

  if (view === 'loading') {
    return <PickerSkeleton />;
  }
  if (view === 'offline') {
    return <OfflineNotice />;
  }
  if (view === 'error') {
    return (
      <EmptyState
        title={t('errorTitle')}
        description={t('errorDescription')}
        action={<Button onClick={onRetry}>{tCommon('retry')}</Button>}
      />
    );
  }
  return (
    <CharacterGrid
      characters={characters}
      label={t('list', { slot })}
      selectedId={current?.id}
      disabledId={other?.id}
      disabledReason={t('alreadySelected', { slot: slot === 1 ? 2 : 1 })}
      onSelect={(character) => select(slot, character)}
    />
  );
}

export function CharacterPicker({ slot }: CharacterPickerProps) {
  const t = useTranslations('picker');
  const titleId = useId();
  const panel = useRef<HTMLElement>(null);
  const [page, setPage] = useState(1);
  const query = useCharacters({ page });
  const { data, isFetching, refetch } = query;
  const view = pickerView(query);
  const close = useSelectionStore((state) => state.close);

  useEffect(() => {
    panel.current?.focus();
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        close();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [close]);

  return (
    <section
      ref={panel}
      role="dialog"
      aria-labelledby={titleId}
      tabIndex={-1}
      className="character-picker"
    >
      <header className="character-picker__header">
        <h2 id={titleId} className="character-picker__title">
          {t('title', { slot })}
        </h2>
        <Button variant="ghost" size="sm" onClick={close} aria-label={t('close')}>
          ✕
        </Button>
      </header>

      <div className="character-picker__body" aria-busy={view === 'loading'}>
        <PickerBody
          view={view}
          slot={slot}
          characters={data?.characters}
          onRetry={() => void refetch()}
        />
      </div>

      {data && data.totalPages > 0 && (
        <footer className="character-picker__footer">
          <span className="character-picker__count">{t('count', { count: data.totalCount })}</span>
          <Pagination
            page={page}
            totalPages={data.totalPages}
            label={t('pagination', { slot })}
            isFetching={isFetching}
            onPageChange={setPage}
          />
        </footer>
      )}
    </section>
  );
}
