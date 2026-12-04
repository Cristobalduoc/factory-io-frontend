import axios from 'axios';

const BASE_URL = 'http://localhost:8080/api/v1/categorias';

class CategoriaService {
    getAllCategorias() {
        return axios.get(BASE_URL);
    }
    createCategoria(categoria) {
        return axios.post(BASE_URL, categoria);
    }
    updateCategoria(id, categoria) {
        return axios.put(`${BASE_URL}/${id}`, categoria);
    }
    deleteCategoria(id) {
        return axios.delete(`${BASE_URL}/${id}`);
    }
}

const categoriaService = new CategoriaService();

export default categoriaService;
