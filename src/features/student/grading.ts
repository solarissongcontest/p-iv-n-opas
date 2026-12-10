import type { ExamItem } from "./content.ts";
import { correctAnswer, normalizeAnswer } from "./answer.ts";

export type ChoiceQuestion = { label: string; options: string[]; correct: number; why: string };
const choice = (
  label: string,
  options: string[],
  correct: number,
  why: string,
): ChoiceQuestion => ({ label, options, correct, why });

/** The original meaning and justification points are assessed through explicit choices.
 * This avoids guessing the meaning of pupils' freely written explanations. */
export const choicesByItem: Record<string, ChoiceQuestion[]> = {
  "e6-0": [
    choice(
      "Mitä isoäiti tarkoittaa?",
      ["Suurikokoista äitiä", "Vanhemman äitiä", "Perheen vanhinta sisarusta"],
      1,
      "Yhdyssana isoäiti tarkoittaa tiettyä sukulaisuussuhdetta.",
    ),
    choice(
      "Mitä iso äiti tarkoittaa?",
      ["Suurikokoista äitiä", "Vanhemman äitiä", "Äitiä, jolla on monta lasta"],
      0,
      "Erillinen adjektiivi iso kuvailee äitiä.",
    ),
  ],
  "e6-1": [
    choice(
      "Mikä on märkäpuku?",
      ["Mikä tahansa kastunut vaate", "Vedenpitävä sateenvarjo", "Vesiurheiluun tarkoitettu puku"],
      2,
      "Märkäpuku on tietyn vaatetyypin nimi.",
    ),
    choice(
      "Mikä on märkä puku?",
      ["Kastunut puku", "Vesiurheilupuku", "Kuivana pidettävä työasu"],
      0,
      "Märkä kuvailee puvun tilaa.",
    ),
  ],
  "e6-2": [
    choice(
      "Mitä mustarastas tarkoittaa?",
      ["Mitä tahansa mustaa lintua", "Tiettyä lintulajia", "Tietyn linnun yksilönimeä"],
      1,
      "Mustarastas on lajin nimitys.",
    ),
    choice(
      "Mitä musta rastas tarkoittaa?",
      ["Aina mustarastaslajia", "Linnun erisnimeä", "Väriltään mustaa rastasta"],
      2,
      "Musta kuvailee rastaan väriä.",
    ),
  ],
  "e6-3": [
    choice(
      "Mitä talonmies tarkoittaa?",
      ["Kiinteistön hoitajaa", "Ketä tahansa talossa asuvaa miestä", "Talon omistajaa aina"],
      0,
      "Talonmies on tehtävänimitys.",
    ),
    choice(
      "Mitä talon mies tarkoittaa?",
      ["Aina kiinteistön hoitajaa", "Taloon liittyvää miestä", "Rakennuksen lajia"],
      1,
      "Talon ilmaisee suhdetta taloon.",
    ),
  ],
  "e6-4": [
    choice(
      "Mikä perustelu on oikea?",
      [
        "Vain tummanvihreä: kaikki värit ovat yhdyssanoja",
        "Vain tumman vihreä: adjektiivit ovat aina erillään",
        "Molemmat: sävyä kuvaava genetiivimuotoinen adjektiivi sallii tässä kummankin asun",
      ],
      2,
      "Sävyä kuvaava tumman sallii molemmat asut.",
    ),
  ],
  "e6-5": [
    choice(
      "Mikä perustelu on oikea?",
      [
        "Erikokoinen: eri ja sitä seuraava adjektiivi kirjoitetaan yhteen",
        "Eri kokoinen: eri kirjoitetaan aina erilleen",
        "Molemmat: eri toimii samoin kuin tämän",
      ],
      0,
      "Eri-alkuinen adjektiivi muodostaa yhdyssanan.",
    ),
  ],
  "e6-6": [
    choice(
      "Mikä perustelu on oikea?",
      [
        "Vain tämän tyyppinen: n-loppuinen sana on aina erillinen",
        "Molemmat: tämän voi liittyä -inen-loppuiseen adjektiiviin yhteen tai erilleen",
        "Vain tämäntyyppinen: kaikki -inen-sanat ovat yhdyssanoja",
      ],
      1,
      "Tämän ja tyyppinen sallivat molemmat kirjoitusasut.",
    ),
  ],
  "e6-7": [
    choice(
      "Mikä on tavallinen värin nimitys?",
      [
        "Sitruunan keltainen, koska värit kirjoitetaan aina erilleen",
        "Sitruunan-keltainen, koska n vaatii yhdysmerkin",
        "Sitruunankeltainen, koska sitruuna kuvaa värisävyä",
      ],
      2,
      "Lyhyt substantiivin genetiivi muodostaa värin kanssa tavallisesti yhdyssanan.",
    ),
  ],
  "e6-8": [
    choice(
      "Mikä perustelu on oikea?",
      [
        "Kauniin sininen: kauniin on väriä arvottava sana",
        "Kauniinsininen: kaikki värit kirjoitetaan yhteen",
        "Molemmat: kaikki n-loppuiset määritteet sallivat kummankin asun",
      ],
      0,
      "Kauniin kertoo mielipiteestä, ei sävystä.",
    ),
  ],
  "e6-9": [
    choice(
      "Mikä perustelu on oikea?",
      [
        "Vain ulos päin: päin on aina erillinen",
        "Molemmat: ulos ja päin voidaan kirjoittaa tässä yhteen tai erilleen",
        "Vain ulospäin: suunnat ovat aina yhdyssanoja",
      ],
      1,
      "Tämä suuntailmaus sallii molemmat asut.",
    ),
  ],
  "e7-0": [
    choice(
      "Miksi?",
      [
        "Pohjois on aina isolla kaikissa yhteyksissä",
        "Maantieteellisen alueen molemmat nimiosat ovat erisnimen osia",
        "Yhdysmerkkiä seuraa aina iso kirjain",
      ],
      1,
      "Vakiintunut alueen nimi kirjoitetaan Pohjois-Eurooppa.",
    ),
  ],
  "e7-1": [
    choice(
      "Miksi?",
      [
        "Suomenkielisen teoksen nimen jokainen sana alkaa isolla",
        "Veljestä on henkilön nimi",
        "Teoksen nimen ensimmäinen sana isolla, yleisniminen jälkiosa pienellä",
      ],
      2,
      "Seitsemän veljestä on teoksen nimi.",
    ),
  ],
  "e7-2": [
    choice(
      "Miksi?",
      [
        "Suomen on isolla vain siksi, että se aloittaa virkkeen",
        "Kielten nimet kirjoitetaan aina isolla",
        "Suomen on valtion nimi tässä virkkeessä",
      ],
      0,
      "Kielen nimi on yleensä pieni, mutta virkkeen alussa iso.",
    ),
  ],
  "e7-3": [
    choice(
      "Miksi?",
      [
        "Maa on aina isolla ja aurinko aina pienellä",
        "Tähtitieteessä nimetyt taivaankappaleet ovat erisnimiä",
        "Kaikki luonnonilmiöt kirjoitetaan isolla",
      ],
      1,
      "Mars, Maa ja Aurinko ovat tässä tähtitieteellisiä nimiä.",
    ),
  ],
  "e7-4": [
    choice(
      "Miksi?",
      [
        "Kuu on aina erisnimi",
        "Luonnossa näkyvät asiat kirjoitetaan isolla",
        "Arkikielessä kuu on yleisnimi ja alkaa pienellä",
      ],
      2,
      "Tähtitieteellinen erisnimi ja arkikielen yleisnimi erotetaan asiayhteydestä.",
    ),
  ],
  "e7-5": [
    choice(
      "Miksi?",
      [
        "Kalevala on erisnimi, päivä yleisnimi",
        "Juhlapäivien kaikki sanat alkavat isolla",
        "Päivää kirjoitetaan isolla taivutuksen vuoksi",
      ],
      0,
      "Kalevalan päivä: vain erisnimi isolla.",
    ),
  ],
  "e7-6": [
    choice(
      "Miksi?",
      [
        "Johtolauseen perään tulee aina piste",
        "Repliikki on yksi virke, joten johtolause erotetaan molemmin puolin pilkulla",
        "Mutta aloittaa tässä uuden virkkeen",
      ],
      1,
      "Johtolause katkaisee mutta ei päätä samaa virkettä.",
    ),
  ],
  "e7-7": [
    choice(
      "Miksi?",
      [
        "Repliikin toinen virke alkaa pienellä",
        "Johtolauseen perään tulee aina pilkku",
        "Repliikissä on kaksi virkettä; johtolauseen jälkeen tulee piste",
      ],
      2,
      "Itsenäinen uusi virke alkaa isolla.",
    ),
  ],
  "e7-8": [
    choice(
      "Miksi?",
      [
        "Oven avaaminen on erillinen kerronnan virke, ei johtolause",
        "Kaikki repliikkiä seuraavat lauseet ovat johtolauseita",
        "Hän on erisnimi",
      ],
      0,
      "Toiminnan kuvaus aloittaa uuden virkkeen.",
    ),
  ],
  "e7-9": [
    choice(
      "Miksi?",
      [
        "Kysymysmerkin jälkeen tarvitaan pilkku",
        "Kysymysmerkki korvaa pilkun ja johtolause jatkuu pienellä",
        "Kysymysmerkki aloittaa aina uuden virkkeen",
      ],
      1,
      "Kysymys- tai huutomerkin jälkeen ei tule erillistä pilkkua ennen johtolausetta.",
    ),
  ],
};

