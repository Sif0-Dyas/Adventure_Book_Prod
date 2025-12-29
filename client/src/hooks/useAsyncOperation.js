import { useState, useCallback } from 'react';

/**
 * Custom hook for handling async operations with loading and error states
 * @param {function} asyncFunction - The async function to execute
 * @param {*} initialData - Initial data value
 * @returns {object} - { data, loading, error, execute, setData, setError }
 */
export const useAsyncOperation = (asyncFunction, initialData = null) => {
    const [data, setData] = useState(initialData);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const execute = useCallback(async (...args) => {
        try {
            setLoading(true);
            setError(null);
            const result = await asyncFunction(...args);
            setData(result);
            return result;
        } catch (err) {
            const errorMessage = err.response?.data?.message || err.message || 'An error occurred';
            setError(errorMessage);
            throw err;
        } finally {
            setLoading(false);
        }
    }, [asyncFunction]);

    const reset = useCallback(() => {
        setData(initialData);
        setError(null);
        setLoading(false);
    }, [initialData]);

    return {
        data,
        loading,
        error,
        execute,
        setData,
        setError,
        reset
    };
};

/**
 * Custom hook for handling multiple async operations
 * @param {Array} asyncFunctions - Array of async functions
 * @returns {object} - { data, loading, error, executeAll }
 */
export const useAsyncOperations = (asyncFunctions) => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const executeAll = useCallback(async (...args) => {
        try {
            setLoading(true);
            setError(null);
            const results = await Promise.all(
                asyncFunctions.map(fn => fn(...args))
            );
            setData(results);
            return results;
        } catch (err) {
            const errorMessage = err.response?.data?.message || err.message || 'An error occurred';
            setError(errorMessage);
            throw err;
        } finally {
            setLoading(false);
        }
    }, [asyncFunctions]);

    return {
        data,
        loading,
        error,
        executeAll,
        setData,
        setError
    };
};