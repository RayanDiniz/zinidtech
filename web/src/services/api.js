import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost/zinidtech/api/v1/servico/mostrar',
});

export default api;