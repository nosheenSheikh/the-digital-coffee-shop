import { useState, useEffect, useCallback } from 'react';
import type { MenuItem } from '@coffee-shop/types';

interface MenuState {
  items: MenuItem[];
  loading: boolean;
  error: string | null;
}

interface UseMenuOptions {
  category?: 'beverage' | 'food' | 'pastry';
}

interface UseMenuReturn extends MenuState {
  refetch: () => void;
}

const API_BASE_URL = 'http://localhost:3000';

/**
 * Custom hook to fetch and manage menu data from the backend API
 * 
 * @param options - Optional configuration including category filter
 * @returns Menu state with items, loading, error, and refetch function
 * 
 * @example
 * const { items, loading, error, refetch } = useMenu();
 * const { items: beverages } = useMenu({ category: 'beverage' });
 */
export function useMenu(options?: UseMenuOptions): UseMenuReturn {
  const [state, setState] = useState<MenuState>({
    items: [],
    loading: true,
    error: null,
  });

  const fetchMenu = useCallback(async () => {
    setState({ items: [], loading: true, error: null });

    try {
      const url = new URL(`${API_BASE_URL}/v1/menu`);
      if (options?.category) {
        url.searchParams.set('category', options.category);
      }

      const response = await fetch(url.toString());

      if (!response.ok) {
        // Handle RFC 9457 error format
        const errorData = await response.json();
        const errorMessage = [errorData.title, errorData.detail]
          .filter(Boolean)
          .join(': ');
        throw new Error(errorMessage || 'Failed to fetch menu');
      }

      const data = await response.json();
      
      setState({
        items: data.items ?? [],
        loading: false,
        error: null,
      });
    } catch (err) {
      setState({
        items: [],
        loading: false,
        error: err instanceof Error ? err.message : 'An error occurred',
      });
    }
  }, [options?.category]);

  useEffect(() => {
    fetchMenu();
  }, [fetchMenu]);

  return {
    ...state,
    refetch: fetchMenu,
  };
}
