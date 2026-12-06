import type { StopTexts } from '../content';

/** Each stop of both routes, by id: its name, the line when it's reached, and its facts. */
export const routeStops: StopTexts = {
  iceland: {
    name: 'Islandia',
    note: 'Rumbo al sur, la ruta pasa por Islandia, hogar de una de las colonias de charrán ártico más grandes del mundo.',
    facts: [
      'En Islandia al charrán ártico le dicen kría, por el sonido de su llamado.',
      'Los charranes que anidan se lanzan en picada contra quien se acerque demasiado, así que quienes caminan cerca de las colonias a veces llevan un palo sobre la cabeza.',
      'A mitad del verano el sol apenas se pone aquí, así que los charranes pueden pescar casi a toda hora.',
    ],
  },
  'north-atlantic': {
    name: 'La escala del Atlántico Norte',
    note: 'Los charranes rastreados se detienen aquí durante semanas y se alimentan bien antes del largo trayecto al sur.',
    facts: [
      'Nadie conocía esta escala hasta que en 2007 unos rastreadores diminutos, puestos a charranes de Groenlandia, los mostraron dando vueltas sobre esta zona del océano.',
      'Los charranes de Groenlandia pasan unos 25 días aquí, alimentándose bien antes del largo trayecto al sur.',
      'Los charranes de Islandia y de los Países Bajos también paran aquí, aunque las aves neerlandesas solo se quedan como una semana.',
    ],
  },
  azores: {
    name: 'Las Azores',
    note: 'Islas en medio del océano, un raro pedazo de tierra junto al que pasan los charranes camino al sur.',
    facts: [
      'Las Azores son nueve islas volcánicas, a unos 1,400 km al oeste de Portugal.',
      'Aquí anidan el charrán común y el charrán rosado, y las islas son uno de los lugares más importantes de Europa para el charrán rosado.',
    ],
  },
  canaries: {
    name: 'Las islas Canarias',
    note: 'Frente al noroeste de África, la fresca corriente de Canarias corre hacia el sur, y los charranes la siguen hacia los trópicos.',
    facts: [
      'La isla más cercana está a solo unos 100 km de la costa de Marruecos.',
      'El Teide, en Tenerife, con 3,715 m, es la montaña más alta de España.',
      'Las islas deben su nombre a los perros (canis en latín), no a las aves. El canario recibió su nombre por las islas.',
    ],
  },
  'cape-verde': {
    name: 'Cabo Verde',
    note: 'Los charranes siguen al sur más allá de estas islas, hacia el lugar donde sus rutas se separan.',
    facts: [
      'Diez islas volcánicas se encuentran a unos 570 km de la costa de África Occidental.',
      'La pardela de Cabo Verde, un ave marina que no se reproduce en ningún otro lugar del mundo, anida en estas islas.',
    ],
  },
  bijagos: {
    name: 'Las islas Bijagós',
    note: 'Por aquí las rutas se separan: la mayoría de los charranes rastreados siguió la costa africana, y algunos cruzaron el océano hasta Brasil.',
    facts: [
      'El archipiélago, frente a Guinea-Bisáu, tiene 88 islas e islotes, y solo unos 20 están habitados.',
      'Sus planicies de marea reciben a cientos de miles de aves playeras en invierno, una de las mayores concentraciones de África Occidental.',
      'Los hipopótamos de aquí nadan en el mar entre las islas, algo que casi no hacen en ningún otro lugar.',
    ],
  },
  'cape-palmas': {
    name: 'Cabo Palmas',
    note: 'En el extremo sur de Liberia la costa gira al este y empieza el golfo de Guinea.',
    facts: [
      'Los geógrafos marcan desde aquí el límite occidental del golfo de Guinea.',
      'La ciudad de Harper, en el cabo, nació en la década de 1830 como Maryland en África, una colonia fundada por afroamericanos liberados de la esclavitud.',
    ],
  },
  'gulf-of-guinea': {
    name: 'Santo Tomé y el golfo de Guinea',
    note: 'La ruta cruza el ecuador en el golfo de Guinea, junto a las islas volcánicas de Santo Tomé y Príncipe.',
    facts: [
      'El ecuador y el meridiano de Greenwich se cruzan en este golfo, mar adentro al sur de Ghana.',
      'El ecuador atraviesa el islote das Rolas, una pequeña isla junto a Santo Tomé.',
      'Santo Tomé y Príncipe es el segundo país más pequeño de África.',
    ],
  },
  angola: {
    name: 'La costa de Angola',
    note: 'Al sur del ecuador, los charranes siguen aguas frías y ricas en peces por la costa de Angola.',
    facts: [
      'La corriente de Benguela, la corriente fría que alimenta a los charranes hasta el Cabo, lleva el nombre del puerto angoleño de Benguela.',
      'En el extremo sur de Angola, el desierto de Namib llega hasta el mar.',
      'La moneda del país, el kwanza, toma su nombre del río Kwanza.',
    ],
  },
  namibia: {
    name: 'La costa de Namibia',
    note: 'Los charranes rastreados se quedan un tiempo en la fría y rica corriente de Benguela, alimentándose para el océano Austral.',
    facts: [
      'La fría corriente de Benguela fluye hacia el norte por esta costa y trae agua rica desde las profundidades.',
      'El Namib, uno de los desiertos más antiguos de la Tierra, llega hasta el mar aquí.',
      'El charrán de Damara, uno de los charranes más pequeños del mundo, anida en las llanuras de grava cerca de la orilla.',
    ],
  },
  'cape-town': {
    name: 'Ciudad del Cabo',
    note: 'En la punta de África, la ruta gira hacia el océano Austral.',
    facts: [
      'Mucha gente dice que los océanos Atlántico e Índico se juntan en Cape Point, aunque el límite oficial está en el cabo de las Agujas, más al este.',
      'El charrán antártico, pariente cercano del charrán ártico, pasa el invierno austral en estas costas.',
    ],
  },
  'polar-front': {
    name: 'El Frente Polar Antártico',
    note: 'Aquí el agua fría del océano Austral se desliza bajo el agua más cálida del norte, y el mar se enfría en poca distancia.',
    facts: [
      'Los marinos llamaron a estas latitudes los Cuarenta Rugientes y los Cincuenta Aulladores, por los vientos que soplan casi sin parar alrededor del planeta.',
      'El frente rodea toda la Antártida sin interrupción, más o menos entre los 50 y los 60 grados sur.',
    ],
  },
  'maud-land': {
    name: 'El hielo frente a la Tierra de la Reina Maud',
    note: 'La mayoría de los charranes rastreados de Groenlandia se desvió al este antes de llegar al hielo, y luego giró al oeste siguiendo su borde.',
    facts: [
      'Esta costa lleva el nombre de la reina Maud de Noruega, esposa del rey Haakon VII.',
      'El hielo marino alrededor de la Antártida crece hasta unos 18 millones de km² cada invierno y se reduce a unos 3 millones de km² al final del verano.',
      'Los charranes rastreados llegaron al hielo en noviembre, cuando empezaba a romperse con el verano austral.',
    ],
  },
  brunt: {
    name: 'La barrera de hielo Brunt',
    note: 'Durante el verano austral, los charranes avanzan despacio hacia el oeste por el hielo, alimentándose en el camino.',
    facts: [
      'La estación Halley, del British Antarctic Survey, se alza sobre este hielo flotante con patas y esquís, para poder remolcarla a un lugar más seguro.',
      'En 1985, científicos de Halley publicaron el descubrimiento del agujero en la capa de ozono.',
      'En 2023 se desprendió de la barrera un trozo de unos 1,550 km², que se convirtió en un nuevo iceberg.',
    ],
  },
  weddell: {
    name: 'El mar de Weddell',
    note: 'Los charranes pasan aquí el verano austral, junto al hielo, con luz de día casi constante.',
    facts: [
      'El mar lleva el nombre de James Weddell, un cazador de focas británico que navegó por él en 1823.',
      'Su hielo aplastó el barco de Shackleton, el Endurance, en 1915. Los restos se encontraron en 2022, a unos 3,000 m de profundidad.',
      'Con verano en los dos extremos del viaje, el charrán ártico ve más luz de día que cualquier otro animal.',
    ],
  },
  peninsula: {
    name: 'La península Antártica',
    note: 'En el límite oeste de su zona de verano, los charranes llegan al largo brazo de la Antártida que apunta hacia Sudamérica.',
    facts: [
      'El paso Drake, de unos 800 km de ancho, separa la península del cabo de Hornos.',
      'Desde la década de 1950, su lado oeste se ha calentado más rápido que casi cualquier otro lugar del hemisferio sur.',
      'El charrán antártico anida aquí; el charrán ártico, que solo viene de visita en el verano austral, nunca lo hace.',
    ],
  },
  'south-orkney': {
    name: 'Las islas Orcadas del Sur',
    note: 'La última parada junto al hielo. Los charranes rastreados partieron al norte desde estas aguas a mediados de abril.',
    facts: [
      'La base argentina Orcadas, en la isla Laurie, tiene personal desde 1904, más tiempo que cualquier otra estación de la Antártida.',
      'Los cazadores de focas George Powell y Nathaniel Palmer descubrieron las islas en 1821.',
      'En 2009, el mar al sur de las islas se convirtió en la primera área marina protegida creada por completo en alta mar.',
    ],
  },
  'south-georgia': {
    name: 'Georgia del Sur',
    note: 'Una isla salvaje famosa por sus aves marinas, en el borde del océano Austral que los charranes dejan atrás camino al norte.',
    facts: [
      'El explorador Ernest Shackleton está enterrado en Grytviken, la antigua estación ballenera de la isla.',
      'Aquí se reproducen millones de aves marinas, focas y pingüinos, entre ellos el pingüino rey y el albatros errante.',
    ],
  },
  tristan: {
    name: 'Tristán de Acuña',
    note: 'De regreso a casa, los charranes dan la vuelta al Atlántico Sur en sentido antihorario, junto a la isla habitada más remota de la Tierra.',
    facts: [
      'Unas 250 personas viven aquí, a unos 2,400 km de Ciudad del Cabo, todas en un solo pueblo, Edimburgo de los Siete Mares.',
      'En 1961 una erupción volcánica obligó a toda la isla a irse a Inglaterra durante dos años.',
      'La cercana isla Gough es una de las islas de aves marinas más importantes del mundo.',
    ],
  },
  'st-helena': {
    name: 'Santa Elena',
    note: 'Llevados por los vientos alisios, los charranes giran al noroeste junto a esta isla solitaria.',
    facts: [
      'Napoleón fue desterrado aquí después de Waterloo y murió en la isla en 1821.',
      'Jonathan, una tortuga gigante que vive aquí, nació hacia 1832 y se cree que es el animal terrestre vivo más viejo.',
      'Hasta que su aeropuerto abrió a vuelos regulares en 2017, solo se podía llegar en barco.',
    ],
  },
  ascension: {
    name: 'La isla Ascensión',
    note: 'Una isla volcánica en medio del océano y una de las grandes colonias de charranes de los trópicos.',
    facts: [
      'El charrán sombrío anida aquí en enormes cantidades. Por su canto lo llaman “wideawake” en la isla, y el aeródromo lleva ese nombre por él.',
      'Las tortugas verdes nadan más de 2,000 km desde Brasil para poner sus huevos en sus playas.',
      'El bosque nuboso de Green Mountain lo plantó la gente, desde la década de 1840, por consejo del botánico Joseph Hooker.',
    ],
  },
  'mid-atlantic': {
    name: 'El Atlántico central',
    note: 'Los charranes rastreados cruzaron el ecuador aquí a principios de mayo, mucho más rápido que en el viaje al sur.',
    facts: [
      'El viaje de regreso es mucho más rápido que el viaje al sur: unos 40 días en lugar de unos 90.',
      'Rumbo al norte, los charranes rastreados promediaron unos 520 km al día, frente a unos 330 km al día rumbo al sur.',
      'Muy abajo corre la dorsal mesoatlántica, la cordillera más larga de la Tierra, casi toda bajo el agua.',
    ],
  },
  sargasso: {
    name: 'El borde del mar de los Sargazos',
    note: 'Al norte del ecuador la ruta se curva al oeste, en sentido horario alrededor del giro del Atlántico Norte, cuyo centro en calma es el mar de los Sargazos.',
    facts: [
      'Es el único mar sin costa. Sus únicas fronteras son las corrientes oceánicas.',
      'Su nombre viene del sargazo, un alga que flota en la superficie formando grandes mantos dorados.',
      'Las anguilas europeas y americanas viajan hasta aquí para desovar.',
    ],
  },
  newfoundland: {
    name: 'Terranova',
    note: 'Tras rodear el giro, la ruta sube al norte junto a Terranova, de vuelta a la zona del océano donde los charranes se detuvieron camino al sur.',
    facts: [
      'El charrán ártico y el charrán común anidan en estas costas.',
      'En primavera, icebergs de Groenlandia pasan flotando por aquí, por el tramo que la gente local llama el Callejón de los Icebergs.',
    ],
  },
  scoresby: {
    name: 'El fiordo Scoresby',
    note: 'Casi en casa: el último tramo sube por la costa este de Groenlandia.',
    facts: [
      'Es uno de los sistemas de fiordos más grandes del mundo, con brazos que penetran unos 350 km tierra adentro.',
      'Ittoqqortoormiit, en su entrada, es uno de los pueblos más remotos de la Tierra, con unos 330 habitantes.',
      'El ballenero y científico William Scoresby cartografió esta costa en 1822.',
    ],
  },
  greenland: {
    name: 'De vuelta a Groenlandia',
    note: 'De regreso en la colonia, adonde los charranes vuelven a anidar año tras año, muchas veces en el mismo lugar.',
    facts: [
      'Los charranes rastreados de Groenlandia volaron unos 70,900 km en un año, la migración más larga registrada hasta entonces en un animal.',
      'El charrán ártico puede vivir más de 30 años, y las migraciones de toda una vida suman unos tres viajes de ida y vuelta a la Luna.',
    ],
  },
  'nl-channel': {
    name: 'El canal de la Mancha',
    note: 'Tras un tiempo en el mar cerca del mar del Norte, los charranes neerlandeses van al oeste por el canal de la Mancha o el mar de Irlanda.',
    facts: [
      'Después de criar, los charranes neerlandeses se quedan primero en el mar cerca del mar del Norte, y luego van al oeste por el canal de la Mancha o el mar de Irlanda.',
      'Los siete charranes a los que se les pusieron rastreadores de 1.5 g en los Países Bajos en 2011 se recapturaron al año siguiente, y cinco aparatos aún guardaban sus datos.',
    ],
  },
  'nl-north-atlantic': {
    name: 'La escala del Atlántico Norte',
    note: 'Los charranes neerlandeses también paran aquí, pero solo como una semana.',
    facts: [
      'Los charranes de Groenlandia se quedaron cerca de un mes en su escala del Atlántico Norte, y los neerlandeses solo como una semana.',
      'El charrán ártico no vuela sin parar. Se detiene en el camino para comer y descansar, y llega al otro extremo de todos modos.',
    ],
  },
  'nl-cape-verde': {
    name: 'Frente a África Occidental',
    note: 'Desde aquí las aves neerlandesas toman una línea directa al sur a través del Atlántico.',
    facts: [
      'A diferencia de algunas aves de Groenlandia, ninguno de los charranes neerlandeses rastreados siguió la costa de Sudamérica. Tomaron una ruta más directa a través del Atlántico.',
      'Con el viento a favor, un charrán en migración puede recorrer cientos de kilómetros en un día.',
    ],
  },
  'nl-equatorial-atlantic': {
    name: 'El Atlántico ecuatorial',
    note: 'Cruzando el ecuador, hacia la mitad sur del mundo.',
    facts: [
      'En un año, el charrán ártico vuela más que la vuelta a la Tierra por el ecuador.',
      'El charrán ártico suele migrar en grupos pequeños de menos de 15 aves, y aun así los rastreados cruzaron el ecuador con pocos días de diferencia.',
    ],
  },
  'nl-walvis-ridge': {
    name: 'La dorsal de Walvis',
    note: 'Un mes comiendo en la corriente de Benguela, sobre una cadena de montañas submarinas.',
    facts: [
      'Los charranes neerlandeses pasaron cerca de un mes en la corriente de Benguela, frente a Namibia, comiendo sobre una cadena de montes submarinos llamada dorsal de Walvis.',
    ],
  },
  'nl-agulhas': {
    name: 'El cabo de las Agujas',
    note: 'Alrededor de la punta sur de África, fuera del Atlántico y hacia un segundo océano.',
    facts: [
      'Los charranes árticos de los Países Bajos volaron unos 90,000 km en un año, casi 20,000 km más que los de Groenlandia: la migración de aves más larga registrada.',
    ],
  },
  'nl-southwest-indian': {
    name: 'El suroeste del océano Índico',
    note: 'Al este por el océano Índico, adonde los charranes de Groenlandia nunca van.',
    facts: [
      'Los charranes árticos que anidan en los Países Bajos también vuelan a la Antártida, y algunos pasan el verano austral en el lado del continente opuesto al de las aves de Groenlandia.',
    ],
  },
  'nl-amsterdam-island': {
    name: 'La isla Ámsterdam',
    note: 'Una escala en medio del océano Índico que nadie conocía hasta que se rastreó a estos charranes.',
    facts: [
      'Los charranes árticos neerlandeses revelaron una escala desconocida en el océano Índico, cerca de la isla Ámsterdam, entre los 20 y los 40°S.',
    ],
  },
  'nl-great-australian-bight': {
    name: 'La Gran Bahía Australiana',
    note: 'Algunos charranes neerlandeses se desvían por el sur de Australia antes de girar al sur, hacia el hielo.',
    facts: [
      'Dos charranes neerlandeses rastreados pasaron un tiempo en la Gran Bahía Australiana camino al sur, a la Antártida.',
      'Un charrán marcado en los Países Bajos siguió más allá de Australia hasta Nueva Zelanda antes de girar al sur, hacia la Antártida.',
    ],
  },
  'nl-wilkes-land': {
    name: 'La Tierra de Wilkes',
    note: 'Por fin, aguas antárticas, al otro lado del mundo desde casa.',
    facts: [
      'Los charranes neerlandeses llegaron a aguas antárticas hacia el 12 de noviembre, tras unos 110 días y 29,700 km de viaje.',
      'La colonia de cría de un charrán neerlandés y su punto de invierno más lejano están casi exactamente en lados opuestos del planeta.',
      'Un charrán danés anillado se recuperó en la Tierra de Wilkes, en la Antártida Oriental, mucho antes de que los rastreadores confirmaran que los charranes pasan el invierno allí.',
    ],
  },
  'nl-knox-coast': {
    name: 'La costa Knox',
    note: 'Avanzando despacio hacia el oeste por el borde del hielo, comiendo durante el verano austral.',
    facts: [
      'En la Antártida, los charranes neerlandeses rastreados avanzaron despacio hacia el oeste por el borde del hielo entre mediados de noviembre y mediados de marzo.',
    ],
  },
  'nl-shackleton': {
    name: 'La barrera de hielo Shackleton',
    note: 'Todavía hacia el oeste por el hielo, en aguas llenas de charranes.',
    facts: [
      'Según los censos desde barcos, el charrán ártico es una de las aves más abundantes frente a la Antártida Oriental en el verano austral.',
    ],
  },
  'nl-queen-mary-land': {
    name: 'La Tierra de la Reina María',
    note: 'Banquisa hasta donde alcanza la vista, y comida por todas partes.',
    facts: [
      'En la Antártida, el charrán ártico se concentra en la zona de banquisa, sobre todo frente a la Antártida Oriental y en los mares de Weddell, Ross y Amundsen.',
    ],
  },
  'nl-west-ice-shelf': {
    name: 'La barrera de hielo Oeste',
    note: 'Una oportunidad para descansar en el hielo entre largos días de pesca.',
    facts: [
      'Se han visto charranes descansando sobre témpanos a la deriva en el verano austral.',
    ],
  },
  'nl-prydz-bay': {
    name: 'La bahía Prydz',
    note: 'Todavía en el borde del hielo, tras meses de largo verano antártico.',
    facts: [
      'Los charranes rastreados desde los Países Bajos pasaron unos 273 días lejos de su colonia, casi nueve meses, de ellos unos 128 días en la zona de hielo antártico.',
    ],
  },
  'nl-lars-christensen': {
    name: 'La costa de Lars Christensen',
    note: 'Pescando en los canales entre los témpanos.',
    facts: [
      'En invierno, el charrán ártico busca comida cerca de témpanos e icebergs, hasta a unos 24 km de la costa, muchas veces en los canales entre témpanos.',
    ],
  },
  'nl-mac-robertson-land': {
    name: 'La Tierra de Mac. Robertson',
    note: 'El avance hacia el oeste sigue, entre el hielo y el océano Austral abierto.',
    facts: [
      'Los charranes neerlandeses pasaron la mayor parte del verano austral en el océano Austral, más o menos entre los 35°E y los 150°E.',
      'Hubo investigadores que plantearon que los charranes rodean la Antártida antes de volar al norte, pero el rastreo de los charranes neerlandeses no encontró señales de eso.',
    ],
  },
  'nl-kemp-land': {
    name: 'La Tierra de Kemp',
    note: 'Los enjambres de kril en el agua fría dan de comer todo el largo verano.',
    facts: [
      'En el extremo sur, los charranes comen kril, unos animales diminutos parecidos a camarones que forman enjambres en el océano frío.',
      'En la Antártida, el charrán ártico a veces busca comida junto a ballenas minke antárticas en aguas abiertas al norte de la banquisa.',
    ],
  },
  'nl-enderby-land': {
    name: 'La Tierra de Enderby',
    note: 'Acercándose al extremo oeste del verano en el hielo.',
    facts: [
      'Los charranes de los Países Bajos pasan el invierno frente a la Antártida Oriental, no en el mar de Weddell como los de Groenlandia, así que no todos los charranes árticos comparten el mismo hogar de invierno.',
    ],
  },
  'nl-lutzow-holm': {
    name: 'La bahía de Lützow-Holm',
    note: 'Lo último del hielo antes del largo vuelo a casa.',
    facts: [
      'La zona de invierno del charrán ártico mide cerca del doble que su zona de cría: unos 126 millones frente a 65 millones de kilómetros cuadrados.',
    ],
  },
  'nl-south-atlantic': {
    name: 'El Atlántico Sur',
    note: 'De regreso a casa: al norte por el Atlántico, y rápido.',
    facts: [
      'Los cinco charranes neerlandeses rastreados estaban de vuelta en sus colonias a finales de abril, tras un viaje de 34 días al norte con un promedio de unos 610 km al día.',
    ],
  },
  'nl-tropical-atlantic': {
    name: 'El Atlántico Sur tropical',
    note: 'Agua cálida otra vez, tras meses en el hielo.',
    facts: [
      'Los charranes árticos registrados camino al norte han tardado entre 25 y 46 días en volar de las aguas antárticas de vuelta al Ártico.',
    ],
  },
  'nl-equator': {
    name: 'El ecuador',
    note: 'De vuelta a la mitad norte del mundo, a medio camino de casa.',
    facts: [
      'Según los investigadores, los charranes de Noruega, Svalbard o el Ártico ruso podrían migrar aún más lejos que los neerlandeses si pasan el invierno frente a la Antártida Oriental.',
    ],
  },
  'nl-azores': {
    name: 'Más allá de las Azores',
    note: 'El Atlántico Norte una vez más, con Europa por delante.',
    facts: [
      'La primera gran revisión de adónde migra el charrán ártico, en 1967, se armó a partir de recuperaciones de anillos y avistamientos.',
    ],
  },
  'nl-biscay': {
    name: 'El golfo de Vizcaya',
    note: 'Europa otra vez, con el mar del Norte a solo unos días.',
    facts: [
      'Cada primavera, cientos de charranes árticos cruzan Gran Bretaña del Atlántico al mar del Norte, y a veces paran en lagos y embalses en el camino.',
    ],
  },
  'nl-colony': {
    name: 'Países Bajos',
    note: 'De vuelta a la costa neerlandesa, unos 90,000 km después.',
    facts: [
      'El charrán ártico llega a sus colonias desde finales de abril en los Países Bajos hasta finales de junio en la bahía de Hudson.',
    ],
  },
};