export const proofreadingModel = `Viime viikolla Emma matkusti perheensä kanssa Etelä-Suomeen. He olivat suunnitelleet matkaa koko ajan, vaikka olivat eri mieltä siitä, minne heidän kannattaisi mennä.

”Oletko ottanut mukaasi englanninkielisen matkaoppaan?” kysyi isä.

”En”, Emma vastasi, ”mutta minulla on suomenkielinen kirja.”

”Se riittää.” Isä avasi auton oven.

Matkalla Emma katseli tumman vihreitä metsiä ja luki Harry Potter -kirjaa.`;

export type Criterion = { label: string; model: string; why: string; passed: boolean };
const criterion = (label: string, model: string, why: string, passed: boolean): Criterion => ({
  label,
  model,
  why,
  passed,
});

function preservedOtherText(value: string) {
  // Normalize only the locations which have their own point. Everything else,
  // including the three originally correct expressions, must remain intact.
  let s = normalizeAnswer(value);
  const patches: [RegExp, string][] = [
    [/^viime\s*viikolla\b/i, "Viime viikolla"],
    [/\betelä\s*[-–—]?\s*suomeen\b/i, "Etelä-Suomeen"],
    [/\bkoko\s*ajan\b/i, "koko ajan"],
    [/\benglannin\s*kielisen\b/i, "englanninkielisen"],
    [/matkaoppaan\s*[?!.]?\s*”?\s*,?\s*kysyi isä\./i, "matkaoppaan?” kysyi isä."],
    [/Emma vastasi\s*[,.]?\s*”?\s*mutta minulla/i, "Emma vastasi, ”mutta minulla"],
    [
      /”Se riittää\s*[,.!?]?\s*”\s*,?\s*isä avasi auton oven\./i,
      "”Se riittää.” Isä avasi auton oven.",
    ],
    [/Harry Potter\s*[-–—]?\s*kirjaa/i, "Harry Potter -kirjaa"],
    [/tummanvihreitä/g, "tumman vihreitä"],
  ];
  for (const [pattern, replacement] of patches) s = s.replace(pattern, replacement);
  return s === normalizeAnswer(proofreadingModel);
}

