export const COUNTRIES = [
  { id: "spain", name: "Іспанія" },
  { id: "italy", name: "Італія" },
  { id: "france", name: "Франція" },
  { id: "germany", name: "Німеччина" },
  { id: "england", name: "Велика Британія" }
];

export const BUILDINGS = [
  {
    id: "alhambra",
    country: "spain",
    title: "Альгамбра",
    city: "Гранада",
    modelPath: "models/spain/alhambra_palace_fortress_granada_spain.glb",
    description: "Палацово-фортифікаційний комплекс XIII–XIV століть у Гранаді.",
    textFile: "texts/buildings/alhambra.txt",
    images: [
      "images/spain/alhambra1.jpg",
      "images/spain/alhambra2.jpg",
      "images/spain/alhambra3.jpg"
    ],
    points: [
      {
        name: "Головний вхід",
        pos: [-4.36, 0.27, -4.45],
        text: "Головний вхід до палацово-фортифікаційного комплексу Альгамбра."
      },
      {
        name: "Внутрішній двір",
        pos: [-3.75, 0.25, -4.23],
        text: "Центральна частина комплексу, що з’єднує основні архітектурні елементи."
      },
      {
        name: "Вежі фортеці",
        pos: [-3.50, 0.31, -4.06],
        text: "Оборонні вежі, які використовувалися для захисту комплексу."
      }
    ]
  },

  {
    id: "pisa",
    country: "italy",
    title: "Пізанська вежа",
    city: "Піза",
    modelPath: "models/italy/leaning_tower_of_pisa.glb",
    description: "Одна з найвідоміших веж світу, відома своїм нахилом.",
    textFile: "texts/buildings/pisa.txt",
    images: [
      "images/italy/pisa1.jpg",
      "images/italy/pisa2.jpg",
      "images/italy/pisa3.jpg"
    ],
    points: [
      {
        name: "Основа вежі",
        pos: [-1.22, -0.77, -3.97],
        text: "Основа знаменитої Пізанської вежі."
      },
      {
        name: "Середній рівень",
        pos: [-1.27, 0.28, -3.99],
        text: "Середній рівень вежі з характерними арковими галереями."
      },
      {
        name: "Верхівка вежі",
        pos: [-1.28, 1.59, -3.97],
        text: "Верхня частина вежі, звідки відкривається краєвид на місто Піза."
      }
    ]
  },

  {
    id: "colosseum",
    country: "italy",
    title: "Колізей",
    city: "Рим",
    modelPath: "models/italy/colosseum_rome_italy.glb",
    description: "Найбільший амфітеатр Давнього Риму та один із символів античної архітектури.",
    textFile: "texts/buildings/colosseum.txt",
    images: [
      "images/italy/colosseum1.jpg",
      "images/italy/colosseum2.jpg",
      "images/italy/colosseum3.jpg"
    ],
    points: [
      {
        name: "Головний вхід",
        pos: [-1.23, -0.31, -0.01],
        text: "Головний вхід до Колізею — найбільшого амфітеатру Давнього Риму."
      },
      {
        name: "Арена",
        pos: [-1.19, -0.27, 0.59],
        text: "Центральна арена, де відбувалися гладіаторські бої."
      },
      {
        name: "Огляд фасаду",
        pos: [-0.18, -0.31, 0.41],
        text: "Фасад Колізею — один із найвідоміших символів Рима."
      }
    ]
  },

  {
    id: "notre-dame",
    country: "france",
    title: "Нотр-Дам де Парі",
    city: "Париж",
    modelPath: "models/france/notre_dame_de_paris.glb",
    description: "Готичний собор у Парижі, один із головних символів Франції.",
    textFile: "texts/buildings/notre-dame.txt",
    images: [
      "images/france/notredame1.jpg",
      "images/france/notredame2.jpg",
      "images/france/notredame3.jpg"
    ],
    points: [
      {
        name: "Головний фасад",
        pos: [-3701.33, -1832.35, 3254.13],
        text: "Головний вхід до собору Нотр-Дам де Парі."
      },
      {
        name: "Вежі собору",
        pos: [-3701.43, -1832.34, 3254.13],
        text: "Дві вежі — одна з найупізнаваніших частин собору."
      },
      {
        name: "Задня частина",
        pos: [-3701.27, -1832.37, 3254.22],
        text: "Задня частина будівлі з характерними готичними елементами."
      }
    ]
  },

  {
    id: "mont-saint-michel",
    country: "france",
    title: "Мон-Сен-Мішель",
    city: "Нормандія",
    modelPath: "models/france/mont-saint-michel_france.glb",
    description: "Острів-фортеця з абатством, унікальна історична пам’ятка Франції.",
    textFile: "texts/buildings/mont-saint-michel.txt",
    images: [
      "images/france/mont1.jpg",
      "images/france/mont2.jpg",
      "images/france/mont3.jpg"
    ],
    points: [
      {
        name: "Вхід на острів",
        pos: [3.25, -0.69, -12.43],
        text: "Підхід до острова Мон-Сен-Мішель."
      },
      {
        name: "Центральна вулиця",
        pos: [3.03, -0.29, -13.38],
        text: "Головна вулиця поселення, що веде до абатства."
      },
      {
        name: "Абатство",
        pos: [2.24, -0.02, -13.61],
        text: "Абатство, розташоване на вершині острова."
      }
    ]
  },

  {
    id: "cologne-cathedral",
    country: "germany",
    title: "Кельнський собор",
    city: "Кельн",
    modelPath: "models/germany/cologne_cathedral.glb",
    description: "Готичний собор у Кельні — одна з найвідоміших храмових споруд Європи.",
    textFile: "texts/buildings/cologne-cathedral.txt",
    images: [
      "images/germany/cologne1.jpg",
      "images/germany/cologne2.jpg",
      "images/germany/cologne3.jpg"
    ],
    points: [
      {
        name: "Головний фасад",
        pos: [0.02, -0.19, 0.98],
        text: "Головний вхід до Кельнського собору."
      },
      {
        name: "Вежі собору",
        pos: [0.33, 1.82, 0.90],
        text: "Високі готичні вежі — домінанта споруди."
      },
      {
        name: "Площа перед собором",
        pos: [0.09, 0.24, -1.44],
        text: "Площа перед собором — популярне туристичне місце."
      }
    ]
  },

  {
    id: "neuschwanstein",
    country: "germany",
    title: "Замок Нойшванштайн",
    city: "Баварія",
    modelPath: "models/germany/neuschwanstein_castle_bavaria_germany.glb",
    description: "Відомий баварський замок XIX століття, що надихнув багато мистецьких образів.",
    textFile: "texts/buildings/neuschwanstein.txt",
    images: [
      "images/germany/neuschwanstein1.jpg",
      "images/germany/neuschwanstein2.jpg",
      "images/germany/neuschwanstein3.jpg"
    ],
    points: [
      {
        name: "Головний вхід",
        pos: [0.42, 0.63, -1.28],
        text: "Вхід до замку Нойшванштайн."
      },
      {
        name: "Вежі замку",
        pos: [0.26, 0.88, -1.63],
        text: "Вежі замку, характерні для архітектури XIX століття."
      },
      {
        name: "Центральна частина",
        pos: [0.37, 0.97, -1.69],
        text: "Центральна частина замкового комплексу."
      }
    ]
  },

  {
    id: "big-ben",
    country: "england",
    title: "Біг-Бен (Вежа Єлизавети)",
    city: "Лондон",
    modelPath: "models/england/big_ben.glb",
    description: "Відома годинникова вежа в Лондоні, частина Вестмінстерського палацу.",
    textFile: "texts/buildings/big-ben.txt",
    images: [
      "images/england/bigben1.jpg",
      "images/england/bigben2.jpg",
      "images/england/bigben3.jpg"
    ],
    points: [
      {
        name: "Основа вежі",
        pos: [0.01, -2.32, 0.23],
        text: "Основа вежі Біг-Бен."
      },
      {
        name: "Циферблат",
        pos: [-0.06, -1.52, -0.02],
        text: "Відомий годинниковий циферблат вежі."
      },
      {
        name: "Верхівка вежі",
        pos: [-0.23, -3.67, 0.01],
        text: "Верхня частина вежі, де розташовано дзвін."
      }
    ]
  },

  {
    id: "buckingham",
    country: "england",
    title: "Букінгемський палац",
    city: "Лондон",
    modelPath: "models/england/buckingham_palace.glb",
    description: "Офіційна резиденція британського монарха в Лондоні.",
    textFile: "texts/buildings/buckingham.txt",
    images: [
      "images/england/buckingham1.jpg",
      "images/england/buckingham2.jpg",
      "images/england/buckingham3.jpg"
    ],
    points: [
      {
        name: "Головні ворота",
        pos: [-10.71, -20.28, 11.54],
        text: "Головний вхід до Букінгемського палацу."
      },
      {
        name: "Центральний фасад",
        pos: [-11.18, -20.20, 12.96],
        text: "Центральна частина фасаду палацу."
      },
      {
        name: "Палац",
        pos: [-11.81, -20.27, 12.28],
        text: "Основна частина резиденції британського монарха."
      }
    ]
  }
];

export function getBuildingById(id) {
  return BUILDINGS.find((building) => building.id === id);
}

export function getCountryName(countryId) {
  const country = COUNTRIES.find((item) => item.id === countryId);
  return country ? country.name : countryId;
}