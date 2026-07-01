const { Router } = require('express');
const { crearVenta, listarVentasHoy } = require('../controllers/ventas.controller');

const router = Router();

router.get('/hoy', listarVentasHoy);
router.post('/', crearVenta);

module.exports = router;
