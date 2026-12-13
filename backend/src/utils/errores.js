/** Error con código de estado HTTP; el manejador central lo convierte en respuesta JSON */
class ErrorHttp extends Error {
  constructor(status, mensaje, errores) {
    super(mensaje);
    this.status = status;
    if (errores) this.errores = errores;
  }
}

const noEncontrado = (recurso) => new ErrorHttp(404, `${recurso} no encontrado`);
const datosInvalidos = (errores) => new ErrorHttp(400, errores.join('. '), errores);

module.exports = { ErrorHttp, noEncontrado, datosInvalidos };
