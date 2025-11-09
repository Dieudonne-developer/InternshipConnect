import React, { createContext, useContext, useState } from 'react';

const MockAuthContext = createContext();

export const MockAuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const login = async (email, password) => {
    setIsLoading(true);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Mock user data based on email domain for testing
    let mockUser;
    if (email.includes('admin')) {
      mockUser = {
        id: '1',
        name: 'Admin User',
        email: email,
        role: 'Admin',
        accountStatus: 'Approved'
      };
    } else if (email.includes('company')) {
      mockUser = {
        id: '2',
        name: 'Company User',
        email: email,
        role: 'Company',
        accountStatus: 'Approved'
      };
    } else if (email.includes('school')) {
      mockUser = {
        id: '3',
        name: 'School User',
        email: email,
        role: 'School',
        accountStatus: 'Approved'
      };
    } else {
      mockUser = {
        id: '4',
        name: 'Student User',
        email: email,
        role: 'Student',
        accountStatus: 'Approved'
      };
    }

    setUser(mockUser);
    setIsAuthenticated(true);
    setIsLoading(false);
    
    return {
      user: mockUser,
      token: 'mock-jwt-token'
    };
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
  };

  const value = {
    user,
    isAuthenticated,
    isLoading,
    login,
    logout,
    register: () => Promise.resolve(),
    clearError: () => {},
    updateUser: () => {}
  };

  return (
    <MockAuthContext.Provider value={value}>
      {children}
    </MockAuthContext.Provider>
  );
};

export const useMockAuth = () => {
  const context = useContext(MockAuthContext);
  if (!context) {
    throw new Error('useMockAuth must be used within a MockAuthProvider');
  }
  return context;
};

