// =====================================================================
//  Datos de la pareja. Edita este archivo (o usa crear.html para
//  generarlo) y abre index.html. Todo el contenido sale de aqui.
// =====================================================================
window.PAREJA = {
  nombre1: "Ana",
  nombre2: "Juan",
  // Fecha en que empezo la historia (AAAA-MM-DDTHH:MM)
  desde: "2021-02-14T20:30",
  frase: "Cada dia contigo es mi lugar favorito.",

  cancion: {
    titulo: "Hasta Ese Dia",
    artista: "Lasso",
    portada: "fotos/portada.svg",
    // Pon aqui un mp3 propio, p. ej. "musica/cancion.mp3".
    // Si queda vacio, suena una melodia de demostracion.
    audio: "musica/cancion.mp3"
  },

  historia: [
    { fecha: "2021-02-14", titulo: "El primer cafe", texto: "Un cafe que iba a durar 20 minutos y duro 4 horas.", foto: "fotos/foto1.svg" },
    { fecha: "2021-08-07", titulo: "Atardecer en la playa", texto: "Donde nos dijimos te quiero por primera vez.", foto: "fotos/foto2.svg" },
    { fecha: "2022-05-20", titulo: "Nuestro primer viaje", texto: "Perdimos el tren y fue el mejor dia del viaje.", foto: "fotos/foto3.svg" },
    { fecha: "2023-11-01", titulo: "Nuestra casa", texto: "Cajas por todos lados y una pizza en el piso.", foto: "fotos/foto4.svg" },
    { fecha: "2025-02-14", titulo: "El si", texto: "La pregunta mas facil de responder.", foto: "fotos/foto5.svg" }
  ],

  galeria: [
    "fotos/foto1.svg", "fotos/foto2.svg", "fotos/foto3.svg",
    "fotos/foto4.svg", "fotos/foto5.svg", "fotos/foto6.svg"
  ],

  carta: "Mi amor:\n\nSi pudiera volver a elegir, te elegiria otra vez, en cada version de mi vida. Gracias por los cafes, los viajes, las risas y hasta los trenes perdidos.\n\nEste QR es para que, cuando quieras, vuelvas a todo lo que hemos vivido.\n\nTe quiero.\nJuan",

  sorpresa: {
    // Se desbloquea en esta fecha; antes muestra una cuenta regresiva.
    fecha: "2027-02-14T00:00",
    texto: "Reserva el fin de semana: nos vamos a donde empezo todo. ✈️"
  }
};