export function proofreadingCriteria(value: string): Criterion[] {
  const s = normalizeAnswer(value);
  const has = (pattern: RegExp) => pattern.test(s);
  // Context anchors ensure that simply listing the corrected words is not a
  // substitute for rewriting the passage. Case and hyphen get independent points.
  return [
    criterion(
      "Ajanilmaus",
      "Viime viikolla",
      "Ajanilmaus kirjoitetaan erilleen; virkkeen alussa iso kirjain.",
      has(/^Viime viikolla Emma\b/),
    ),
    criterion(
      "Alueen yhdysmerkki",
      "Etelä-Suomeen",
      "Alueen nimen osat yhdistetään yhdysmerkillä.",
      has(/perheensä kanssa etelä-suomeen\b/i),
    ),
    criterion(
      "Alueen isot alkukirjaimet",
      "Etelä-Suomeen",
      "Erisnimen molemmat osat alkavat isolla.",
      has(/perheensä kanssa Etelä(?:\s*[-–—]\s*|\s+)Suomeen\b/),
    ),
    criterion(
      "Sanaliitto",
      "koko ajan",
      "Koko ajan kirjoitetaan kahtena sanana.",
      has(/matkaa koko ajan\b/),
    ),
    criterion(
      "Kieltä ilmaiseva adjektiivi",
      "englanninkielisen",
      "Kieleen liittyvä adjektiivi kirjoitetaan yhteen.",
      has(/mukaasi englanninkielisen matkaoppaan\b/),
    ),
    criterion(
      "Kysymys ja johtolause",
      "matkaoppaan?” kysyi isä.",
      "Kysymysmerkin jälkeen ei tule pilkkua ennen johtolausetta.",
      has(/matkaoppaan\?” kysyi isä\./),
    ),
    criterion(
      "Repliikin jatkuminen",
      "Emma vastasi, ”mutta minulla",
      "Sama virke jatkuu: johtolauseen jälkeen pilkku ja pieni alkukirjain.",
      has(/Emma vastasi, ”mutta minulla\b/),
    ),
    criterion(
      "Erillinen kerrontavirke",
      "”Se riittää.” Isä avasi auton oven.",
      "Oven avaaminen on oma virkkeensä, ei johtolause.",
      has(/”Se riittää\.” Isä avasi auton oven\./),
    ),
    criterion(
      "Monisanainen nimi",
      "Harry Potter -kirjaa",
      "Ennen yhdysmerkkiä on välilyönti monisanaisen nimen jälkeen.",
      has(/luki Harry Potter -kirjaa\b/),
    ),
    criterion(
      "Muu teksti säilytetty oikein",
      "eri mieltä · suomenkielinen · tumman vihreitä / tummanvihreitä",
      "Säilytä oikein kirjoitetut ilmaukset ja muut tekstin sanat sekä välimerkit. Älä korjaa hyväksyttyä vaihtoehtoa virheeksi.",
      preservedOtherText(value),
    ),
  ];
}

