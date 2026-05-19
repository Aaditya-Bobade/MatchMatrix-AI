import { useContext, useEffect } from "react";
import { AuthContext } from "../auth.contex";
import { login, register, logout, getMe } from "../services/auth.api.js";

export const useAuth = () => {
  const { user, setUser, loading, setLoading } = useContext(AuthContext);

  const handleLogin = async ({ email, password }) => {
    setLoading(true);
    const data = await login({ email, password });
    setUser(data.user);
    setLoading(false);
  };
  const handleRegister = async ({ userName, email, password }) => {
    setLoading(true);
    const data = await register({ userName, email, password });
    setUser(data.user);
    setLoading(false);
  };
  const handleLogout = async () => {
    setLoading(true);
    await logout();
    setUser(null);
    setLoading(false);
  };

  useEffect(() => {
    const getUserAndSet = async () => {
      try {
        const data = await getMe();
        setUser(data.user);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };
    getUserAndSet();
  }, []);

  return { user, loading, handleLogin, handleRegister, handleLogout };
};
