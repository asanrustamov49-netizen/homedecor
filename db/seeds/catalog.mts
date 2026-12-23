// Demo catalog. Photos: Unsplash License. Kyrgyz texts are a draft for review.
type Bilingual = [ru: string, ky: string];

type SeedCategory = {
  slug: string;
  name: Bilingual;
  description: Bilingual;
  photo: string;
};

type SeedProduct = {
  category: string;
  slug: string;
  name: Bilingual;
  description: Bilingual;
  material: string;
  size: [width: number, height: number, depth: number];
  photo: string;
  variants: [color: string, soms: number, stock: number][];
  featured?: boolean;
};

export const categories: SeedCategory[] = [
  {
    slug: "sofas",
    name: ["Диваны и кресла", "Дивандар жана креслолор"],
    description: [
      "Мягкая мебель для гостиной и тихого угла с книгой.",
      "Конок бөлмө жана китеп окуган тынч бурч үчүн жумшак эмерек.",
    ],
    photo: "1583847268964-b28dc8f51f92",
  },
  {
    slug: "tables",
    name: ["Столы", "Үстөлдөр"],
    description: [
      "Обеденные, рабочие и приставные столы.",
      "Тамактануучу, жумушчу жана кичине үстөлдөр.",
    ],
    photo: "1577140917170-285929fb55b7",
  },
  {
    slug: "chairs",
    name: ["Стулья", "Отургучтар"],
    description: [
      "Стулья и барные табуреты для кухни и столовой.",
      "Ашкана үчүн отургучтар жана бийик табуреттер.",
    ],
    photo: "1551298370-9d3d53740c72",
  },
  {
    slug: "storage",
    name: ["Хранение", "Сактоо"],
    description: [
      "Шкафы, полки и тумбы, в которых у вещей есть место.",
      "Буюмдарга орун берген шкафтар, текчелер жана тумбалар.",
    ],
    photo: "1543248939-4296e1fea89b",
  },
  {
    slug: "lighting",
    name: ["Освещение", "Жарык"],
    description: [
      "Подвесные, настольные и напольные светильники.",
      "Асма, үстөл жана пол чырактары.",
    ],
    photo: "1540932239986-30128078f3c5",
  },
  {
    slug: "decor",
    name: ["Декор", "Декор"],
    description: [
      "Вазы и текстиль, которые завершают комнату.",
      "Бөлмөнү толуктаган вазалар жана текстиль.",
    ],
    photo: "1612196808214-b8e1d6145a8c",
  },
];

