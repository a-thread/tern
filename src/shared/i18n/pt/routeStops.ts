import type { StopTexts } from '../content';

/** Each stop of both routes, by id: its name, the line when it's reached, and its facts. */
export const routeStops: StopTexts = {
  iceland: {
    name: 'Islândia',
    note: 'Rumo ao sul, a rota passa pela Islândia, onde fica uma das maiores colônias de andorinhas-do-mar-árticas do mundo.',
    facts: [
      'Os islandeses chamam a andorinha-do-mar-ártica de kría, por causa do som do seu chamado.',
      'As andorinhas-do-mar em ninho dão rasantes em quem chega perto demais, então quem caminha perto das colônias às vezes leva um bastão erguido acima da cabeça.',
      'No auge do verão o sol quase não se põe aqui, e as andorinhas-do-mar conseguem pescar quase 24 horas por dia.',
    ],
  },
  'north-atlantic': {
    name: 'A parada no Atlântico Norte',
    note: 'As andorinhas-do-mar rastreadas fazem uma pausa de semanas por aqui, se alimentando antes da longa viagem rumo ao sul.',
    facts: [
      'Ninguém sabia desta parada até que pequenos rastreadores, colocados em andorinhas-do-mar da Groenlândia em 2007, mostraram as aves dando voltas neste trecho do oceano.',
      'As andorinhas-do-mar da Groenlândia passam cerca de 25 dias aqui, se alimentando antes da longa viagem rumo ao sul.',
      'Andorinhas-do-mar da Islândia e dos Países Baixos também param aqui, mas as aves holandesas ficam só cerca de uma semana.',
    ],
  },
  azores: {
    name: 'Açores',
    note: 'Ilhas no meio do oceano, um raro pedaço de terra pelo qual as andorinhas-do-mar passam a caminho do sul.',
    facts: [
      'Os Açores são nove ilhas vulcânicas, a cerca de 1.400 km a oeste de Portugal.',
      'A andorinha-do-mar-comum e a andorinha-do-mar-rósea fazem ninho aqui, e as ilhas são um dos lugares mais importantes da Europa para a andorinha-do-mar-rósea.',
    ],
  },
  canaries: {
    name: 'Ilhas Canárias',
    note: 'Ao largo do noroeste da África, a fria Corrente das Canárias corre para o sul, e as andorinhas-do-mar a seguem rumo aos trópicos.',
    facts: [
      'A ilha mais próxima fica a apenas cerca de 100 km da costa do Marrocos.',
      'O monte Teide, em Tenerife, com 3.715 m, é a montanha mais alta da Espanha.',
      'O nome das ilhas vem de cães (canis, em latim), não de aves. Foi o canário que ganhou o nome das ilhas.',
    ],
  },
  'cape-verde': {
    name: 'Cabo Verde',
    note: 'As andorinhas-do-mar seguem para o sul, passando por estas ilhas, rumo ao ponto onde suas rotas se separam.',
    facts: [
      'São dez ilhas vulcânicas, a cerca de 570 km da costa da África Ocidental.',
      'A cagarra-de-cabo-verde, uma ave marinha que não se reproduz em nenhum outro lugar do mundo, faz ninho nestas ilhas.',
    ],
  },
  bijagos: {
    name: 'Arquipélago dos Bijagós',
    note: 'Por aqui as rotas se separam: a maioria das andorinhas-do-mar rastreadas seguiu pela costa africana, enquanto alguns cruzaram o oceano até o Brasil.',
    facts: [
      'O arquipélago, ao largo da Guiné-Bissau, tem 88 ilhas e ilhotas, e só cerca de 20 delas são habitadas.',
      'Seus lodaçais de maré abrigam centenas de milhares de aves limícolas no inverno, uma das maiores concentrações da África Ocidental.',
      'Os hipopótamos daqui nadam no mar entre as ilhas, algo que quase não fazem em nenhum outro lugar.',
    ],
  },
  'cape-palmas': {
    name: 'Cabo Palmas',
    note: 'No extremo sul da Libéria a costa vira para o leste, e começa o Golfo da Guiné.',
    facts: [
      'Os geógrafos traçam a borda oeste do Golfo da Guiné a partir daqui.',
      'A cidade de Harper, no cabo, começou na década de 1830 como Maryland na África, uma colônia fundada por afro-americanos libertos.',
    ],
  },
  'gulf-of-guinea': {
    name: 'São Tomé e o Golfo da Guiné',
    note: 'A rota cruza a linha do Equador no Golfo da Guiné, passando pelas ilhas vulcânicas de São Tomé e Príncipe.',
    facts: [
      'A linha do Equador e o meridiano de Greenwich se cruzam neste golfo, em alto-mar ao sul de Gana.',
      'A linha do Equador passa bem em cima do Ilhéu das Rolas, uma pequena ilha ao lado de São Tomé.',
      'São Tomé e Príncipe é o segundo menor país da África.',
    ],
  },
  angola: {
    name: 'A costa de Angola',
    note: 'Ao sul do Equador, as andorinhas-do-mar seguem as águas frias e cheias de peixes pela costa de Angola.',
    facts: [
      'A Corrente de Benguela, a corrente fria que alimenta as andorinhas-do-mar até o Cabo, tem o nome do porto angolano de Benguela.',
      'No extremo sul de Angola, o deserto do Namibe chega até o mar.',
      'A moeda do país, o kwanza, leva o nome do rio Kwanza.',
    ],
  },
  namibia: {
    name: 'A costa da Namíbia',
    note: 'As andorinhas-do-mar rastreadas se demoram na fria e rica Corrente de Benguela, se alimentando antes do Oceano Austral.',
    facts: [
      'A fria Corrente de Benguela corre para o norte ao longo desta costa, trazendo água rica das profundezas.',
      'O Namibe, um dos desertos mais antigos da Terra, chega até o mar aqui.',
      'A andorinha-do-mar-de-damara, uma das menores andorinhas-do-mar do mundo, faz ninho nas planícies de cascalho perto da praia.',
    ],
  },
  'cape-town': {
    name: 'Cidade do Cabo',
    note: 'Na ponta da África, a rota vira rumo ao Oceano Austral.',
    facts: [
      'Muita gente diz que os oceanos Atlântico e Índico se encontram em Cape Point, mas a linha oficial fica no Cabo das Agulhas, mais a leste.',
      'A andorinha-do-mar-antártica, parente próxima da andorinha-do-mar-ártica, passa o inverno austral nestas praias.',
    ],
  },
  'polar-front': {
    name: 'A Frente Polar Antártica',
    note: 'Aqui o frio Oceano Austral desliza por baixo da água mais quente que vem do norte, e o mar esfria de repente.',
    facts: [
      'Os marinheiros chamaram estas latitudes de Quarenta Rugidores e Cinquenta Furiosos, por causa dos ventos que sopram quase sem parar ao redor do globo.',
      'A frente circunda toda a Antártida sem interrupção, entre cerca de 50 e 60 graus sul.',
    ],
  },
  'maud-land': {
    name: 'O gelo ao largo da Terra da Rainha Maud',
    note: 'A maioria das andorinhas-do-mar rastreadas da Groenlândia desviou para o leste antes de chegar ao gelo, depois virou para o oeste e seguiu sua borda.',
    facts: [
      'Esta costa tem o nome da rainha Maud da Noruega, esposa do rei Haakon VII.',
      'O gelo marinho ao redor da Antártida chega a cerca de 18 milhões de km² a cada inverno e encolhe para cerca de 3 milhões de km² no fim do verão.',
      'As andorinhas-do-mar rastreadas chegaram ao gelo em novembro, quando ele começava a se partir com o verão austral.',
    ],
  },
  brunt: {
    name: 'Plataforma de Gelo Brunt',
    note: 'Durante o verão austral, as andorinhas-do-mar derivam devagar para o oeste ao longo do gelo, se alimentando pelo caminho.',
    facts: [
      'A estação Halley, do British Antarctic Survey, fica sobre este gelo flutuante, apoiada em pernas com esquis, para poder ser rebocada para um lugar mais seguro.',
      'Em 1985, cientistas que trabalhavam em Halley publicaram a descoberta do buraco na camada de ozônio.',
      'Em 2023, um pedaço da plataforma de cerca de 1.550 km² se soltou e virou um novo iceberg.',
    ],
  },
  weddell: {
    name: 'Mar de Weddell',
    note: 'As andorinhas-do-mar passam o verão austral aqui, junto ao gelo marinho, com luz do dia quase o tempo todo.',
    facts: [
      'O mar tem o nome de James Weddell, um caçador de focas britânico que navegou por ele em 1823.',
      'O Endurance, navio de Shackleton, foi esmagado pelo gelo daqui em 1915. Os destroços foram encontrados em 2022, a cerca de 3.000 m de profundidade.',
      'Com verão nas duas pontas da viagem, a andorinha-do-mar-ártica vê mais luz do dia do que qualquer outro animal.',
    ],
  },
  peninsula: {
    name: 'Península Antártica',
    note: 'No limite oeste da área onde passam o verão, as andorinhas-do-mar chegam ao longo braço da Antártida que aponta para a América do Sul.',
    facts: [
      'A Passagem de Drake, com cerca de 800 km de largura, separa a península do Cabo Horn.',
      'Desde a década de 1950, o lado oeste da península esquentou mais rápido do que quase qualquer outro lugar do Hemisfério Sul.',
      'A andorinha-do-mar-antártica faz ninho aqui; a andorinha-do-mar-ártica, que só visita no verão austral, nunca faz.',
    ],
  },
  'south-orkney': {
    name: 'Ilhas Órcadas do Sul',
    note: 'A última parada junto ao gelo. As andorinhas-do-mar rastreadas partem destas águas rumo ao norte em meados de abril.',
    facts: [
      'A base argentina Orcadas, na ilha Laurie, está ocupada desde 1904, há mais tempo do que qualquer outra estação na Antártida.',
      'Os caçadores de focas George Powell e Nathaniel Palmer encontraram as ilhas em 1821.',
      'Em 2009, o mar ao sul das ilhas virou a primeira área marinha protegida criada inteiramente em alto-mar.',
    ],
  },
  'south-georgia': {
    name: 'Geórgia do Sul',
    note: 'Uma ilha selvagem, famosa por suas aves marinhas, na borda do Oceano Austral que as andorinhas-do-mar deixam para trás a caminho do norte.',
    facts: [
      'O explorador Ernest Shackleton está enterrado em Grytviken, a antiga estação baleeira da ilha.',
      'Milhões de aves marinhas, focas e pinguins se reproduzem aqui, entre eles o pinguim-rei e o albatroz-errante.',
    ],
  },
  tristan: {
    name: 'Tristão da Cunha',
    note: 'Na volta para casa, as andorinhas-do-mar fazem uma curva no sentido anti-horário pelo Atlântico Sul, passando pela ilha habitada mais isolada da Terra.',
    facts: [
      'Cerca de 250 pessoas vivem aqui, a uns 2.400 km da Cidade do Cabo, todas num só vilarejo, Edinburgh of the Seven Seas.',
      'Em 1961, uma erupção vulcânica levou todos os moradores da ilha para a Inglaterra por dois anos.',
      'A vizinha ilha Gough é uma das ilhas de aves marinhas mais importantes do mundo.',
    ],
  },
  'st-helena': {
    name: 'Santa Helena',
    note: 'Levadas pelos ventos alísios, as andorinhas-do-mar viram para o noroeste, passando por esta ilha solitária.',
    facts: [
      'Napoleão foi exilado aqui depois de Waterloo e morreu na ilha em 1821.',
      'Jonathan, uma tartaruga-gigante que vive aqui, nasceu por volta de 1832 e é considerado o animal terrestre vivo mais velho.',
      'Até o aeroporto abrir para voos regulares em 2017, o único jeito de chegar aqui era de navio.',
    ],
  },
  ascension: {
    name: 'Ilha de Ascensão',
    note: 'Uma ilha vulcânica no meio do oceano, e uma das grandes colônias de andorinhas-do-mar dos trópicos.',
    facts: [
      'A andorinha-do-mar-escura faz ninho aqui aos montes. Seu canto lhe rendeu o apelido local de “wideawake”, que também dá nome ao aeródromo.',
      'Tartarugas-verdes nadam mais de 2.000 km desde o Brasil para pôr seus ovos nas praias da ilha.',
      'A floresta de neblina da Green Mountain foi plantada por pessoas, a partir da década de 1840, por sugestão do botânico Joseph Hooker.',
    ],
  },
  'mid-atlantic': {
    name: 'O meio do Atlântico',
    note: 'As andorinhas-do-mar rastreadas cruzaram a linha do Equador aqui no início de maio, bem mais rápido do que na ida para o sul.',
    facts: [
      'A volta para casa é bem mais rápida do que a ida para o sul: cerca de 40 dias em vez de cerca de 90.',
      'Rumo ao norte, as andorinhas-do-mar rastreadas fizeram em média cerca de 520 km por dia, contra cerca de 330 km por dia rumo ao sul.',
      'Lá no fundo fica a Dorsal Mesoatlântica, a cordilheira mais longa da Terra, quase toda debaixo d’água.',
    ],
  },
  sargasso: {
    name: 'A borda do mar dos Sargaços',
    note: 'Ao norte do Equador a rota se curva para o oeste, no sentido horário pelo giro do Atlântico Norte, cujo centro calmo é o mar dos Sargaços.',
    facts: [
      'É o único mar sem litoral. As correntes oceânicas são suas únicas fronteiras.',
      'O nome vem do sargaço, uma alga que flutua na superfície em grandes tapetes dourados.',
      'As enguias europeias e as americanas vêm até aqui para desovar.',
    ],
  },
  newfoundland: {
    name: 'Terra Nova',
    note: 'Contornando o giro, a rota vira para o norte, passando pela Terra Nova, de volta ao trecho de oceano onde as andorinhas-do-mar pararam na ida para o sul.',
    facts: [
      'A andorinha-do-mar-ártica e a andorinha-do-mar-comum fazem ninho nestas costas.',
      'Na primavera, icebergs da Groenlândia passam à deriva por aqui, no que os moradores chamam de Iceberg Alley, o corredor dos icebergs.',
    ],
  },
  scoresby: {
    name: 'Scoresby Sund',
    note: 'Quase em casa: o último trecho sobe a costa leste da Groenlândia.',
    facts: [
      'É um dos maiores sistemas de fiordes do mundo, com braços que avançam cerca de 350 km terra adentro.',
      'Ittoqqortoormiit, na sua entrada, é uma das cidades mais isoladas da Terra, com cerca de 330 moradores.',
      'O baleeiro e cientista William Scoresby mapeou esta costa em 1822.',
    ],
  },
  greenland: {
    name: 'De volta à Groenlândia',
    note: 'De volta à colônia, onde as andorinhas-do-mar voltam para fazer ninho ano após ano, muitas vezes no mesmo lugar.',
    facts: [
      'As andorinhas-do-mar rastreadas da Groenlândia voaram cerca de 70.900 km em um ano, a migração mais longa já registrada até então para qualquer animal.',
      'A andorinha-do-mar-ártica pode viver mais de 30 anos, e as migrações de uma vida inteira somam cerca de três viagens de ida e volta à Lua.',
    ],
  },
  'nl-channel': {
    name: 'Canal da Mancha',
    note: 'Depois de um tempo no mar perto do mar do Norte, as andorinhas-do-mar holandesas seguem para o oeste pelo canal da Mancha ou pelo mar da Irlanda.',
    facts: [
      'Depois da reprodução, as andorinhas-do-mar holandesas ficam primeiro no mar, perto do mar do Norte, e depois seguem para o oeste pelo canal da Mancha ou pelo mar da Irlanda.',
      'As sete andorinhas-do-mar que receberam rastreadores de 1,5 g nos Países Baixos em 2011 foram todas recapturadas no ano seguinte, e cinco aparelhos ainda guardavam seus dados.',
    ],
  },
  'nl-north-atlantic': {
    name: 'A parada no Atlântico Norte',
    note: 'As andorinhas-do-mar holandesas também param por aqui, mas só por cerca de uma semana.',
    facts: [
      'As andorinhas-do-mar da Groenlândia ficaram cerca de um mês na parada do Atlântico Norte, enquanto as holandesas ficaram só cerca de uma semana.',
      'Uma andorinha-do-mar-ártica não voa sem parar. Faz paradas pelo caminho para se alimentar e descansar, e chega ao destino do mesmo jeito.',
    ],
  },
  'nl-cape-verde': {
    name: 'Ao largo da África Ocidental',
    note: 'Daqui as aves holandesas seguem em linha reta para o sul, cruzando o Atlântico.',
    facts: [
      'Ao contrário de algumas aves da Groenlândia, nenhuma das andorinhas-do-mar holandesas rastreadas seguiu a costa da América do Sul. Elas fizeram uma rota mais direta pelo Atlântico.',
      'Com o vento a favor, uma andorinha-do-mar em migração pode percorrer centenas de quilômetros em um dia.',
    ],
  },
  'nl-equatorial-atlantic': {
    name: 'O Atlântico equatorial',
    note: 'Cruzando o Equador, rumo à metade sul do mundo.',
    facts: [
      'Em um ano, uma andorinha-do-mar-ártica voa mais do que uma volta inteira na Terra pela linha do Equador.',
      'As andorinhas-do-mar-árticas costumam migrar em grupos pequenos, de menos de 15 aves, mas as aves rastreadas cruzaram a linha do Equador com poucos dias de diferença.',
    ],
  },
  'nl-walvis-ridge': {
    name: 'Dorsal de Walvis',
    note: 'Um mês se alimentando na Corrente de Benguela, sobre uma cadeia de montanhas submarinas.',
    facts: [
      'As andorinhas-do-mar holandesas passaram cerca de um mês na Corrente de Benguela, ao largo da Namíbia, se alimentando sobre uma cadeia de montes submarinos chamada Dorsal de Walvis.',
    ],
  },
  'nl-agulhas': {
    name: 'Cabo das Agulhas',
    note: 'Contornando a ponta sul da África, saindo do Atlântico e entrando num segundo oceano.',
    facts: [
      'As andorinhas-do-mar-árticas dos Países Baixos voaram cerca de 90.000 km em um ano, quase 20.000 km a mais que as da Groenlândia, a migração de ave mais longa já registrada.',
    ],
  },
  'nl-southwest-indian': {
    name: 'O sudoeste do Oceano Índico',
    note: 'Para o leste, pelo Oceano Índico, onde as andorinhas-do-mar da Groenlândia nunca vão.',
    facts: [
      'As andorinhas-do-mar-árticas que fazem ninho nos Países Baixos também voam até a Antártida, e algumas passam o verão do sul do lado oposto do continente em relação às aves da Groenlândia.',
    ],
  },
  'nl-amsterdam-island': {
    name: 'Ilha Amsterdã',
    note: 'Uma parada no meio do Oceano Índico que ninguém conhecia até o rastreamento destas andorinhas-do-mar.',
    facts: [
      'As andorinhas-do-mar-árticas holandesas revelaram uma parada que ninguém conhecia, no Oceano Índico, perto da ilha Amsterdã, entre 20 e 40°S.',
    ],
  },
  'nl-great-australian-bight': {
    name: 'Grande Baía Australiana',
    note: 'Algumas andorinhas-do-mar holandesas fazem um desvio pelo sul da Austrália antes de virar para o sul, rumo ao gelo.',
    facts: [
      'Duas andorinhas-do-mar holandesas rastreadas passaram um tempo na Grande Baía Australiana a caminho da Antártida.',
      'Uma andorinha-do-mar marcada nos Países Baixos passou da Austrália e foi até a Nova Zelândia antes de virar para o sul, rumo à Antártida.',
    ],
  },
  'nl-wilkes-land': {
    name: 'Terra de Wilkes',
    note: 'Enfim, águas antárticas, do outro lado do mundo, bem longe de casa.',
    facts: [
      'As andorinhas-do-mar holandesas chegaram às águas antárticas por volta de 12 de novembro, depois de cerca de 110 dias e 29.700 km de viagem.',
      'A colônia de uma andorinha-do-mar holandesa e o ponto mais distante onde ela passa o inverno ficam quase exatamente em lados opostos do globo.',
      'Uma andorinha-do-mar dinamarquesa anilhada foi encontrada na Terra de Wilkes, na Antártida Oriental, muito antes de os rastreadores confirmarem que as andorinhas-do-mar passam o inverno lá.',
    ],
  },
  'nl-knox-coast': {
    name: 'Costa Knox',
    note: 'Derivando devagar para o oeste ao longo da borda do gelo, se alimentando durante o verão austral.',
    facts: [
      'Na Antártida, as andorinhas-do-mar holandesas rastreadas derivaram devagar para o oeste ao longo da borda do gelo, entre meados de novembro e meados de março.',
    ],
  },
  'nl-shackleton': {
    name: 'Plataforma de Gelo Shackleton',
    note: 'Ainda para o oeste ao longo do gelo, em águas cheias de andorinhas-do-mar.',
    facts: [
      'Segundo levantamentos feitos de navio, as andorinhas-do-mar-árticas estão entre as aves mais numerosas ao largo da Antártida Oriental no verão do sul.',
    ],
  },
  'nl-queen-mary-land': {
    name: 'Terra da Rainha Mary',
    note: 'Gelo marinho a perder de vista, e comida por toda parte.',
    facts: [
      'Na Antártida, as andorinhas-do-mar-árticas se concentram na zona da banquisa, sobretudo ao largo da Antártida Oriental e nos mares de Weddell, Ross e Amundsen.',
    ],
  },
  'nl-west-ice-shelf': {
    name: 'Plataforma de Gelo Ocidental',
    note: 'Uma chance de descansar no gelo entre longos dias de pesca.',
    facts: [
      'Já foram vistas andorinhas-do-mar descansando em placas de gelo à deriva no verão do sul.',
    ],
  },
  'nl-prydz-bay': {
    name: 'Baía de Prydz',
    note: 'Ainda na borda do gelo, já há meses no longo verão antártico.',
    facts: [
      'As andorinhas-do-mar rastreadas dos Países Baixos passaram cerca de 273 dias longe da colônia, quase nove meses, incluindo uns 128 dias na zona de gelo da Antártida.',
    ],
  },
  'nl-lars-christensen': {
    name: 'Costa Lars Christensen',
    note: 'Pescando nos canais entre as placas de gelo.',
    facts: [
      'No inverno, as andorinhas-do-mar-árticas procuram comida perto de placas de gelo e icebergs, até cerca de 24 km da costa, muitas vezes nos canais entre as placas.',
    ],
  },
  'nl-mac-robertson-land': {
    name: 'Terra de Mac. Robertson',
    note: 'A deriva para o oeste continua, entre o gelo e o Oceano Austral aberto.',
    facts: [
      'As andorinhas-do-mar holandesas passaram a maior parte do verão austral no Oceano Austral, entre cerca de 35°L e 150°L.',
      'Pesquisadores já sugeriram que as andorinhas-do-mar dão a volta na Antártida antes de voar para o norte, mas o rastreamento das andorinhas-do-mar holandesas não encontrou sinal disso.',
    ],
  },
  'nl-kemp-land': {
    name: 'Terra de Kemp',
    note: 'Enxames de krill na água fria garantem comida o longo verão inteiro.',
    facts: [
      'No extremo sul, as andorinhas-do-mar se alimentam de krill, animaizinhos parecidos com camarão que formam enxames no oceano frio.',
      'Na Antártida, as andorinhas-do-mar-árticas podem procurar comida junto com baleias-minke-antárticas, em águas abertas ao norte da banquisa.',
    ],
  },
  'nl-enderby-land': {
    name: 'Terra de Enderby',
    note: 'Chegando ao limite oeste do verão no gelo.',
    facts: [
      'As andorinhas-do-mar dos Países Baixos passam o inverno ao largo da Antártida Oriental, não no mar de Weddell como as da Groenlândia, então nem todas as andorinhas-do-mar-árticas dividem o mesmo lar de inverno.',
    ],
  },
  'nl-lutzow-holm': {
    name: 'Baía de Lützow-Holm',
    note: 'O último trecho de gelo antes do longo voo para casa.',
    facts: [
      'A área de inverno da andorinha-do-mar-ártica tem cerca do dobro do tamanho da área de reprodução: aproximadamente 126 milhões contra 65 milhões de quilômetros quadrados.',
    ],
  },
  'nl-south-atlantic': {
    name: 'O Atlântico Sul',
    note: 'De volta para casa: rumo ao norte pelo Atlântico, em ritmo rápido.',
    facts: [
      'As cinco andorinhas-do-mar holandesas rastreadas estavam de volta às colônias no fim de abril, depois de uma viagem de 34 dias para o norte, com média de cerca de 610 km por dia.',
    ],
  },
  'nl-tropical-atlantic': {
    name: 'O Atlântico Sul tropical',
    note: 'Água quente de novo, depois de meses no gelo.',
    facts: [
      'As andorinhas-do-mar-árticas registradas na volta para o norte levaram entre 25 e 46 dias para voar das águas antárticas de volta ao Ártico.',
    ],
  },
  'nl-equator': {
    name: 'A linha do Equador',
    note: 'De volta à metade norte do mundo, a meio caminho de casa.',
    facts: [
      'Pesquisadores sugerem que andorinhas-do-mar da Noruega, de Svalbard ou do Ártico russo podem migrar ainda mais longe que as holandesas, se passarem o inverno ao largo da Antártida Oriental.',
    ],
  },
  'nl-azores': {
    name: 'Passando pelos Açores',
    note: 'O Atlântico Norte mais uma vez, com a Europa pela frente.',
    facts: [
      'O primeiro grande estudo sobre para onde migram as andorinhas-do-mar-árticas, de 1967, foi montado a partir de anilhas recuperadas e avistamentos.',
    ],
  },
  'nl-biscay': {
    name: 'Golfo da Biscaia',
    note: 'A Europa de novo, com o mar do Norte a poucos dias de distância.',
    facts: [
      'Centenas de andorinhas-do-mar-árticas cruzam a Grã-Bretanha do Atlântico ao mar do Norte a cada primavera, e podem fazer uma pausa em lagos e represas pelo caminho.',
    ],
  },
  'nl-colony': {
    name: 'Países Baixos',
    note: 'De volta à costa holandesa, uns 90.000 km depois.',
    facts: [
      'As andorinhas-do-mar-árticas chegam às colônias desde o fim de abril, nos Países Baixos, até o fim de junho, em torno da baía de Hudson.',
    ],
  },
};
