export type Topic = "compounds" | "names" | "dialogue";
export type Difficulty = 1 | 2 | 3 | 4;
export type Question = {
  id: string;
  topic: Topic;
  difficulty: Difficulty;
  prompt: string;
  answers: string[];
  explanation: string;
};
export type ExamItem = {
  id: string;
  topic: Topic;
  prompt: string;
  points: number;
  answers?: string[];
  rubric?: string[];
};
export type ExamSection = { title: string; instruction: string; items: ExamItem[] };
export const topics: Record<Topic, string> = {
  compounds: "Yhdyssanat ja yhdysmerkit",
  names: "Erisnimet ja alkukirjaimet",
  dialogue: "Vuorosanat ja johtolauseet",
};
export const difficultyLabels = ["", "Perusteet", "Soveltaminen", "Vaikea", "Haastava"];
export const lessons: {
  id: string;
  topic: Topic;
  title: string;
  rule: string;
  examples: string[];
  tip: string;
}[] = [
  {
    id: "c1",
    topic: "compounds",
    title: "Yhdyssana vai sanaliitto?",
    rule: "Yhdyssana muodostaa vakiintuneen merkityskokonaisuuden. Sanaliitto sisältää erillisiä sanoja, jotka voivat kuvata asiaa tai omistamista.",
    examples: ["koulukirja – uusi kirja", "talonmies – talon mies", "märkäpuku – märkä puku"],
    tip: "Pohdi merkitystä. Väliin lisäämisen ja -kin-liitteen kokeilu voi auttaa, mutta ei ratkaise jokaista tapausta.",
  },
  {
    id: "c2",
    topic: "compounds",
    title: "N-alkuosa ja omistaminen",
    rule: "Genetiivimuotoinen alkuosa voi muodostaa yhdyssanan, jos ilmaus on vakiintunut käsite. Muuten sanat ovat usein erillään.",
    examples: [
      "vedenkeitin – veden lämpötila",
      "kirjankansi – kirjan kirjoittaja",
      "kissanpentu – kissan häntä",
    ],
    tip: "N-kirjain ei yksin kerro, kirjoitetaanko sanat yhteen.",
  },
  {
    id: "c3",
    topic: "compounds",
    title: "Yhdysmerkki",
    rule: "Saman vokaalin rajalla käytetään yhdysmerkkiä. Sitä tarvitaan myös numeron, lyhenteen tai erisnimen liittyessä yleissanaan. Monisanaisen nimen jälkeen jätetään välilyönti ennen yhdysmerkkiä.",
    examples: [
      "sade-ennuste; yläaste; syyssade",
      "12-vuotias; USB-kaapeli; Suomi-paita",
      "Harry Potter -kirja; tee se itse -ohje",
      "kesä- ja talviloma; tasa-arvokysymys",
    ],
    tip: "Yhdysmerkki on lyhyt (-), vuorosanaviiva pitkä (–).",
  },
  {
    id: "c4",
    topic: "compounds",
    title: "Ensi, viime, eri ja joka",
    rule: "Ajanilmaukset ovat tavallisesti erillisiä. Vakiintuneet käsitteet ja näistä alkuosista muodostetut -inen-loppuiset adjektiivit kirjoitetaan yhteen.",
    examples: [
      "ensi viikolla – ensi-ilta",
      "viime vuonna – viimevuotinen",
      "eri mieltä – erimielisyys",
      "joka päivä – jokapäiväinen",
    ],
    tip: "Vertaa eri tavalla ja erikokoinen.",
  },
  {
    id: "c5",
    topic: "compounds",
    title: "Kielet, määrä ja adjektiivit",
    rule: "Kielen nimi ja kieli kirjoitetaan erilleen, mutta kielestä muodostettu adjektiivi yhteen. Lukusana voi muodostaa adjektiivin kanssa yhdyssanan.",
    examples: [
      "suomen kieli – suomenkielinen",
      "12-vuotias – kahdentoista vuoden ikäinen",
      "kolmipäiväinen – kolmen päivän mittainen",
      "jääkylmä; tulikuuma; pilkkopimeä",
    ],
    tip: "Väriä kuvaavan adjektiivin genetiivi voidaan usein kirjoittaa myös erilleen: tummanvihreä / tumman vihreä.",
  },
  {
    id: "c6",
    topic: "compounds",
    title: "Vakiintuneet ilmaukset ja vaihtoehdot",
    rule: "Osa sanonnoista kirjoitetaan perinteisesti erikseen ja osa yhteen. Joissakin tapauksissa molemmat muodot käyvät.",
    examples: [
      "itse asiassa; muun muassa; alun perin; koko ajan; lukuun ottamatta",
      "nimenomaan; päinvastoin; ylipäätään",
      "tämäntyyppinen / tämän tyyppinen; ulospäin / ulos päin",
      "sitruunankeltainen; kauniin sininen",
    ],
    tip: "Jos molemmat muodot ovat hyväksyttyjä, älä korjaa oikeaa muotoa virheeksi.",
  },
  {
    id: "n1",
    topic: "names",
    title: "Erisnimi ja yleisnimi",
    rule: "Tietyn ihmisen, eläimen, paikan tai teoksen nimi alkaa isolla. Yleissana alkaa pienellä, paitsi virkkeen alussa.",
    examples: [
      "Musti – koira; Lahti – kaupunki",
      "Päijänne; Eurooppa; Aleksanterinkatu",
      "maanantai; joulukuu; joulu; presidentti",
    ],
    tip: "Virkkeen alussa myös yleisnimi saa ison alkukirjaimen.",
  },
  {
    id: "n2",
    topic: "names",
    title: "Maa, kieli ja kansallisuus",
    rule: "Valtion nimi on erisnimi; kielen ja kansallisuuden nimitykset ovat yleissanoja.",
    examples: [
      "Suomen historia – suomen kieli – suomalainen",
      "Etelä-Suomi – Suomen eteläosa",
      "Pohjois-Eurooppa – pohjoiseurooppalainen",
    ],
    tip: "Ilmansuunta yksin kirjoitetaan pienellä.",
  },
  {
    id: "n3",
    topic: "names",
    title: "Moniosaiset nimet",
    rule: "Suomenkielisessä teoksen nimessä ja useissa moniosaisissa nimissä ensimmäinen sana sekä muut erisnimet alkavat isolla.",
    examples: [
      "Seitsemän veljestä; Tuntematon sotilas",
      "Atlantin valtameri; Aleksis Kiven katu",
      "Euroopan unioni; Yhdistyneet kansakunnat",
    ],
    tip: "Englannin otsikoiden alkukirjainsääntöä ei sovelleta suomenkielisiin nimiin.",
  },
  {
    id: "n4",
    topic: "names",
    title: "Juhlapäivät ja taivaankappaleet",
    rule: "Juhlapäivät alkavat yleensä pienellä, mutta erisnimi säilyy isolla. Tähtitieteellisessä nimikäytössä Maa, Kuu ja Aurinko kirjoitetaan isolla; arkimerkityksessä pienellä.",
    examples: [
      "itsenäisyyspäivä; Kalevalan päivä; Suomen lipun päivä",
      "Maa kiertää Aurinkoa.",
      "Illalla kuu näkyi taivaalla.",
    ],
    tip: "Lue koko virke ennen kuin päätät alkukirjaimen.",
  },
  {
    id: "d1",
    topic: "dialogue",
    title: "Vuorosana ja johtolause",
    rule: "Repliikki voidaan merkitä vuorosanaviivalla tai lainausmerkeillä. Kun puhuja vaihtuu, aloita uusi rivi.",
    examples: [
      "– Olen valmis, sanoi Aino.",
      "”Olen valmis”, sanoi Aino.",
      "Aino sanoi: ”Olen valmis.”",
    ],
    tip: "Johtolauseen edellä on tavallisesti pilkku ja sen jälkeen piste. Johtolause ennen repliikkiä päättyy kaksoispisteeseen.",
  },
  {
    id: "d2",
    topic: "dialogue",
    title: "Kysymys ja huudahdus",
    rule: "Kysymysmerkki tai huutomerkki jää repliikkiin; niiden perään ei lisätä pilkkua. Johtolause jatkuu pienellä, ellei se ala erisnimellä.",
    examples: ["”Tuletko?” hän kysyi.", "– Varo! huusi Aino.", "”Tuletko?” Aino kysyi."],
    tip: "Älä kirjoita kysymysmerkin jälkeen ylimääräistä pilkkua.",
  },
  {
    id: "d3",
    topic: "dialogue",
    title: "Johtolause keskellä vuorosanaa",
    rule: "Kun yksi virke katkeaa johtolauseeseen, johtolause erotetaan pilkuilla ja loppu jatkuu pienellä. Jos alkaa uusi virke, johtolause päättyy pisteeseen.",
    examples: ["”Tulen”, hän sanoi, ”jos sade loppuu.”", "”Tulen”, hän sanoi. ”Sade loppui.”"],
    tip: "Lue repliikin osat ilman johtolausetta: muodostavatko ne yhden vai kaksi virkettä?",
  },
  {
    id: "d4",
    topic: "dialogue",
    title: "Kerronta vai johtolause?",
    rule: "Toiminnan kuvaus ei yleensä ole johtolause, vaan oma virkkeensä. Epäsuora esitys kertoo puheen sisällön ilman lainausmerkkejä.",
    examples: [
      "”Tule sisään.” Hän avasi oven.",
      "”Tule sisään”, hän sanoi.",
      "Aino kysyi: ”Tuletko?” → Aino kysyi, tulenko.",
    ],
    tip: "Kysy: kertooko seuraava lause puhumisesta vai erillisestä tapahtumasta?",
  },
];
const q = (
  id: string,
  topic: Topic,
  difficulty: Difficulty,
  prompt: string,
  answers: string[],
  explanation: string,
): Question => ({ id, topic, difficulty, prompt, answers, explanation });
export const questions: Question[] = [
  q("c01", "compounds", 1, "koulu + kirja", ["koulukirja"], "Yksi kirjalaji."),
  q("c02", "compounds", 1, "punainen + paita", ["punainen paita"], "Adjektiivi kuvailee paitaa."),
  q("c03", "compounds", 1, "linja + auto", ["linja-auto"], "Samat vokaalit rajalla."),
  q(
    "c04",
    "compounds",
    1,
    "jalka + pallo + kenttä",
    ["jalkapallokenttä"],
    "Kolmiosainen yhdyssana.",
  ),
  q("c05", "compounds", 2, "sade + ennuste", ["sade-ennuste"], "E ja e erotetaan yhdysmerkillä."),
  q(
    "c06",
    "compounds",
    2,
    "ylä + aste",
    ["yläaste"],
    "Eri vokaalit eivät yleensä tarvitse yhdysmerkkiä.",
  ),
  q("c07", "compounds", 2, "12 + vuotias", ["12-vuotias"], "Numero liitetään yhdysmerkillä."),
  q("c08", "compounds", 2, "kissan + häntä", ["kissan häntä"], "Ilmaisee omistamista."),
  q("c09", "compounds", 2, "kissan + pentu (eläin)", ["kissanpentu"], "Vakiintunut käsite."),
  q(
    "c10",
    "compounds",
    3,
    "Tapaamme (ensi viikolla). Kirjoita ilmaus.",
    ["ensi viikolla"],
    "Ajanilmaus erikseen.",
  ),
  q(
    "c11",
    "compounds",
    3,
    "(viime vuotinen) koe",
    ["viimevuotinen"],
    "Viime-alkuinen adjektiivi yhteen.",
  ),
  q(
    "c12",
    "compounds",
    3,
    "(eri kokoinen) laatikko",
    ["erikokoinen"],
    "Eri-alkuinen adjektiivi yhteen.",
  ),
  q(
    "c13",
    "compounds",
    3,
    "(joka päiväinen) harjoitus",
    ["jokapäiväinen"],
    "Vakiintunut adjektiivi.",
  ),
  q(
    "c14",
    "compounds",
    3,
    "(englannin kielinen) kirja",
    ["englanninkielinen"],
    "Kieleen liittyvä adjektiivi yhteen.",
  ),
  q("c15", "compounds", 3, "(lukuunottamatta)", ["lukuun ottamatta"], "Vakiintunut sanaliitto."),
  q("c16", "compounds", 3, "(itseasiassa)", ["itse asiassa"], "Vakiintunut sanaliitto."),
  q(
    "c17",
    "compounds",
    3,
    "(tasa + arvo + keskustelu)",
    ["tasa-arvokeskustelu"],
    "Vain samojen vokaalien rajalla yhdysmerkki.",
  ),
  q(
    "c18",
    "compounds",
    4,
    "Harry Potter + kirja",
    ["Harry Potter -kirja"],
    "Moniosaisen nimen ja yhdysmerkin väliin tulee välilyönti.",
  ),
  q(
    "c19",
    "compounds",
    4,
    "tee se itse + ohje",
    ["tee se itse -ohje"],
    "Monisanaisen alkuosan jälkeen välilyönti.",
  ),
  q(
    "c20",
    "compounds",
    4,
    "Yhdistä: kesäloma ja talviloma (älä toista jälkiosaa).",
    ["kesä- ja talviloma"],
    "Yhdysmerkki merkitsee pois jätettyä osaa.",
  ),
  q(
    "c21",
    "compounds",
    4,
    "Kirjoita (tumman vihreä) oikein.",
    ["tummanvihreä", "tumman vihreä"],
    "Molemmat muodot ovat hyväksyttyjä.",
  ),
  q(
    "c22",
    "compounds",
    4,
    "Kirjoita (tämän tyyppinen) oikein.",
    ["tämäntyyppinen", "tämän tyyppinen"],
    "Molemmat muodot ovat hyväksyttyjä.",
  ),
  q(
    "c23",
    "compounds",
    4,
    "Kirjoita (kauniinsininen) oikein.",
    ["kauniin sininen"],
    "Arvottava adjektiivi erillään.",
  ),
  q(
    "c24",
    "compounds",
    4,
    "Kirjoita (kahdenvuoden ikäinen) oikein.",
    ["kahden vuoden ikäinen"],
    "Moniosainen määrän ilmaus erikseen.",
  ),
  q(
    "c25",
    "compounds",
    4,
    "Kirjoita (ulospäin) oikein.",
    ["ulospäin", "ulos päin"],
    "Molemmat muodot ovat hyväksyttyjä.",
  ),
  q("n01", "names", 1, "helsinki (kaupunki)", ["Helsinki"], "Paikannimi."),
  q("n02", "names", 1, "joulukuu", ["joulukuu"], "Kuukaudet pienellä."),
  q("n03", "names", 1, "musti (koiran nimi)", ["Musti"], "Eläimen nimi."),
  q(
    "n04",
    "names",
    1,
    "suomalainen (keskellä virkettä)",
    ["suomalainen"],
    "Kansallisuus pienellä.",
  ),
  q("n05", "names", 2, "päijänne", ["Päijänne"], "Järven nimi."),
  q(
    "n06",
    "names",
    2,
    "englannin kieli (keskellä virkettä)",
    ["englannin kieli"],
    "Kielen nimi pienellä.",
  ),
  q("n07", "names", 2, "presidentti (keskellä virkettä)", ["presidentti"], "Arvonimi pienellä."),
  q("n08", "names", 2, "ystävänpäivä", ["ystävänpäivä"], "Juhlapäivä pienellä."),
  q("n09", "names", 3, "pohjois-suomi (maantieteellinen alue)", ["Pohjois-Suomi"], "Alueen nimi."),
  q(
    "n10",
    "names",
    3,
    "etelä-eurooppa (maantieteellinen alue)",
    ["Etelä-Eurooppa"],
    "Alueen nimi.",
  ),
  q("n11", "names", 3, "atlantin valtameri", ["Atlantin valtameri"], "Jälkiosa yleisnimi."),
  q(
    "n12",
    "names",
    3,
    "seitsemän veljestä (teos)",
    ["Seitsemän veljestä"],
    "Teoksen ensimmäinen sana isolla.",
  ),
  q("n13", "names", 3, "kalevalan päivä", ["Kalevalan päivä"], "Erisnimi isolla, päivä pienellä."),
  q(
    "n14",
    "names",
    4,
    "Korjaa: Opiskelen Suomen Kieltä.",
    ["Opiskelen suomen kieltä."],
    "Kielen nimi ja kieli pienellä.",
  ),
  q(
    "n15",
    "names",
    4,
    "Korjaa: Maa kiertää aurinkoa. (tähtitiede)",
    ["Maa kiertää Aurinkoa."],
    "Tähtitieteelliset erisnimet.",
  ),
  q(
    "n16",
    "names",
    4,
    "Korjaa: Illalla Kuu valaisi maisemaa.",
    ["Illalla kuu valaisi maisemaa."],
    "Arkikäytössä pieni alkukirjain.",
  ),
  q(
    "n17",
    "names",
    4,
    "Korjaa: Tutkimme Euroopan Unionia.",
    ["Tutkimme Euroopan unionia."],
    "Unionia kirjoitetaan pienellä.",
  ),
  q(
    "n18",
    "names",
    4,
    "Korjaa: Hän kävelee aleksis kiven Kadulla.",
    ["Hän kävelee Aleksis Kiven kadulla."],
    "Nimet isolla, yleissana pienellä.",
  ),
  q(
    "d01",
    "dialogue",
    1,
    "Merkitse lainausmerkein: olen valmis",
    ["”Olen valmis.”"],
    "Repliikki ja lopetusmerkki lainausmerkkien sisään.",
  ),
  q(
    "d02",
    "dialogue",
    1,
    "Merkitse vuorosanaviivalla: hei",
    ["– Hei!", "– Hei."],
    "Uusi repliikki alkaa pitkällä viivalla.",
  ),
  q(
    "d03",
    "dialogue",
    2,
    "Käytä lainausmerkkejä: olen väsynyt sanoi aino",
    ["”Olen väsynyt”, sanoi Aino."],
    "Pilkku lainausmerkkien jälkeen.",
  ),
  q(
    "d04",
    "dialogue",
    2,
    "Käytä vuorosanaviivaa: tuletko kysyi leo",
    ["– Tuletko? kysyi Leo."],
    "Kysymysmerkin jälkeen ei pilkkua.",
  ),
  q(
    "d05",
    "dialogue",
    2,
    "Käytä lainausmerkkejä: äiti huusi varo",
    ["Äiti huusi: ”Varo!”"],
    "Ensin johtolause ja kaksoispiste.",
  ),
  q(
    "d06",
    "dialogue",
    2,
    "Käytä vuorosanaviivaa: odota huusi emma",
    ["– Odota! huusi Emma."],
    "Huutomerkki korvaa pilkun.",
  ),
  q(
    "d07",
    "dialogue",
    3,
    "Korjaa: ”Miksi?”, Hän kysyi.",
    ["”Miksi?” hän kysyi."],
    "Ei pilkkua, johtolause alkaa pienellä.",
  ),
  q(
    "d08",
    "dialogue",
    3,
    "Korjaa: ”Tule sisään”, hän avasi oven.",
    ["”Tule sisään.” Hän avasi oven."],
    "Toiminta on erillinen virke.",
  ),
  q(
    "d09",
    "dialogue",
    3,
    "Korjaa: ”Olen valmis.” hän sanoi.",
    ["”Olen valmis”, hän sanoi."],
    "Johtolause yhdistetään pilkulla.",
  ),
  q(
    "d10",
    "dialogue",
    3,
    "Korjaa: ”Se riittää”, Äiti sanoi.",
    ["”Se riittää”, äiti sanoi."],
    "Äiti on yleisnimi tässä.",
  ),
  q(
    "d11",
    "dialogue",
    4,
    "Yksi virke: ”Minä tulen”, hän sanoi. ”jos ehdit odottaa.”",
    ["”Minä tulen”, hän sanoi, ”jos ehdit odottaa.”"],
    "Johtolause erotetaan kahdella pilkulla.",
  ),
  q(
    "d12",
    "dialogue",
    4,
    "Kaksi virkettä: ”Olen väsynyt”, hän sanoi, ”Haluan levätä.”",
    ["”Olen väsynyt”, hän sanoi. ”Haluan levätä.”"],
    "Uusi virke alkaa isolla.",
  ),
  q(
    "d13",
    "dialogue",
    4,
    "Korjaa: ”Oletko kunnossa?” Hän kysyi.",
    ["”Oletko kunnossa?” hän kysyi."],
    "Johtolause alkaa pienellä.",
  ),
  q(
    "d14",
    "dialogue",
    4,
    "Korjaa: ”Oletko kunnossa?”, hän vilkaisi kelloaan.",
    ["”Oletko kunnossa?” Hän vilkaisi kelloaan."],
    "Toiminnan kuvaus on uusi virke.",
  ),
  q(
    "d15",
    "dialogue",
    4,
    "Muuta epäsuoraksi: Aino sanoi: ”Olen valmis.”",
    ["Aino sanoi, että hän on valmis.", "Aino sanoi, että hän oli valmis."],
    "Persoona muuttuu; ei lainausmerkkejä.",
  ),
];
const auto = (
  id: string,
  topic: Topic,
  prompt: string,
  answers: string[],
  points = 1,
): ExamItem => ({ id, topic, prompt, answers, points });
const manual = (id: string, topic: Topic, prompt: string, rubric: string[]): ExamItem => ({
  id,
  topic,
  prompt,
  points: rubric.length,
  rubric,
});
const compoundsA: [string, string][] = [
  ["koulu kirja", "koulukirja"],
  ["pitkä matka", "pitkä matka"],
  ["syntymä päivä", "syntymäpäivä"],
  ["linja auto", "linja-auto"],
  ["punainen paita", "punainen paita"],
  ["jalka pallo kenttä", "jalkapallokenttä"],
  ["äidin kieli (oppiaine)", "äidinkieli"],
  ["sade ennuste", "sade-ennuste"],
  ["kissan häntä", "kissan häntä"],
  ["ala aste", "ala-aste"],
];
const namesA: [string, string][] = [
  ["helsinki", "Helsinki"],
  ["maanantai", "maanantai"],
  ["päijänne", "Päijänne"],
  ["englannin kieli", "englannin kieli"],
  ["suomalainen", "suomalainen"],
  ["musti (koiran nimi)", "Musti"],
  ["joulukuu", "joulukuu"],
  ["eurooppa", "Eurooppa"],
  ["ystävänpäivä", "ystävänpäivä"],
  ["matti virtanen", "Matti Virtanen"],
];
const hyphens: [string, string][] = [
  ["maanantai + ilta", "maanantai-ilta"],
  ["maanantai + aamu", "maanantaiaamu"],
  ["ylä + aste", "yläaste"],
  ["puhe + elin", "puhe-elin"],
  ["12 + vuotias", "12-vuotias"],
  ["USB + kaapeli", "USB-kaapeli"],
  ["Suomi + paita", "Suomi-paita"],
  ["syys + sade", "syyssade"],
  ["tasa + arvo + kysymys", "tasa-arvokysymys"],
  ["Harry Potter + elokuva", "Harry Potter -elokuva"],
  ["tee se itse + ohje", "tee se itse -ohje"],
  ["kesäloma ja talviloma (jätä yhteinen jälkiosa toistamatta)", "kesä- ja talviloma"],
];
const hard: [string, string][] = [
  ["Olen kanssasi täysin (eri mieltä).", "eri mieltä"],
  ["Tämä on minulle (joka päiväinen) rutiini.", "jokapäiväinen"],
  ["Hän teki tehtävän (eri tavalla).", "eri tavalla"],
  ["Ostimme (viime vuotisen) oppikirjan.", "viimevuotisen"],
  ["Elokuvan (ensi ilta) on huomenna.", "ensi-ilta"],
  ["Hän on (kaksi vuotias).", "kaksivuotias"],
  ["Tapaamme (samaan aikaan).", "samaan aikaan"],
  ["Olen odottanut sinua (koko ajan).", "koko ajan"],
  ["Hän osaa puhua (suomen kieltä).", "suomen kieltä"],
  ["Ostin (suomen kielisen) sanakirjan.", "suomenkielisen"],
  ["Tehtävä oli (itseasiassa) melko helppo.", "itse asiassa"],
  ["Kaikki osallistuivat kilpailuun häntä (lukuunottamatta).", "lukuun ottamatta"],
];
const dialogueExam: [string, string][] = [
  ["olen valmis sanoi aino", "”Olen valmis”, sanoi Aino."],
  ["oletko nähnyt avaimiani kysyi leo", "”Oletko nähnyt avaimiani?” kysyi Leo."],
  ["äiti huusi varokaa autoa", "Äiti huusi: ”Varokaa autoa!”"],
  ["en ole vielä tehnyt läksyjä vastasi emma", "– En ole vielä tehnyt läksyjä, vastasi Emma."],
  ["miksi olet myöhässä opettaja kysyi", "– Miksi olet myöhässä? opettaja kysyi."],
  ["tulkaa nopeasti huusi oliver", "– Tulkaa nopeasti! huusi Oliver."],
];
const oikoluku = `Viimeviikolla Emma matkusti perheensä kanssa Etelä suomeen. He olivat suunnitelleet matkaa kokoajan, vaikka olivat eri mieltä siitä, minne heidän kannattaisi mennä.

”Oletko ottanut mukaasi englannin kielisen matkaoppaan?”, kysyi isä.

”En”, Emma vastasi, ”Mutta minulla on suomenkielinen kirja.”

”Se riittää”, Isä avasi auton oven.

Matkalla Emma katseli tumman vihreitä metsiä ja luki Harry Potter-kirjaa.`;
export const exam = {
  id: "ai6-oikeinkirjoitus-1-v1",
  title: "Oikeinkirjoitus – harjoituskoe 1",
  minutes: 90,
  sections: [
    {
      title: "1. Yhteen vai erikseen?",
      instruction: "Kirjoita sanat oikein. Lisää tarvittaessa yhdysmerkki.",
      items: compoundsA.map(([p, a], i) => auto("e1-" + i, "compounds", p, [a])),
    },
    {
      title: "2. Isot ja pienet alkukirjaimet",
      instruction: "Korjaa alkukirjaimet keskellä virkettä.",
      items: namesA.map(([p, a], i) => auto("e2-" + i, "names", p, [a])),
    },
    {
      title: "3. Yhdysmerkin käyttö",
      instruction: "Muodosta yhdyssana.",
      items: hyphens.map(([p, a], i) => auto("e3-" + i, "compounds", p, [a])),
    },
    {
      title: "4. Hankalat yhdyssanat ja sanaliitot",
      instruction: "Kirjoita sulkeissa oleva ilmaus oikein.",
      items: hard.map(([p, a], i) => auto("e4-" + i, "compounds", p, [a])),
    },
    {
      title: "5. Vuorosanat ja johtolauseet",
      instruction: "Kirjoita koko virke oikein. Kohdat a–c lainausmerkein ja d–f vuorosanaviivoin.",
      items: dialogueExam.map(([p, a], i) =>
        manual("e5-" + i, "dialogue", p, [
          a,
          "Isot alkukirjaimet, vuorosanojen merkitseminen ja välimerkit oikein (anna toinen piste, jos nämä ovat oikein; ensimmäinen piste oikein tunnistetusta rakenteesta).",
        ]),
      ),
    },
    {
      title: "6. Merkitys ratkaisee",
      instruction:
        "A: Selitä merkityserot. B: Kerro, mitkä kirjoitusasut hyväksytään ja perustele.",
      items: [
        manual("e6-0", "compounds", "isoäiti – iso äiti", [
          "Isoäiti: vanhemman äiti.",
          "Iso äiti: suurikokoinen äiti.",
        ]),
        manual("e6-1", "compounds", "märkäpuku – märkä puku", [
          "Märkäpuku: vesiurheiluasu.",
          "Märkä puku: kastunut puku.",
        ]),
        manual("e6-2", "compounds", "mustarastas – musta rastas", [
          "Mustarastas: lintulaji.",
          "Musta rastas: väriltään musta rastas.",
        ]),
        manual("e6-3", "compounds", "talonmies – talon mies", [
          "Talonmies: kiinteistön hoitaja.",
          "Talon mies: taloon liittyvä mies.",
        ]),
        manual("e6-4", "compounds", "tummanvihreä / tumman vihreä", [
          "Molemmat käyvät: värisävyn adjektiivin genetiivi voidaan kirjoittaa yhteen tai erikseen.",
        ]),
        manual("e6-5", "compounds", "erikokoinen / eri kokoinen", [
          "Erikokoinen: eri-alkuinen adjektiivi yhteen.",
        ]),
        manual("e6-6", "compounds", "tämäntyyppinen / tämän tyyppinen", [
          "Molemmat ovat hyväksyttyjä.",
        ]),
        manual("e6-7", "compounds", "sitruunankeltainen / sitruunan keltainen (värin nimitys)", [
          "Sitruunankeltainen on tavallinen värin nimitys.",
        ]),
        manual("e6-8", "compounds", "kauniinsininen / kauniin sininen", [
          "Kauniin sininen: arvottava adjektiivi kirjoitetaan erikseen.",
        ]),
        manual("e6-9", "compounds", "ulospäin / ulos päin", ["Molemmat ovat hyväksyttyjä."]),
      ],
    },
    {
      title: "7. Vaativat oikeinkirjoitustapaukset",
      instruction: "Korjaa koko virke tarvittaessa ja perustele.",
      items: [
        manual("e7-0", "names", "Hän asuu pohjois-Euroopassa.", [
          "Hän asuu Pohjois-Euroopassa.",
          "Maantieteellinen alue on erisnimi.",
        ]),
        manual("e7-1", "names", "Luimme Aleksis Kiven kirjan Seitsemän Veljestä.", [
          "Luimme Aleksis Kiven kirjan Seitsemän veljestä.",
          "Teoksen yleisniminen jälkiosa pienellä.",
        ]),
        manual("e7-2", "names", "Suomen kieli kuuluu uralilaisiin kieliin.", [
          "Virke on oikein.",
          "Suomen on isolla virkkeen alussa.",
        ]),
        manual("e7-3", "names", "Mars ja Maa kiertävät Aurinkoa.", [
          "Virke on oikein.",
          "Tähtitieteelliset erisnimet isolla.",
        ]),
        manual("e7-4", "names", "Illalla Kuu valaisi maisemaa.", [
          "Illalla kuu valaisi maisemaa.",
          "Arkikäytössä pieni alkukirjain.",
        ]),
        manual("e7-5", "names", "Juhlimme Kalevalan Päivää.", [
          "Juhlimme Kalevalan päivää.",
          "Erisnimi isolla, yleissana pienellä.",
        ]),
        manual("e7-6", "dialogue", "”Haluaisin tulla”, hän sanoi. ”mutta minulla ei ole aikaa.”", [
          "”Haluaisin tulla”, hän sanoi, ”mutta minulla ei ole aikaa.”",
          "Sama virke jatkuu: pilkut.",
        ]),
        manual("e7-7", "dialogue", "”Olen väsynyt”, hän sanoi, ”Haluan mennä nukkumaan.”", [
          "”Olen väsynyt”, hän sanoi. ”Haluan mennä nukkumaan.”",
          "Kaksi eri virkettä: piste.",
        ]),
        manual("e7-8", "dialogue", "”Tule sisään”, hän avasi oven.", [
          "”Tule sisään.” Hän avasi oven.",
          "Toiminta on erillinen virke.",
        ]),
        manual("e7-9", "dialogue", "”Oletko kunnossa?”, hän kysyi.", [
          "”Oletko kunnossa?” hän kysyi.",
          "Kysymysmerkin jälkeen ei pilkkua.",
        ]),
      ],
    },
    {
      title: "8. Kokonaisen tekstin oikoluku",
      instruction:
        "Kirjoita koko teksti korjattuna. Älä muuta oikeita vaihtoehtoisia kirjoitusasuja virheiksi.",
      items: [
        manual("e8-0", "compounds", oikoluku, [
          "Viime viikolla",
          "Etelä-Suomeen: yhteen yhdysmerkillä",
          "Etelä-Suomeen: molemmat erisnimen osat isolla",
          "koko ajan",
          "englanninkielisen",
          "Kysymysmerkin jälkeen ei pilkkua: matkaoppaan?” kysyi isä.",
          "”mutta minulla on suomenkielinen kirja.”",
          "”Se riittää.” Isä avasi auton oven.",
          "Harry Potter -kirjaa",
          "Säilytä oikeat eri mieltä, suomenkielinen ja hyväksyttävä tumman vihreitä / tummanvihreitä.",
        ]),
      ],
    },
  ] satisfies ExamSection[],
};
export const examItems = exam.sections.flatMap((section) => section.items);
export const examTotal = examItems.reduce((sum, item) => sum + item.points, 0);
