import axios from 'axios';

const BASE_URL = 'http://localhost:8080/api/v1/pedidos';

class PedidoService {
    crearPedido(items) {
        return axios.post(BASE_URL, { items });
    }

    listarMisPedidos() {
        return axios.get(`${BASE_URL}/mis-pedidos`);
    }

    listarTodos() {
        return axios.get(BASE_URL);
    }

    avanzarEstado(id) {
        return axios.patch(`${BASE_URL}/${id}/estado`);
    }
}

const pedidoService = new PedidoService();

export default pedidoService;
