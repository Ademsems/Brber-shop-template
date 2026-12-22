// ============================================================
// OBJECT STAGE — demo content, swap per client.
// Images: transparent PNG, 1600x1600, object centred with ~6% padding,
// light from the upper left. Replace the files in /public/objects.
// ============================================================

type Text = { sk: string; en: string };

export interface StageStep {
  id: "razor" | "clippers" | "scissors" | "brush" | "pomade" | "pole";
  image: string;
  name: Text;
  description: Text;
  /** "from" price in EUR — demo value */
  price: number;
  /** stage background; cream text on it must stay >= 4.5:1 */
  color: string;
  /** price + button colour; must stay >= 4.5:1 on `color` */
  accent: string;
}

export const STAGE_TEXT_COLOR = "#f7efe2";

export const STAGE: readonly StageStep[] = [
  {
    id: "razor",
    image: "/objects/razor.png",
    name: { sk: "Holiaci rituál", en: "Hot Towel Shave" },
    description: { sk: "Horúci uterák a holenie britvou.", en: "A hot towel and a straight-razor shave." },
    price: 18,
    color: "#4a1219",
    accent: "#f0c9a0",
  },
  {
    id: "clippers",
    image: "/objects/clippers.png",
    name: { sk: "Fade strih", en: "Fade Cut" },
    description: { sk: "Plynulý prechod strojčekom.", en: "A smooth gradient with the clippers." },
    price: 20,
    color: "#10342a",
    accent: "#a8dcc4",
  },
  {
    id: "scissors",
    image: "/objects/scissors.png",
    name: { sk: "Klasický strih", en: "Classic Cut" },
    description: { sk: "Umytie, strih nožnicami a styling.", en: "Wash, scissor cut and style." },
    price: 15,
    color: "#12213f",
    accent: "#b4cbf2",
  },
  {
    id: "brush",
    image: "/objects/brush.png",
    name: { sk: "Úprava brady", en: "Beard Trim" },
    description: { sk: "Tvarovanie a úprava brady.", en: "Shape and tidy your beard." },
    price: 10,
    color: "#5c4216",
    accent: "#ffe2a3",
  },
  {
    id: "pomade",
    image: "/objects/pomade.png",
    name: { sk: "Styling", en: "Styling" },
    description: { sk: "Pomáda a finálny tvar účesu.", en: "Pomade and a finished shape." },
    price: 8,
    color: "#1f1d1b",
    accent: "#d9b26a",
  },
  {
    id: "pole",
    image: "/objects/pole.png",
    name: { sk: "Klasické kombo", en: "Classic Combo" },
    description: { sk: "Strih a úprava brady naraz.", en: "Haircut and beard trim in one visit." },
    price: 23,
    color: "#6e1420",
    accent: "#f7efe2",
  },
];
