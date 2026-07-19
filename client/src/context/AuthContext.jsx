import { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [guestMode, setGuestMode] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userInfo = localStorage.getItem('userInfo');
    if (userInfo) {
      setUser(JSON.parse(userInfo));
    }
    const isGuest = localStorage.getItem('guestMode');
    if (isGuest === 'true') {
      setGuestMode(true);
    }
    setLoading(false);
  }, []);

  const loginWithGoogle = async (googleData) => {
    try {
      const { data } = await axios.post('/api/auth/google', { token: googleData.credential });
      if (data.success) {
        setUser(data.data);
        setGuestMode(false);
        localStorage.setItem('userInfo', JSON.stringify(data.data));
        localStorage.removeItem('guestMode');
        return { success: true };
      }
    } catch (error) {
      console.error(error);
      return { success: false, message: error.response?.data?.message || 'Login failed' };
    }
  };

  const continueAsGuest = () => {
    setGuestMode(true);
    localStorage.setItem('guestMode', 'true');
  };

  const logout = () => {
    setUser(null);
    setGuestMode(false);
    localStorage.removeItem('userInfo');
    localStorage.removeItem('guestMode');
  };

  return (
    <AuthContext.Provider value={{ user, guestMode, loginWithGoogle, continueAsGuest, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
