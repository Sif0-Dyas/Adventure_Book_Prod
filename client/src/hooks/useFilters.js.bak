import { useState, useCallback } from 'react';

/**
 * Custom hook for managing filter state and operations
 * @param {object} initialFilters - Initial filter values
 * @returns {object} - { filters, updateFilter, resetFilters, setFilters }
 */
export const useFilters = (initialFilters = {}) => {
    const [filters, setFilters] = useState(initialFilters);

    const updateFilter = useCallback((key, value) => {
        setFilters(prev => ({
            ...prev,
            [key]: value
        }));
    }, []);

    const updateFilters = useCallback((updates) => {
        setFilters(prev => ({
            ...prev,
            ...updates
        }));
    }, []);

    const resetFilters = useCallback(() => {
        setFilters(initialFilters);
    }, [initialFilters]);

    const clearFilter = useCallback((key) => {
        setFilters(prev => {
            const newFilters = { ...prev };
            delete newFilters[key];
            return newFilters;
        });
    }, []);

    return {
        filters,
        updateFilter,
        updateFilters,
        resetFilters,
        clearFilter,
        setFilters
    };
};