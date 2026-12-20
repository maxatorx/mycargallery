/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from "react";
import PropTypes from 'prop-types';

const UserContext = createContext();
const USER_STORAGE_KEY = "mycargalery_user";

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem(USER_STORAGE_KEY);

    if (!storedUser) {
      return null;
    }

    try {
      return JSON.parse(storedUser);
    } catch {
      localStorage.removeItem(USER_STORAGE_KEY);
      return null;
    }
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
      return;
    }

    localStorage.removeItem(USER_STORAGE_KEY);
  }, [user]);

  const login = (userData) => setUser(userData);
  const logout = () => setUser(null);

  const toggleFavorite = (car) => {
    if (!user) return;

    const isFav = user.favorites?.some((c) => c.id === car.id);
    const newFavs = isFav
      ? user.favorites.filter((c) => c.id !== car.id)
      : [...(user.favorites || []), car];

    setUser({ ...user, favorites: newFavs });
  };

  return (
    <UserContext.Provider value={{ user, setUser, login, logout, toggleFavorite }}>
      {children}
    </UserContext.Provider>
  );
};

UserProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export const useUser = () => useContext(UserContext);
