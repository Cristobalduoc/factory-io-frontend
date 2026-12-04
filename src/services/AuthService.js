import axios from 'axios';

const API = 'http://localhost:8080/api/v1';
let refreshRequest = null;

class AuthService {
    async login(username, password) {
        const response = await axios.post(`${API}/auth/login`, {
            username,
            password
        }, {
            withCredentials: true
        });
        return response.data; // { accessToken, tokenType, role }
    }

    async refresh() {
        if (!refreshRequest) {
            refreshRequest = axios.post(`${API}/auth/refresh`, {}, {
                withCredentials: true
            })
                .then((response) => response.data)
                .finally(() => {
                    refreshRequest = null;
                });
        }
        return refreshRequest;
    }

    async logout() {
        await axios.post(`${API}/auth/logout`, {}, {
            withCredentials: true
        });
    }

    async registrarCliente(username, password) {
        const response = await axios.post(`${API}/auth/register`, {
            username,
            password
        });
        return response.data;
    }

    async me(token) {
        const response = await axios.get(`${API}/usuarios/me`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data; // { username, role }
    }
}

const authService = new AuthService();
export default authService;
