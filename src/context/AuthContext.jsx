import React, { createContext, useState, useContext, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const queryClient = useQueryClient();

  useEffect(() => {
    const savedUser = localStorage.getItem("user");

    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setIsLoading(false);
  }, []);

  const login = (username) => {
    try {
      const userData = { username, isLoggedIn: true };
      setUser(userData);
      localStorage.setItem("user", JSON.stringify(userData));

      toast.success(`Welcome, ${username}!`, {
        duration: 4000,
        position: "top-center",
        icon: "👋",
      });
    } catch (error) {
      toast.error("Login failed. Please try again.", {
        duration: 4000,
        position: "top-center",
      });
      throw error;
    }
  };

  const logout = () => {
    const username = user?.username;
    setUser(null);
    localStorage.removeItem("user");
    // Clear all cached queries on logout
    queryClient.clear();

    toast.success(`Goodbye, ${username}! Come back soon!`, {
      duration: 3000,
      position: "top-center",
      icon: "👋",
    });
  };

  const value = {
    user,
    login,
    logout,
    isLoading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
