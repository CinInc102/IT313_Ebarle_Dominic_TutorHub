import { create } from 'zustand';
import type { Category } from '../types/tutoring';

type FilterState = {
  selectedCategory: Category | 'All';
  setSelectedCategory: (category: Category | 'All') => void;
  resetFilter: () => void;
};

export const useFilterStore = create<FilterState>((set) => ({
  selectedCategory: 'All',

  setSelectedCategory: (category) =>
    set({ selectedCategory: category }),

  resetFilter: () =>
    set({ selectedCategory: 'All' }),
}));