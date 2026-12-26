/**
 * Historia que aparece en la página de inicio. Para agregar un hecho, copia un bloque y cámbialo:
 * se ordena como está escrito. Sin `place`, el mapa resalta todo el país.
 */
export const HISTORY = [
  {
    id: 'copan',
    date: '300 a 900',
    title: 'Copán, ciudad maya',
    text: 'En el valle del río Copán creció una de las grandes ciudades mayas. Su Escalera de los Jeroglíficos se terminó en el año 755. La ciudad fue abandonada a comienzos del siglo X y desde 1980 es Patrimonio Mundial.',
    place: { name: 'Copán', lat: 14.838, lon: -89.142 },
    source: { name: 'UNESCO', url: 'https://whc.unesco.org/es/list/129' },
  },
  {
    id: 'colon',
    date: '1502',
    title: 'Colón llega a Guanaja y Trujillo',
    text: 'En su cuarto viaje, Cristóbal Colón llegó a la isla de Guanaja el 30 de julio. El 14 de agosto, cerca de la actual Trujillo, se celebró la primera misa en tierra firme del continente.',
    place: { name: 'Trujillo', lat: 15.917, lon: -85.954 },
    source: { name: 'La Prensa', url: 'https://www.laprensa.hn/honduras/trujillo-aniversario-cincosiglos-abandono-ciudadprimada-EJ25790620' },
  },
  {
    id: 'lempira',
    date: '1537',
    title: 'La resistencia de Lempira',
    text: 'El líder lenca Lempira encabezó un gran levantamiento contra la conquista española desde el peñol de Cerquín, donde murió. Cómo ocurrió su muerte todavía se discute. La moneda nacional lleva su nombre.',
    place: { name: 'Peñol de Cerquín', lat: 14.2, lon: -88.45 },
    source: { name: 'El Heraldo', url: 'https://www.elheraldo.hn/tegucigalpa/centros-educativos-mantienen-viva-memoria-heroe-nacional-lempira-JA31463569' },
  },
  {
    id: 'garifunas',
    date: '1797',
    title: 'La llegada del pueblo garífuna',
    text: 'El 12 de abril, los garífunas expulsados por los ingleses de la isla de San Vicente desembarcaron en Roatán. De ahí poblaron la costa del Caribe. Su lengua, su danza y su música son Patrimonio Inmaterial de la Humanidad.',
    place: { name: 'Roatán', lat: 16.36, lon: -86.42 },
    source: { name: 'La Prensa', url: 'https://www.laprensa.hn/honduras/satuye-garifunas-honduras-punta_gorda-FDLP1171127' },
  },
  {
    id: 'independencia',
    date: '1821',
    title: 'La independencia',
    text: 'El acta se firmó en Guatemala el 15 de septiembre, redactada por el hondureño José Cecilio del Valle. La noticia tardó trece días en llegar: Comayagua y Tegucigalpa la conocieron el 28 de septiembre.',
    place: { name: 'Comayagua', lat: 14.451, lon: -87.638 },
    source: { name: 'La Prensa', url: 'https://www.laprensa.hn/honduras/hechos-historicos-independencia-205-pais-desfiles-centroamerica-FC32036535' },
  },
  {
    id: 'federacion',
    date: '1824 a 1838',
    title: 'Morazán y la unión centroamericana',
    text: 'La primera Asamblea Constituyente del estado se reunió en Cedros en 1824, dentro de la República Federal de Centroamérica. Francisco Morazán, nacido en Tegucigalpa, llegó a presidirla. Honduras se separó en 1838.',
    place: { name: 'Cedros', lat: 14.593, lon: -87.118 },
    source: { name: 'La Prensa', url: 'https://www.laprensa.hn/honduras/hechos-historicos-independencia-205-pais-desfiles-centroamerica-FC32036535' },
  },
  {
    id: 'bandera',
    date: '1866',
    title: 'Las cinco estrellas',
    text: 'El 16 de febrero, durante la presidencia de José María Medina, se creó la Bandera Nacional: dos franjas azules, una blanca y cinco estrellas en el centro, inspirada en la de la antigua federación.',
    source: { name: 'Tunota', url: 'https://www.tunota.com/honduras-hoy/cuando-creo-bandera-nacional-cambio-desde-entonces-2026-08-31' },
  },
  {
    id: 'capital',
    date: '1880',
    title: 'Tegucigalpa, capital «por ahora»',
    text: 'El 30 de octubre, con Marco Aurelio Soto en la presidencia, la capital pasó de Comayagua a Tegucigalpa. El decreto decía que el cambio era «por ahora». Nunca se revirtió.',
    place: { name: 'Tegucigalpa', lat: 14.083, lon: -87.207 },
    source: { name: 'Tunota', url: 'https://www.tunota.com/honduras-hoy/amor-o-plata-el-misterio-detras-del-traslado-de-la-capital-2026-10-06' },
  },
  {
    id: 'voto',
    date: '1957',
    title: 'Las mujeres votan por primera vez',
    text: 'Un decreto de 1955 reconoció la participación política de las mujeres. Dos años después pudieron votar y ser elegidas.',
    source: { name: 'La Prensa', url: 'https://www.laprensa.hn/honduras/hechos-historicos-independencia-205-pais-desfiles-centroamerica-FC32036535' },
  },
  {
    id: 'mitch',
    date: '1998',
    title: 'El huracán Mitch',
    text: 'Entre finales de octubre y comienzos de noviembre, Mitch afectó cerca del 90 % del territorio. Naciones Unidas registró 5,657 personas muertas y 8,058 desaparecidas.',
    source: { name: 'La Prensa', url: 'https://www.laprensa.hn/honduras/hechos-historicos-independencia-205-pais-desfiles-centroamerica-FC32036535' },
  },
]

export const UNIVERSITY = [
  {
    date: '1986',
    title: 'Nace UNITEC',
    text: 'La Universidad Tecnológica Centroamericana se fundó el 17 de diciembre como institución privada sin fines de lucro. Las clases empezaron con 69 estudiantes.',
    source: { name: 'UNITEC', url: 'https://www.unitec.edu/assets/pdf/memoria-de-sostenibilidad-2023-2024.pdf' },
  },
  {
    date: '2005',
    title: 'Nace Ceutec',
    text: 'En marzo, un grupo de líderes de UNITEC creó en Tegucigalpa el Centro Universitario Tecnológico, para quienes trabajan mientras estudian. Combina clases presenciales y en línea.',
    source: { name: 'Ceutec', url: 'https://ceutec.hn/blog/ceutec-cumple-20-anos-impulsando-suenos/' },
  },
  {
    date: '2020',
    title: 'Fundación Nasser',
    text: 'La red Laureate, a la que UNITEC pertenecía desde 2005, transfirió la administración de la universidad a la Fundación Nasser.',
    source: { name: 'UNITEC', url: 'https://www.unitec.edu/assets/pdf/memoria-de-sostenibilidad-2021-2022.pdf' },
  },
  {
    date: '2026',
    title: 'Cinco sedes en tres ciudades',
    text: 'Ceutec suma más de 15,000 estudiantes. El 59 % trabaja mientras estudia y el 52 % es la primera generación de su familia que llega a la universidad.',
    source: { name: 'El Libertador', url: 'https://ellibertador.hn/2026/11/05/ceutec-es-reconocida-como-marca-top-of-mind-2026-por-revista-summa/' },
  },
]

export const CAMPUSES = [
  { city: 'Tegucigalpa', names: 'El Prado y Centroamérica' },
  { city: 'San Pedro Sula', names: 'Central y Norte' },
  { city: 'La Ceiba', names: 'La Ceiba' },
]