const skeleton = (s: string) =>
  normalizeAnswer(s)
    .toLocaleLowerCase("fi")
    .replace(/[^\p{L}\p{M}\p{N}]/gu, "");
export function rewriteModels(item: ExamItem): string[] {
  if (item.id === "e8-0")
    return [proofreadingModel, proofreadingModel.replace("tumman vihreitä", "tummanvihreitä")];
  if (item.id.startsWith("e5-")) return item.rubric?.[0] ? [item.rubric[0]] : [];
  if (item.id === "e7-2" || item.id === "e7-3") return [item.prompt, "Virke on oikein."];
  if (item.id.startsWith("e7-")) return item.rubric?.[0] ? [item.rubric[0]] : [];
  return item.answers ?? [];
}

function dialogueStructure(value: string, model: string) {
  const v = normalizeAnswer(value),
    m = normalizeAnswer(model);
  if (!v || skeleton(v) !== skeleton(m)) return false;
  if (m.startsWith("–")) return /^[-–—]/.test(v);
  const expected = m.split("”"),
    actual = v.split("”");
  return (
    expected.length === 3 &&
    actual.length === 3 &&
    expected.every((part, i) => skeleton(part) === skeleton(actual[i] ?? ""))
  );
}
export function autoCriteria(
  item: ExamItem,
  value: string,
  selections: number[] = [],
): Criterion[] {
  if (item.id === "e8-0") return proofreadingCriteria(value);
  if (item.id.startsWith("e5-")) {
    const model = rewriteModels(item)[0]!;
    return [
      criterion(
        "Repliikin ja johtolauseen rakenne",
        model,
        "Säilytä sanat ja niiden järjestys. Merkitse repliikki pyydetyllä tavalla.",
        dialogueStructure(value, model),
      ),
      criterion(
        "Kaikki välimerkit ja alkukirjaimet",
        model,
        "Tarkista myös pilkut, pisteet, isot kirjaimet ja viivan pituus.",
        correctAnswer(value, [model]),
      ),
    ];
  }
  const questions = choicesByItem[item.id] ?? [];
  const selected = questions.map((q, i) =>
    criterion(q.label, q.options[q.correct]!, q.why, selections[i] === q.correct),
  );
  if (item.id.startsWith("e7-")) {
    const models = rewriteModels(item);
    return [
      criterion(
        "Korjattu virke",
        models[0]!,
        "Kirjoita koko virke oikein; jos se on jo oikein, voit säilyttää sen.",
        correctAnswer(value, models),
      ),
      ...selected,
    ];
  }
  if (questions.length) return selected;
  return [
    criterion(
      "Oikea kirjoitusasu",
      item.answers?.join(" / ") ?? "",
      "Vertaa kirjoitusasua hyväksyttyyn malliin.",
      correctAnswer(value, item.answers ?? []),
    ),
  ];
}
export function automaticItemScore(item: ExamItem, answer: string, choices?: number[]) {
  return autoCriteria(item, answer, choices).filter((c) => c.passed).length;
}

