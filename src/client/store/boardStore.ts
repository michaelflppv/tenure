import { create } from 'zustand';
import { ApplicationStage, type Application } from '../models/application';
import type { PublicJobPosting as JobPosting, PostingFilters } from '../models/jobPosting';
import {
  findApplicationInCards,
  mapApplicationCards,
  someApplicationInCards,
  type ApplicationCards,
} from '@/components/kanban/types';

interface BoardState {
  /** Applications grouped by stage. This is the source of truth for column rendering. */
  cards: ApplicationCards;
  /** The application whose detail panel is currently open. Null means panel is closed. */
  selectedApplicationId: string | null;
  /** The job posting whose detail panel is currently open. Null means panel is closed. */
  selectedPostingId: string | null;
  /** Whether the auth-prompt dialog is currently visible. */
  authPromptOpen: boolean;
  /** Current filter values for the Job Search panel's posting query. */
  searchFilters: PostingFilters;
  /** True while the PostingDetailPanel is crossfading into ApplicationDetailPanel. */
  postingToAppTransition: boolean;
}

interface BoardActions {
  /** Replace the entire cards map with data fresh from the server. */
  setCards: (applications: Application[]) => void;
  /** Move a card from one column to another optimistically (before the server confirms). */
  optimisticMove: (id: string, fromStage: ApplicationStage, toStage: ApplicationStage) => void;
  /** Undo an optimistic move by moving the card back to its original column. */
  rollback: (id: string, fromStage: ApplicationStage, toStage: ApplicationStage) => void;
  /** Add a temporary application card as soon as a Job Search posting is dropped onto a stage. */
  optimisticCreateFromPosting: (
    tempId: string,
    posting: JobPosting,
    stage: ApplicationStage,
  ) => void;
  /** Replace a temporary create card with the Application returned by the server. */
  replaceOptimisticCreate: (tempId: string, application: Application) => void;
  /** Remove a temporary create card when the server rejects the create request. */
  rollbackOptimisticCreate: (tempId: string, stage: ApplicationStage) => void;
  /** Open the application detail panel, closing the posting panel if open. */
  selectApplication: (id: string | null) => void;
  /** Open the posting detail panel, closing the application panel if open. */
  selectPosting: (id: string | null) => void;
  /** Show the auth prompt dialog. */
  openAuthPrompt: () => void;
  /** Mark that the next panel change is a posting - application in-place transition. */
  beginPostingToAppTransition: () => void;
  /** Reset the transition flag after the crossfade animation completes. */
  endPostingToAppTransition: () => void;
  /** Hide the auth prompt dialog. */
  closeAuthPrompt: () => void;
  /** Update the search panel filter state. */
  setSearchFilters: (filters: PostingFilters) => void;
  /** Remove a card from whichever stage column it currently occupies, before the server confirms deletion. */
  optimisticRemove: (id: string) => void;
  /** Restore a card that was optimistically removed, back into its original stage column. */
  optimisticRestore: (id: string, stage: ApplicationStage, card: Application) => void;
}

const emptyCards = (): ApplicationCards => ({
  [ApplicationStage.Saved]: [],
  [ApplicationStage.Applied]: [],
  [ApplicationStage.Interview]: [],
  [ApplicationStage.Offer]: [],
  [ApplicationStage.Rejected]: [],
  [ApplicationStage.Accepted]: [],
});

export const useBoardStore = create<BoardState & BoardActions>(set => ({
  cards: emptyCards(),
  selectedApplicationId: null,
  selectedPostingId: null,
  authPromptOpen: false,
  searchFilters: {},
  postingToAppTransition: false,

  setCards: applications => {
    const grouped = emptyCards();
    for (const app of applications) {
      grouped[app.applicantStage]?.push(app);
    }
    set({ cards: grouped });
  },

  optimisticMove: (id, fromStage, toStage) =>
    set(state => {
      const fromList = state.cards[fromStage];
      const card = fromList.find(c => c.id === id);
      if (!card) return state;

      return {
        cards: {
          ...state.cards,
          [fromStage]: fromList.filter(c => c.id !== id),
          [toStage]: [...state.cards[toStage], { ...card, applicantStage: toStage }],
        },
      };
    }),

  rollback: (id, fromStage, toStage) =>
    set(state => {
      const toList = state.cards[toStage];
      const card = toList.find(c => c.id === id);
      if (!card) return state;

      return {
        cards: {
          ...state.cards,
          [toStage]: toList.filter(c => c.id !== id),
          [fromStage]: [...state.cards[fromStage], { ...card, applicantStage: fromStage }],
        },
      };
    }),

  optimisticCreateFromPosting: (tempId, posting, stage) =>
    set(state => {
      const alreadyTracked = someApplicationInCards(
        state.cards,
        card => card.id === tempId || card.jobPostingId === posting.id,
      );
      if (alreadyTracked) return state;

      const now = new Date().toISOString();
      const temporaryApplication: Application = {
        id: tempId,
        jobPostingId: posting.id,
        companyId: posting.companyId,
        companyName: posting.companyName,
        jobTitle: posting.title,
        location: posting.location,
        contractType: posting.contractType,
        workArrangement: posting.workArrangement,
        salaryMin: posting.salaryMin,
        salaryMax: posting.salaryMax,
        currency: posting.currency,
        applicantStage: stage,
        updatedAt: now,
      };

      return {
        cards: {
          ...state.cards,
          [stage]: [...state.cards[stage], temporaryApplication],
        },
      };
    }),

  replaceOptimisticCreate: (tempId, application) =>
    set(state => {
      let replacedTemporaryCard = false;
      const cards = mapApplicationCards(state.cards, (_stage, list) =>
        list
          .filter(c => c.id !== application.id)
          .map(c => {
            if (c.id !== tempId) return c;
            replacedTemporaryCard = true;
            return application;
          }),
      );

      return {
        cards: {
          ...cards,
          [application.applicantStage]: replacedTemporaryCard
            ? cards[application.applicantStage]
            : [...cards[application.applicantStage], application],
        },
      };
    }),

  rollbackOptimisticCreate: (tempId, stage) =>
    set(state => ({
      cards: {
        ...state.cards,
        [stage]: state.cards[stage].filter(c => c.id !== tempId),
      },
    })),

  // Clears selectedPostingId so only one detail panel is ever open at a time.
  selectApplication: id => set({ selectedApplicationId: id, selectedPostingId: null }),

  // Clears selectedApplicationId so only one detail panel is ever open at a time.
  selectPosting: id => set({ selectedPostingId: id, selectedApplicationId: null }),

  openAuthPrompt: () => set({ authPromptOpen: true }),
  closeAuthPrompt: () => set({ authPromptOpen: false }),

  beginPostingToAppTransition: () => set({ postingToAppTransition: true }),
  endPostingToAppTransition: () => set({ postingToAppTransition: false }),

  setSearchFilters: filters => set({ searchFilters: filters }),

  optimisticRemove: id =>
    set(state => {
      const exists = findApplicationInCards(state.cards, id);
      if (!exists) return state;
      const updatedCards = mapApplicationCards(state.cards, (_stage, list) =>
        list.filter(c => c.id !== id),
      );
      return { cards: updatedCards };
    }),

  optimisticRestore: (_id, stage, card) =>
    set(state => {
      if (!state.cards[stage]) return state;
      if (state.cards[stage].some(c => c.id === card.id)) return state;
      return {
        cards: {
          ...state.cards,
          [stage]: [...state.cards[stage], card],
        },
      };
    }),
}));
