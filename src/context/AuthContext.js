import React, { createContext, useState, useCallback, useEffect } from 'react';
import axios from 'axios';
import authService from '../services/AuthService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [token, setToken] = useState('');
    const [usuario, setUsuario] = useState(null);
    const [rol, setRol] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [errorCierreSesion, setErrorCierreSesion] = useState('');

    useEffect(() => {
        if (token) {
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        } else {
            delete axios.defaults.headers.common['Authorization'];
        }
    }, [token]);

    useEffect(() => {
        let activo = true;

        const restaurarSesion = async () => {
            try {
                const data = await authService.refresh();
                if (!activo) return;

                const perfil = await authService.me(data.accessToken);
                if (activo) {
                    setToken(data.accessToken);
                    setUsuario(perfil.username);
                    setRol(perfil.role);
                }
            } catch (requestError) {
                if (activo) {
                    setToken('');
                    setUsuario(null);
                    setRol(null);
                    if (!axios.isAxiosError(requestError) || requestError.response?.status !== 401) {
                        setError('No se pudo comprobar la sesión. Revisa la conexión con el servidor.');
                    }
                }
            } finally {
                if (activo) setCargando(false);
            }
        };

        restaurarSesion();
        return () => {
            activo = false;
        };
    }, []);

    useEffect(() => {
        const interceptor = axios.interceptors.response.use(
            (response) => response,
            async (requestError) => {
                const originalRequest = requestError.config;
                const esSolicitudAuth = originalRequest?.url?.includes('/auth/');

                if (requestError.response?.status !== 401
                    || !originalRequest
                    || originalRequest._factoryRefreshRetry
                    || esSolicitudAuth) {
                    return Promise.reject(requestError);
                }

                originalRequest._factoryRefreshRetry = true;
                try {
                    const data = await authService.refresh();
                    const perfil = await authService.me(data.accessToken);
                    setToken(data.accessToken);
                    setUsuario(perfil.username);
                    setRol(perfil.role);
                    originalRequest.headers = {
                        ...originalRequest.headers,
                        Authorization: `Bearer ${data.accessToken}`
                    };
                    return axios(originalRequest);
                } catch (refreshError) {
                    if (axios.isAxiosError(refreshError) && refreshError.response?.status === 401) {
                        setToken('');
                        setUsuario(null);
                        setRol(null);
                    } else {
                        setError('No se pudo renovar la sesión. Revisa la conexión con el servidor.');
                    }
                    return Promise.reject(requestError);
                }
            }
        );

        return () => axios.interceptors.response.eject(interceptor);
    }, []);

    const login = useCallback(async (username, password) => {
        setCargando(true);
        setError('');
        let refreshCookieCreated = false;
        try {
            const data = await authService.login(username, password);
            refreshCookieCreated = true;
            const perfil = await authService.me(data.accessToken);
            setToken(data.accessToken);
            setUsuario(perfil.username);
            setRol(perfil.role);
            setErrorCierreSesion('');
            return true;
        } catch (loginError) {
            let cleanupFailed = false;
            if (refreshCookieCreated) {
                try {
                    await authService.logout();
                } catch {
                    cleanupFailed = true;
                }
            }
            if (cleanupFailed) {
                setError('No se pudo completar el inicio de sesión ni invalidar la cookie. Revisa la conexión.');
            } else if (axios.isAxiosError(loginError) && loginError.response?.status === 401) {
                setError('Credenciales incorrectas');
            } else {
                setError('No se pudo iniciar sesión. Revisa la conexión con el servidor.');
            }
            setToken('');
            setUsuario(null);
            setRol(null);
            return false;
        } finally {
            setCargando(false);
        }
    }, []);

    const logout = useCallback(async () => {
        setErrorCierreSesion('');
        try {
            await authService.logout();
        } catch {
            setErrorCierreSesion(
                'No se pudo invalidar la sesión en el servidor. Comprueba la conexión e inténtalo de nuevo.'
            );
        } finally {
            setToken('');
            setUsuario(null);
            setRol(null);
            setError('');
        }
    }, []);

    const consultarPerfil = useCallback(async () => {
        if (!token) return null;
        try {
            const perfil = await authService.me(token);
            setUsuario(perfil.username);
            setRol(perfil.role);
            return perfil;
        } catch (profileError) {
            // Token invalido o expirado: se cierra la sesion.
            if (axios.isAxiosError(profileError) && profileError.response?.status === 401) {
                setToken('');
                setUsuario(null);
                setRol(null);
            } else {
                setError('No se pudo consultar el perfil. Revisa la conexión con el servidor.');
            }
            return null;
        }
    }, [token]);

    const value = {
        token,
        usuario,
        rol,
        cargando,
        error,
        errorCierreSesion,
        isAuthenticated: Boolean(token),
        login,
        logout,
        consultarPerfil
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthContext;
