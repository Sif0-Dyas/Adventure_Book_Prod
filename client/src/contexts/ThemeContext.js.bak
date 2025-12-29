import React, { createContext, useContext } from 'react';

const ThemeContext = createContext();

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) {
        // Return default empty theme object to avoid errors
        return {
            currentTheme: 'default',
            changeTheme: () => {},
            themes: {},
            getThemeColors: () => ({}),
            getThemeClasses: (classes) => classes,
            theme: null
        };
    }
    return context;
};

export const ThemeProvider = ({ children }) => {
    const value = {
        currentTheme: 'default',
        changeTheme: () => {},
        themes: {},
        getThemeColors: () => ({}),
        getThemeClasses: (classes) => classes,
        theme: null
    };

    return (
        <ThemeContext.Provider value={value}>
            {children}
        </ThemeContext.Provider>
    );
};