/// <reference types="vite/client" />

// For path aliases to work with TypeScript
// This file helps TypeScript understand the path aliases defined in tsconfig.json
declare module '@/app/hooks' {
  import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
  import type { RootState, AppDispatch } from '@/app/store';
  
  export const useAppDispatch: () => AppDispatch;
  export const useAppSelector: TypedUseSelectorHook<RootState>;
}

declare module '@/components/common/Pagination' {
  import { FC } from 'react';
  
  interface PaginationProps {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    maxVisiblePages?: number;
    className?: string;
  }
  
  const Pagination: FC<PaginationProps>;
  export default Pagination;
}

declare module '@/components/common/Spinner' {
  import { FC } from 'react';
  
  interface SpinnerProps {
    size?: 'sm' | 'md' | 'lg';
    className?: string;
  }
  
  const Spinner: FC<SpinnerProps>;
  export default Spinner;
}
