import type { Ref } from 'react';
import type { CrosswordWord } from '@t-crossword/core';
import { ClueList } from '@t-crossword/ui';
import '@t-crossword/ui/puzzle/clue-list.css';

interface HintListSectionProps {
  words: CrosswordWord[];
  solvedWordIds: string[];
  selectedWord: CrosswordWord | null;
  onSelectWord: (word: CrosswordWord) => void;
  listRef?: Ref<HTMLDivElement>;
}

export function HintListSection({ words, solvedWordIds, selectedWord, onSelectWord, listRef }: HintListSectionProps) {
  return <ClueList listRef={listRef} items={words.map(word => ({
    id: word.id,
    number: word.number,
    direction: word.orientation,
    meaning: word.meaning,
    synonym: word.synonym,
    letterCount: word.word.length,
    solved: solvedWordIds.includes(word.id),
    selected: selectedWord?.id === word.id,
  }))} onSelect={id => {
    const word = words.find(word => word.id === id);
    if (word && !solvedWordIds.includes(id)) onSelectWord(word);
  }} />;
}
