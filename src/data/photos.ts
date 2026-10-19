import type { Photo } from "../types";

// Every id below was checked against images.unsplash.com and its content looked at,
// so alt text describes what is actually in the frame.
const u = (id: string) => `https://images.unsplash.com/photo-${id}`;

const p = (key: string, id: string, alt: string): Photo => ({ id: key, url: u(id), alt });

export const PHOTOS = {
  latteCheers: p("latte-cheers", "1495474472287-4d71bcdd2085", "three friends clinking lattes and an iced coffee over a wooden table"),
  lattesPlants: p("lattes-plants", "1509042239860-f550ce710b93", "two cappuccinos with heart latte art among potted herbs"),
  cafeSign: p("cafe-sign", "1501339847302-ac426a4a7cbb", "a glowing cafe sign above a dark espresso bar"),
  brightInterior: p("bright-interior", "1554118811-1e0d58224f24", "a bright cafe interior with white chairs and hanging plants"),
  frenchPressWindow: p("french-press-window", "1445116572660-236099ec97a0", "a french press and cups on a round table by a big window"),
  brickBar: p("brick-bar", "1453614512568-c4024d13c247", "a white brick coffee bar with shelves, bulbs and a grinder"),
  chemex: p("chemex", "1442512595331-e89e73853f31", "a barista pouring water over a chemex pour-over"),
  icedGlass: p("iced-glass", "1461023058943-07fcbe16d735", "an iced coffee with milk swirling through it"),
  portafilterFlatlay: p("portafilter-flatlay", "1497935586351-b67a49e012bf", "a portafilter, beans and grounds on a dark wooden board"),
  portafilterGrounds: p("portafilter-grounds", "1511920170033-f8396924c348", "portafilters full of fresh grounds and whole beans beside a latte"),
  blackCrema: p("black-crema", "1514432324607-a09d9b4aefdd", "a cup of black coffee with crema, seen from above"),
  greenHall: p("green-hall", "1521017432531-fbd92d768814", "a large cafe hall with green walls and long wooden tables"),
  busyCafe: p("busy-cafe", "1525610553991-2bede1a236e2", "a busy cafe with chalkboard menus and people at tables"),
  streetTerrace: p("street-terrace", "1559925393-8be0ec4767c8", "a sidewalk cafe terrace with a chalkboard sign"),
  gardenCafe: p("garden-cafe", "1600093463592-8e36ae95ef56", "a greenhouse-style cafe full of plants and bistro chairs"),
  cortadoSun: p("cortado-sun", "1559496417-e7f25cb247f3", "a cortado in a small glass with leaf shadows on a white table"),
  matchaArt: p("matcha-art", "1515823064-d6e0c04616a7", "a matcha latte with a leaf pattern in a white cup"),
  matchaLaptop: p("matcha-laptop", "1536256263959-770b48d82b0a", "a matcha latte beside a laptop and phone"),
  croissantsLattes: p("croissants-lattes", "1515823662972-da6a2e4d3002", "flaky croissants and lattes shared around a table"),
  croissantsDark: p("croissants-dark", "1555507036-ab1f4038808a", "croissants dusted with flour on a dark slate"),
  breadLoaves: p("bread-loaves", "1509440159596-0249088772ff", "seeded sourdough loaves with wheat stalks"),
  croissantPile: p("croissant-pile", "1530610476181-d83430b64dcd", "a pile of golden croissants in a warm bakery"),
  coffeeInBed: p("coffee-in-bed", "1517487881594-2787fef5ebf7", "a latte on a tray among white linen"),
  twoLattesLeaves: p("two-lattes-leaves", "1507133750040-4a8f57021571", "two lattes on a wooden stool surrounded by leaves"),
  cupCircle: p("cup-circle", "1498804103079-a6351b050096", "a circle of coffees on a round wooden table"),
  espressoBlue: p("espresso-blue", "1485808191679-5f86510681a2", "a small coffee in a white cup on a pale blue saucer"),
  greenCup: p("green-cup", "1523942839745-7848c839b661", "a latte with heart art in a dark green cup"),
  whiteArches: p("white-arches", "1567880905822-56f8e06fe630", "an airy white cafe with arched windows and a wooden counter"),
  chalkCounter: p("chalk-counter", "1559305616-3f99cd43e353", "a cafe counter under three chalkboard menus"),
  menuCounter: p("menu-counter", "1442975631115-c4f7b05b8a2c", "a cafe counter with chalkboard menus and pendant lamps"),
  blackLeaves: p("black-leaves", "1494314671902-399b18174975", "black coffee on a pink plate among green leaves"),
  whiteCup: p("white-cup", "1504630083234-14187a9df0f5", "a simple white cup of black coffee"),
  breakfastTable: p("breakfast-table", "1528699633788-424224dc89b5", "a breakfast spread with coffee, juice and pastries"),
  milkPour: p("milk-pour", "1541167760496-1628856ab772", "milk being poured into a latte held in a hand"),
  latteTop: p("latte-top", "1572442388796-11668a67e53d", "a rosetta latte in a white cup from above"),
  latteGlass: p("latte-glass", "1570968915860-54d5c301fa9f", "a latte in a double-walled glass on a weathered table"),
  windowSeat: p("window-seat", "1534040385115-33dcb3acba5b", "a sunny window seat with a coffee, notebook and glasses"),
  beans: p("beans", "1447933601403-0c6688de566e", "a close field of roasted coffee beans"),
  coffeeBag: p("coffee-bag", "1559056199-641a0ac8b55e", "a white bag of single-origin coffee"),
  icedLatte: p("iced-latte", "1517701604599-bb29b565090c", "an iced latte on a wooden counter"),
  espressoMachine: p("espresso-machine", "1461988091159-192b6df7054f", "a chrome espresso machine with glowing gauges"),
  counterPay: p("counter-pay", "1556742049-0cfed4f6a45d", "a guest paying at a bright minimalist coffee counter"),
  beansClose: p("beans-close", "1580933073521-dc49ac0d4e6a", "roasted coffee beans up close"),
  steamingCup: p("steaming-cup", "1497515114629-f71d768fd07c", "a steaming white cup on scattered beans"),
  pourOverBar: p("pour-over-bar", "1513267048331-5611cad62e41", "a barista making three pour-overs at a white bar"),
  bigHall: p("big-hall", "1525648199074-cee30ba79a4a", "a tall cafe hall with pendant lamps and a long bar"),
  bikesCafe: p("bikes-cafe", "1493857671505-72967e2e2760", "a concrete cafe with bikes parked under a menu board"),
  lattePour: p("latte-pour", "1514066558159-fc8c737ef259", "a tattooed barista pouring latte art"),
  fourLattes: p("four-lattes", "1529892485617-25f63cd7b1e9", "four lattes with leaf art on a dark round table"),
  industrial: p("industrial", "1542181961-9590d0c79dab", "an industrial cafe with steel windows and a warm-lit bar"),
  cappuccinoPlant: p("cappuccino-plant", "1520031441872-265e4ff70366", "a cappuccino beside a small succulent in low light"),
  cherries: p("cherries", "1517256064527-09c73fc73e38", "ripening coffee cherries on the branch"),
  baristasOverhead: p("baristas-overhead", "1508766917616-d22f3f1eea14", "baristas working behind a busy bar, from above"),
} satisfies Record<string, Photo>;

export type PhotoKey = keyof typeof PHOTOS;

export const AVATARS = {
  maya: u("1494790108377-be9c29b29330"),
  theo: u("1507003211169-0a1dd7228f2d"),
  june: u("1438761681033-6461ffad8d80"),
  rafael: u("1500648767791-00dcc994a43e"),
  iris: u("1534528741775-53994a69daeb"),
  sam: u("1506794778202-cad84cf45f1d"),
  noor: u("1544005313-94ddf0286df2"),
  pia: u("1517841905240-472988babdf9"),
  oscar: u("1539571696357-5a69c17a67c6"),
  ama: u("1531123897727-8f129e1688ce"),
};

// Size any unsplash url. Square crops for avatars and thumbnails, width-only for hero art.
export const photoUrl = (url: string, w: number, h?: number, q = 75) =>
  url.startsWith("https://images.unsplash.com")
    ? `${url}?auto=format&fit=crop&w=${w}${h ? `&h=${h}` : ""}&q=${q}`
    : url;