export const products: SeedProduct[] = [
  {
    category: "sofas",
    slug: "sofa-arashan",
    name: ["Диван «Арашан»", "«Арашан» диваны"],
    description: [
      "Трёхместный диван в бархате на тонких деревянных ножках.",
      "Ичке жыгач буттуу, баркыт капталган үч орундуу диван.",
    ],
    material: "velvet",
    size: [210, 82, 90],
    photo: "1555041469-a586c61ea9bc",
    variants: [
      ["green", 68500, 4],
      ["blue", 68500, 2],
      ["terracotta", 71000, 0],
    ],
    featured: true,
  },
  {
    category: "sofas",
    slug: "sofa-naryn",
    name: ["Диван «Нарын»", "«Нарын» диваны"],
    description: [
      "Кожаный диван с мягкими подушками и низкой спинкой.",
      "Жумшак жаздыктуу, арткысы жапыс булгаары диван.",
    ],
    material: "leather",
    size: [225, 78, 95],
    photo: "1540574163026-643ea20ade25",
    variants: [["brown", 112000, 3]],
    featured: true,
  },
  {
    category: "sofas",
    slug: "sofa-karakol",
    name: ["Диван «Каракол»", "«Каракол» диваны"],
    description: [
      "Двухместный диван из плотной ткани тёплого оттенка.",
      "Жылуу түстөгү тыгыз кездемеден жасалган эки орундуу диван.",
    ],
    material: "fabric",
    size: [180, 84, 92],
    photo: "1578500494198-246f612d3b3d",
    variants: [
      ["brown", 59900, 5],
      ["gray", 59900, 6],
    ],
  },
  {
    category: "sofas",
    slug: "sofa-toktogul",
    name: ["Диван «Токтогул»", "«Токтогул» диваны"],
    description: [
      "Лаконичный кожаный диван на металлическом основании.",
      "Металл негиздеги жөнөкөй булгаары диван.",
    ],
    material: "leather",
    size: [200, 76, 88],
    photo: "1549187774-b4e9b0445b41",
    variants: [["terracotta", 98000, 2]],
    featured: true,
  },
  {
    category: "sofas",
    slug: "sofa-osh",
    name: ["Диван «Ош»", "«Ош» диваны"],
    description: [
      "Классический диван с каретной стяжкой и скруглёнными подлокотниками.",
      "Тегерек жөлөнгүчтүү, чегерилген классикалык диван.",
    ],
    material: "leather",
    size: [190, 75, 90],
    photo: "1573866926487-a1865558a9cf",
    variants: [["black", 124000, 0]],
  },
  {
    category: "sofas",
    slug: "armchair-talas",
    name: ["Кресло «Талас»", "«Талас» креслосу"],
    description: [
      "Кресло с высокой спинкой и яркой обивкой.",
      "Бийик жөлөнгүчтүү, ачык түстүү кресло.",
    ],
    material: "fabric",
    size: [76, 98, 82],
    photo: "1586023492125-27b2c045efd7",
    variants: [
      ["yellow", 32500, 7],
      ["gray", 31000, 3],
    ],
    featured: true,
  },
  {
    category: "sofas",
    slug: "armchair-kemin",
    name: ["Кресло «Кемин»", "«Кемин» креслосу"],
    description: [
      "Невысокое кресло с открытой спинкой на деревянных ножках.",
      "Жыгач буттуу, арткысы ачык жапыс кресло.",
    ],
    material: "fabric",
    size: [72, 74, 70],
    photo: "1506898667547-42e22a46e125",
    variants: [["blue", 27800, 4]],
  },

  {
    category: "tables",
    slug: "table-suusamyr",
    name: ["Обеденный стол «Суусамыр»", "«Суусамыр» тамак үстөлү"],
    description: [
      "Стол из дуба для шести человек.",
      "Алты кишилик эмен үстөл.",
    ],
    material: "oak",
    size: [180, 75, 90],
    photo: "1577140917170-285929fb55b7",
    variants: [
      ["natural", 54000, 3],
      ["brown", 56500, 2],
    ],
    featured: true,
  },
  {
    category: "tables",
    slug: "table-chatkal",
    name: ["Стол «Чаткал»", "«Чаткал» үстөлү"],
    description: [
      "Рабочий или обеденный стол из ореха с наклонными ножками.",
      "Буттары кыйшык, жаңгак жыгачынан жумушчу же тамак үстөлү.",
    ],
    material: "walnut",
    size: [160, 74, 80],
    photo: "1611269154421-4e27233ac5c7",
    variants: [["brown", 62000, 2]],
  },
  {
    category: "tables",
    slug: "table-ala-too",
    name: ["Круглый стол «Ала-Тоо»", "«Ала-Тоо» тегерек үстөлү"],
    description: [
      "Круглый стол на четверых с белой столешницей.",
      "Төрт кишилик, үстү ак тегерек үстөл.",
    ],
    material: "oak",
    size: [100, 74, 100],
    photo: "1533090481720-856c6e3c1fdc",
    variants: [["white", 28900, 8]],
  },
  {
    category: "tables",
    slug: "console-jeti-oguz",
    name: ["Консоль «Джети-Огуз»", "«Жети-Өгүз» консолу"],
    description: [
      "Узкий стол из массива для прихожей или рабочего места.",
      "Кире бериш же жумуш орду үчүн массивден жасалган кууш үстөл.",
    ],
    material: "oak",
    size: [140, 76, 45],
    photo: "1530018607912-eff2daa1bac4",
    variants: [["natural", 31500, 4]],
  },
  {
    category: "tables",
    slug: "side-table-ak-suu",
    name: ["Приставной столик «Ак-Суу»", "«Ак-Суу» кичине үстөлү"],
    description: [
      "Лёгкий столик у кровати или дивана.",
      "Керебет же диван жанына коюлуучу жеңил үстөл.",
    ],
    material: "oak",
    size: [45, 50, 45],
    photo: "1499933374294-4584851497cc",
    variants: [
      ["white", 8900, 12],
      ["black", 8900, 0],
    ],
  },
  {
    category: "tables",
    slug: "desk-bishkek",
    name: ["Письменный стол «Бишкек»", "«Бишкек» жазуу үстөлү"],
    description: [
      "Просторный белый стол на козлах для работы дома.",
      "Үйдө иштөө үчүн кең ак үстөл.",
    ],
    material: "oak",
    size: [150, 73, 75],
    photo: "1518455027359-f3f8164ba6bd",
    variants: [["white", 24500, 6]],
  },

  {
    category: "chairs",
    slug: "chair-sary-chelek",
    name: ["Стул «Сары-Челек»", "«Сары-Челек» отургучу"],
    description: [
      "Мягкий стул с округлой спинкой и ножками из дуба.",
      "Арткысы тегерек, буттары эмен жумшак отургуч.",
    ],
    material: "fabric",
    size: [56, 82, 58],
    photo: "1598300042247-d088f8ab3a91",
    variants: [
      ["gray", 14900, 14],
      ["beige", 14900, 8],
    ],
    featured: true,
  },
  {
    category: "chairs",
    slug: "chair-tamga",
    name: ["Стул «Тамга»", "«Тамга» отургучу"],
    description: [
      "Поворотный стул с широким сиденьем.",
      "Отургучу кең, айланма отургуч.",
    ],
    material: "fabric",
    size: [60, 78, 58],
    photo: "1580480055273-228ff5388ef8",
    variants: [["beige", 18700, 5]],
  },
  {
    category: "chairs",
    slug: "chair-kochkor",
    name: ["Стул «Кочкор»", "«Кочкор» отургучу"],
    description: [
      "Стул с цельным сиденьем и мягкой подушкой.",
      "Бүтүн отургучтуу, жумшак жаздыкчалуу отургуч.",
    ],
    material: "plastic",
    size: [49, 82, 53],
    photo: "1592078615290-033ee584e267",
    variants: [
      ["black", 7400, 20],
      ["white", 7400, 16],
    ],
  },
  {
    category: "chairs",
    slug: "chair-bokonbaevo",
    name: ["Стул «Боконбаево»", "«Бөкөнбаев» отургучу"],
    description: [
      "Яркий штабелируемый стул для кухни и террасы.",
      "Ашкана жана терраса үчүн ачык түстүү отургуч.",
    ],
    material: "plastic",
    size: [52, 80, 52],
    photo: "1551298370-9d3d53740c72",
    variants: [
      ["yellow", 6900, 11],
      ["gray", 6900, 9],
    ],
  },
  {
    category: "chairs",
    slug: "stool-son-kul",
    name: ["Барный табурет «Сон-Куль»", "«Соң-Көл» бийик табурети"],
    description: [
      "Деревянный табурет для кухонного острова.",
      "Ашкана аралчасы үчүн жыгач табурет.",
    ],
    material: "oak",
    size: [36, 65, 36],
    photo: "1503602642458-232111445657",
    variants: [
      ["white", 6200, 10],
      ["natural", 6200, 0],
    ],
  },
  {
    category: "chairs",
    slug: "stool-kerben",
    name: ["Барный стул «Кербен»", "«Кербен» бар отургучу"],
    description: [
      "Высокий стул со спинкой и опорой для ног.",
      "Жөлөнгүчү жана бут тирөөчү бар бийик отургуч.",
    ],
    material: "plastic",
    size: [47, 104, 50],
    photo: "1581539250439-c96689b516dd",
    variants: [["black", 9800, 6]],
  },

  {
    category: "storage",
    slug: "wardrobe-uzgen",
    name: ["Шкаф «Узген»", "«Өзгөн» шкафы"],
    description: [
      "Двухдверный шкаф с фасадом из ореха.",
      "Беттери жаңгактан, эки эшиктүү шкаф.",
    ],
    material: "walnut",
    size: [120, 200, 60],
    photo: "1558997519-83ea9252edf8",
    variants: [["brown", 87000, 2]],
    featured: true,
  },
  {
    category: "storage",
    slug: "tv-stand-ysyk-kol",
    name: ["Подвесная тумба «Ысык-Кёль»", "«Ысык-Көл» асма тумбасы"],
    description: [
      "Длинная тумба под телевизор с полками и ящиками.",
      "Телевизор үчүн текчелүү жана суурмалуу узун тумба.",
    ],
    material: "walnut",
    size: [220, 40, 40],
    photo: "1594026112284-02bb6f3352fe",
    variants: [["brown", 46500, 3]],
  },
  {
    category: "storage",
    slug: "sideboard-arslanbob",
    name: ["Комод «Арсланбоб»", "«Арстанбап» комоду"],
    description: [
      "Низкий комод из дуба для гостиной или спальни.",
      "Конок же уктоочу бөлмө үчүн эмен жапыс комод.",
    ],
    material: "oak",
    size: [160, 72, 42],
    photo: "1616046229478-9901c5536a45",
    variants: [["natural", 58900, 4]],
    featured: true,
  },
  {
    category: "storage",
    slug: "shelf-at-bashy",
    name: ["Стеллаж «Ат-Башы»", "«Ат-Башы» текчеси"],
    description: [
      "Высокий узкий стеллаж с открытыми полками.",
      "Ачык текчелүү бийик, кууш стеллаж.",
    ],
    material: "oak",
    size: [60, 210, 35],
    photo: "1595428774223-ef52624120d2",
    variants: [["natural", 26400, 5]],
  },
  {
    category: "storage",
    slug: "shelves-tokmok",
    name: ["Настенные полки «Токмок»", "«Токмок» дубал текчелери"],
    description: [
      "Модульные полки для книг и растений.",
      "Китептер жана өсүмдүктөр үчүн модулдук текчелер.",
    ],
    material: "oak",
    size: [180, 200, 25],
    photo: "1543248939-4296e1fea89b",
    variants: [["natural", 19800, 7]],
  },
  {
    category: "storage",
    slug: "nightstand-kadamjay",
    name: ["Прикроватная тумба «Кадамжай»", "«Кадамжай» тумбасы"],
    description: [
      "Открытая тумба со скруглёнными углами.",
      "Бурчтары тегерек ачык тумба.",
    ],
    material: "oak",
    size: [50, 45, 38],
    photo: "1532372320572-cda25653a26d",
    variants: [["natural", 13200, 9]],
  },

  {
    category: "lighting",
    slug: "pendant-tash-rabat",
    name: ["Подвесной светильник «Таш-Рабат»", "«Таш-Рабат» асма чырагы"],
    description: [
      "Металлический плафон с медным оттенком.",
      "Жез түстүү металл плафон.",
    ],
    material: "metal",
    size: [28, 32, 28],
    photo: "1540932239986-30128078f3c5",
    variants: [
      ["copper", 11900, 10],
      ["black", 11400, 6],
    ],
    featured: true,
  },
  {
    category: "lighting",
    slug: "pendant-alamedin",
    name: ["Подвесной светильник «Аламедин»", "«Аламүдүн» асма чырагы"],
    description: [
      "Белый конический плафон для кухни и столовой.",
      "Ашкана үчүн ак конус плафон.",
    ],
    material: "metal",
    size: [36, 26, 36],
    photo: "1513506003901-1e6a229e2d15",
    variants: [["white", 7600, 15]],
  },
  {
    category: "lighting",
    slug: "floor-lamp-kegeti",
    name: ["Торшер «Кегеты»", "«Кегети» торшери"],
    description: [
      "Торшер с поворотным плафоном для чтения.",
      "Окуу үчүн плафону бурулма торшер.",
    ],
    material: "metal",
    size: [40, 170, 34],
    photo: "1507473885765-e6ed057f782c",
    variants: [["gray", 12800, 5]],
  },
  {
    category: "lighting",
    slug: "table-lamp-barskoon",
    name: ["Настольная лампа «Барскоон»", "«Барскоон» үстөл чырагы"],
    description: [
      "Лампа на деревянной треноге с тканевым абажуром.",
      "Кездеме абажурлуу, үч буттуу жыгач чырак.",
    ],
    material: "oak",
    size: [32, 55, 32],
    photo: "1517991104123-1d56a6e81ed9",
    variants: [["natural", 9400, 8]],
  },
  {
    category: "lighting",
    slug: "desk-lamp-chuy",
    name: ["Рабочая лампа «Чуй»", "«Чүй» жумуш чырагы"],
    description: [
      "Компактная лампа с направленным светом.",
      "Жарыгы багытталган чакан чырак.",
    ],
    material: "metal",
    size: [22, 45, 22],
    photo: "1543198126-a8ad8e47fb22",
    variants: [["white", 5600, 0]],
  },

  {
    category: "decor",
    slug: "vase-saimaluu-tash",
    name: ["Ваза «Саймалуу-Таш»", "«Саймалуу-Таш» вазасы"],
    description: [
      "Крупная керамическая ваза с матовой поверхностью.",
      "Бети күңүрт, чоң керамика ваза.",
    ],
    material: "ceramic",
    size: [28, 36, 28],
    photo: "1612196808214-b8e1d6145a8c",
    variants: [["white", 6400, 13]],
    featured: true,
  },
  {
    category: "decor",
    slug: "vases-burana",
    name: ["Набор ваз «Бурана»", "«Бурана» вазалар топтому"],
    description: [
      "Три керамические вазы-бутылки разной высоты.",
      "Бийиктиги ар башка үч керамика ваза.",
    ],
    material: "ceramic",
    size: [30, 28, 12],
    photo: "1565193566173-7a0ee3dbe261",
    variants: [["gray", 5200, 9]],
  },
  {
    category: "decor",
    slug: "cushion-kyrchyn",
    name: ["Подушка «Кырчын»", "«Кырчын» жаздыгы"],
    description: [
      "Декоративная подушка из плотной ткани.",
      "Тыгыз кездемеден жасалган декоративдик жаздык.",
    ],
    material: "fabric",
    size: [45, 45, 15],
    photo: "1550254478-ead40cc54513",
    variants: [
      ["yellow", 1900, 25],
      ["green", 1900, 18],
    ],
  },
];
