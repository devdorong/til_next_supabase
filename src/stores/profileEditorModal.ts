import { create } from 'zustand';
import { combine, devtools } from 'zustand/middleware';

const initialState = {
  isOpen: false,
};

const useProfileEdiotrModalStore = create(
  devtools(
    combine(initialState, set => ({
      actions: {
        open: () => {
          set({ isOpen: true });
        },
        close: () => {
          set({ isOpen: false });
        },
      },
    })),
    { name: 'profileEdiotrModalStore' }
  )
);

// 사용하기 좋도록 별도 hook 으로 뽑기
export const useOpenProfileEditorModal = () => {
  const open = useProfileEdiotrModalStore(store => store.actions.open);
  return open;
};

// 전체 내보내기
export const useProfileEditor = () => {
  const store = useProfileEdiotrModalStore();
  return store;
};
