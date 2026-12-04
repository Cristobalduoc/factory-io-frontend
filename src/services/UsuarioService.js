import axios from 'axios';

const BASE_URL = 'http://localhost:8080/api/v1/usuarios';

class UsuarioService {
    getAllUsuarios() {
        return axios.get(BASE_URL);
    }

    createUsuario(usuario) {
        return axios.post(BASE_URL, usuario);
    }

    updateRol(id, rol) {
        return axios.put(`${BASE_URL}/${id}/rol`, { rol });
    }
}

const usuarioService = new UsuarioService();

export default usuarioService;
