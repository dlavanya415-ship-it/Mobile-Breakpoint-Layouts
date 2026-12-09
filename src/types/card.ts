export type CardCategory = 'task' | 'research' | 'reference' | 'reminder';

export interface FieldCard {
  id: string;
  title: string;
  summary: string;
  category: CardCategory;
  completed: boolean;
  createdAt: string;
}