export type DiffPart = { kind: "same" | "removed" | "added"; text: string };
const tokens = (s: string) =>
  normalizeAnswer(s).match(/[\p{L}\p{M}\p{N}]+|\s+|[^\p{L}\p{M}\p{N}\s]/gu) ?? [];
/** Word/punctuation-level LCS highlights, with bounded input and no HTML interpolation. */
export function compareText(
  value: string,
  models: string[],
): { parts: DiffPart[]; truncated: boolean } {
  const expected =
    models.find((m) => correctAnswer(value, [m])) ??
    models.find((m) => m.includes("tummanvihreitä") && value.includes("tummanvihreitä")) ??
    models[0] ??
    "";
  const clipped = value.slice(0, 4000),
    a = tokens(clipped),
    b = tokens(expected);
  const cols = b.length + 1;
  const dp = new Uint16Array((a.length + 1) * cols);
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      dp[i * cols + j] =
        a[i] === b[j]
          ? 1 + dp[(i + 1) * cols + j + 1]!
          : Math.max(dp[(i + 1) * cols + j]!, dp[i * cols + j + 1]!);
    }
  }
  const parts: DiffPart[] = [];
  function add(kind: DiffPart["kind"], text: string) {
    const last = parts.at(-1);
    if (last?.kind === kind) last.text += text;
    else parts.push({ kind, text });
  }
  let i = 0,
    j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      add("same", a[i++]!);
      j++;
    } else if (i < a.length && (j >= b.length || dp[(i + 1) * cols + j]! >= dp[i * cols + j + 1]!))
      add("removed", a[i++]!);
    else add("added", b[j++]!);
  }
  return { parts, truncated: value.length > clipped.length };
}
