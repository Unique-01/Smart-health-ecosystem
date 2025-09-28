import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
	const [token, setToken] = useState('');
	const [user, setUser] = useState({ id: null });

	const loginWithToken = (inputToken, userId) => {
		setToken(inputToken || '');
		setUser({ id: userId ? Number(userId) : null });
	};

	const logout = () => {
		setToken('');
		setUser({ id: null });
	};

	const value = { token, user, isAuthenticated: !!token && !!user.id, loginWithToken, logout };
	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}; 