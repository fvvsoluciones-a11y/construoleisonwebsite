/* ============================================================
   CONFIGURACIÓN DE CONSTRUOLEISON
   Aquí se cambian los datos y los precios del cotizador.
   Cada trabajo con "precio: null" no calcula importe: el cliente
   envía la consulta y Construoleison responde con presupuesto a medida.
   ============================================================ */
window.CONFIG = {
  empresa: {
    nombre: "Construoleison",
    razon: "CONSTRUOLEISON S.L.",
    cif: "B-22.912.976",
    direccion: "C/ Bermingham, 25 - 4.º A, 20001 Donostia - San Sebastián (Gipuzkoa)",
    telefono: "604 358 354",
    telefono2: "641 59 01 74",
    email: "construoleison@gmail.com",
    whatsapp: "34604358354" // prefijo país + número, sin espacios ni +
  },

  // IVA: 10 % para obras de renovación y reparación en viviendas si
  // (1) contrata una comunidad de propietarios o un particular para su vivienda,
  // (2) el edificio terminó hace 2 años o más y
  // (3) los materiales aportados no superan el 40 % de la base imponible.
  // En cualquier otro caso, 21 %. (Art. 91.Uno.2.10.º Ley 37/1992 del IVA)
  iva: { reducido: 10, general: 21, materialesHasta40: true },

  validezDias: 30,

  // Precios por unidad SIN IVA (base imponible).
  //   precio   = trabajo con materiales incluidos (Construoleison pone el material)
  //   precioMO = solo mano de obra (el cliente o la empresa pone el material)
  // Si un precio es null, ese caso no calcula importe y se presupuesta a medida.
  // IMPORTANTE: los precioMO están en null a propósito hasta que Construoleison
  // confirme su tarifa de mano de obra. No se inventan cifras.
  trabajos: [
    {
      id: "sate",
      nombre: "Aislamiento térmico exterior (SATE)",
      unidad: "m² de fachada",
      unidadCorta: "m²",
      min: 20, paso: 1,
      precio: 131.63,
      precioMO: null,
      origen: "Media de los presupuestos Aizkorri 38, 40 y 42: 230.592,26 € / 1.751,81 m²"
    },
    {
      id: "balcones",
      nombre: "Reparación de balcones y grietas",
      unidad: "balcones",
      unidadCorta: "balcones",
      min: 1, paso: 1,
      precio: 596.67,
      precioMO: null,
      origen: "Presupuesto PR-2026-084: 3.580,00 € / 6 balcones, con camión cesta y permisos"
    },
    { id: "fachada", nombre: "Rehabilitación general de fachada (sin SATE)", unidad: "m² de fachada", unidadCorta: "m²", min: 20, paso: 1, precio: null, precioMO: null },
    { id: "ite", nombre: "Subsanación de ITE / IEE", unidad: "m² de fachada", unidadCorta: "m²", min: 20, paso: 1, precio: null, precioMO: null },
    { id: "cubierta", nombre: "Cubiertas e impermeabilización", unidad: "m² de cubierta", unidadCorta: "m²", min: 5, paso: 1, precio: null, precioMO: null },
    { id: "garaje", nombre: "Reparación de garajes (techos y pilares)", unidad: "m² de garaje", unidadCorta: "m²", min: 20, paso: 1, precio: null, precioMO: null },
    { id: "reforma", nombre: "Reforma o albañilería en general", unidad: "m²", unidadCorta: "m²", min: 5, paso: 1, precio: null, precioMO: null }
  ]
};
