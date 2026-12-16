/*
 * Configuración de la app Botiquín Urgencia.
 *
 * api: pega aquí la URL de la "Aplicación web" de Google Apps Script
 *      (termina en /exec). Si queda vacía, la app funciona en MODO DEMOSTRACIÓN:
 *      los datos quedan solo en el dispositivo que la usa.
 */
window.BOTIQUIN = {
  api: 'https://script.google.com/macros/s/AKfycbyuC-o9_oD7slq8boxZiRIhs4nl_2LPIzCRW8bIhChXppEgaY1vmR-A34SIcvEePD2eag/exec',
  titulo: 'Botiquín Urgencia',
  subtitulo: 'Urgencia General · Salvo Providencia',
  cambioDia: '08:00',   // inicio del Turno Largo
  cambioNoche: '20:00'  // inicio del Turno Noche
};
