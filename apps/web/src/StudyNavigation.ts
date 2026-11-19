import {createContext} from 'react';

export type TheoryKind = 'core' | 'theory';
export type TheoryReference = {topicId: string; kind: TheoryKind; anchor?: string};

export function parseTheoryReference(reference: string): TheoryReference | undefined {
  const [address, anchor] = reference.split('#', 2);
  const [topicId, kind] = address.split('/', 2);
  if (topicId && (kind === 'core' || kind === 'theory')) return {topicId, kind, anchor};
}

export const StudyNavigation = createContext({
  material: (_id: string, _anchor?: string, _kind?: TheoryKind) => {},
  problem: (_id: string) => {},
  lab: () => {},
});
