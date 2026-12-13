import type { Ref } from 'react';

export interface ClueListItem {
  id: string;
  number: number;
  direction: 'across' | 'down';
  meaning: string;
  synonym?: string;
  letterCount: number;
  solved: boolean;
  selected?: boolean;
}

export interface ClueListProps {
  items: ClueListItem[];
  onSelect(id: string): void;
  listRef?: Ref<HTMLDivElement>;
}

/** Presentation only; the app supplies clues, completion state and selection. */
export function ClueList({ items, onSelect, listRef }: ClueListProps) {
  const groups = (['across', 'down'] as const).map(direction => ({
    direction,
    title: direction === 'across' ? '가로 문제' : '세로 문제',
    items: items.filter(item => item.direction === direction).sort((a, b) => a.number - b.number),
  }));
  return <div className="mnu-clue-list">
    <div className="mnu-clue-list__headings">
      {groups.map(group => <h3 key={group.direction}>
        <span>{group.title}</span>
        <span className="mnu-clue-list__progress">{group.items.filter(item => item.solved).length} / {group.items.length}</span>
      </h3>)}
    </div>
    <div ref={listRef} className="mnu-clue-list__scroll" role="region" aria-label="문제 목록" tabIndex={0}>
      {groups.map(group => <div className="mnu-clue-list__group" key={group.direction}>
        {group.items.map(item => <button key={item.id} type="button"
          className={`mnu-clue-list__card${item.selected ? ' mnu-clue-list__card--selected' : ''}`}
          disabled={item.solved} onClick={() => onSelect(item.id)}>
          <span className="mnu-clue-list__line">
            <span>{item.solved ? '✓' : `${item.number}.`} {item.meaning}</span>
            <small>{item.letterCount}자</small>
          </span>
          {item.synonym?.trim() && <span className="mnu-clue-list__synonym">동의어: {item.synonym}</span>}
        </button>)}
      </div>)}
    </div>
  </div>;
}
