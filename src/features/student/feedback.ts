import { correctAnswer, normalizeAnswer } from "./state.ts";

export type Explanation = { why: string; remember: string };
const f = (why: string, remember: string): Explanation => ({ why, remember });

/** Explanations use concrete examples and contrasts rather than merely naming a rule. */
export const practiceFeedback: Record<string, Explanation> = {
  c01: f(
    "Koulukirja tarkoittaa tietynlaista kirjaa: koulussa käytettävää kirjaa. Koulu ja kirja muodostavat uuden, yhteisen käsitteen, joten ne kirjoitetaan yhteen.",
    "Vertaa koulukirja ja uusi kirja. Sana uusi kertoo, millainen kirja on, mutta koulu kertoo kirjan käyttötarkoituksen.",
  ),
  c02: f(
    "Punainen kertoo, minkä värinen paita on. Se kuvailee paitaa eikä muodosta sen kanssa uudenlaisen paidan nimeä. Siksi sanat kirjoitetaan erilleen.",
    "Voit vaihtaa kuvailusanan: sininen paita, punainen paita, likainen paita.",
  ),
  c03: f(
    "Linja-auto on yhdyssana. Linja päättyy a-kirjaimeen ja auto alkaa a:lla. Saman vokaalin kohdalle tarvitaan yhdysmerkki, jotta sanan osat erottuvat.",
    "Vertaa linja-auto ja kuorma-auto. Kummassakin a ja a kohtaavat.",
  ),
  c04: f(
    "Jalkapallo ja kenttä muodostavat yhden käsitteen, jalkapallolle tarkoitetun kentän. Myös jalka ja pallo ovat jo yhdyssana.",
    "Yhdyssanassa voi olla enemmän kuin kaksi osaa: jääkiekkokenttä, kouluruokala.",
  ),
  c05: f(
    "Sade-ennuste on ennuste sateesta. Sade päättyy e:hen ja ennuste alkaa e:llä, joten kaksois-e:n kohdalle asetetaan yhdysmerkki.",
    "Katso aina sanojen rajaa: e + e → yhdysmerkki; sää + ennuste → sääennuste.",
  ),
  c06: f(
    "Yläasteessa kohtaavat ä ja a. Ne ovat kaksi eri vokaalia, joten tämän säännön perusteella yhdysmerkkiä ei tarvita.",
    "Vertaa yläaste (ä + a) ja ala-aste (a + a).",
  ),
  c07: f(
    "Kun ikä ilmaistaan numerolla, numero 12 liitetään vuotias-sanaan yhdysmerkillä. Ilmaus on yksi adjektiivi, joka kertoo iän.",
    "Kirjaimin kirjoitettuna kaksitoistavuotias on yhdyssana; numeroin 12-vuotias.",
  ),
  c08: f(
    "Kissan häntä tarkoittaa tietyn kissan häntää. Kissan kertoo, kenelle häntä kuuluu, eikä tässä nimetä uutta käsitettä.",
    "Vertaa kissan häntä ja kissanpentu. Ensimmäinen ilmaisee omistajaa, jälkimmäinen eläimen ikäryhmää.",
  ),
  c09: f(
    "Kissanpentu on nimitys nuorelle kissalle. Sanojen yhdistelmä on vakiintunut eläimen nimitys, ei vain tieto siitä, kenelle pentu kuuluu.",
    "N-loppuinen alkuosa voi kuulua yhdyssanaan: koiranpentu, vedenkeitin. N ei yksin ratkaise kirjoitusasua.",
  ),
  c10: f(
    "Ensi viikolla kertoo, milloin tapaaminen tapahtuu. Ilmaus on kahden sanan muodostama ajanilmaus, ei uusi nimitys.",
    "Kirjoita ensi viikolla, ensi vuonna ja ensi kesänä erikseen. Ensi-ilta taas on tietyn tapahtuman nimi.",
  ),
  c11: f(
    "Viimevuotinen on yksi -inen-loppuinen adjektiivi. Se kuvaa koetta, joka pidettiin viime vuonna. Kun ajanilmauksesta muodostetaan tällainen adjektiivi, se kirjoitetaan yhteen.",
    "Vertaa viime vuonna pidetty koe ja viimevuotinen koe.",
  ),
  c12: f(
    "Erikokoinen muodostuu perusmuotoisesta eri-sanasta ja kokoa kuvaavasta adjektiivista. Nämä kirjoitetaan yhteen.",
    "Erikokoinen ja erinäköinen kirjoitetaan yhteen, mutta eri tavalla ja eri mieltä erilleen.",
  ),
  c13: f(
    "Jokapäiväinen tarkoittaa päivittäin tapahtuvaa tai tavallista. Se on vakiintunut adjektiivi ja kirjoitetaan yhteen.",
    "Harjoittelen joka päivä, mutta teen jokapäiväistä harjoitusta.",
  ),
  c14: f(
    "Englanninkielinen on yksi adjektiivi: se kertoo, millä kielellä kirja on kirjoitettu. Kielen nimitys englannin kieli on sen sijaan kaksi sanaa.",
    "Vertaa puhun englannin kieltä ja luen englanninkielistä kirjaa.",
  ),
  c15: f(
    "Lukuun ottamatta on vakiintunut kaksisanainen ilmaus, joka tarkoittaa samaa kuin paitsi. Tiivis merkitys ei tee kaikista sanapareista yhdyssanoja.",
    "Muista myös erikseen kirjoitettavat mukaan lukien ja alun perin.",
  ),
  c16: f(
    "Itse asiassa on vakiintunut kahden sanan ilmaus. Vaikka se ääntyy puheessa nopeasti yhtenä kokonaisuutena, kirjoitettuna sanat erotetaan.",
    "Voit käyttää samaa merkitystä: oikeastaan. Itse asiassa kirjoitetaan kuitenkin erilleen.",
  ),
  c17: f(
    "Tasa-arvo tarvitsee yhdysmerkin, koska tasa päättyy a:han ja arvo alkaa a:lla. Arvo ja keskustelu yhdistyvät ilman uutta yhdysmerkkiä, koska o ja k ovat eri kirjaimia.",
    "Tarkista jokainen sananraja erikseen: tasa-arvokeskustelu, tasa-arvokysymys.",
  ),
  c18: f(
    "Harry Potter on monisanainen erisnimi. Kun koko nimi liitetään kirja-sanaan, ennen yhdysmerkkiä jätetään välilyönti. Näin merkki liittyy koko nimeen.",
    "Vertaa Harry Potter -kirja ja Suomi-paita: monisanainen nimi tarvitsee välilyönnin, yksisanainen ei.",
  ),
  c19: f(
    "Tee se itse on kolmen sanan ilmaus, joka toimii yhdyssanan alkuosana. Yhdysmerkin edellä on välilyönti ja jäljessä ohje heti kiinni merkissä.",
    "Vertaa tee se itse -ohje ja avaimet käteen -ratkaisu.",
  ),
  c20: f(
    "Kesälomassa ja talvilomassa on yhteinen jälkiosa loma. Kun ensimmäisestä sanasta jätetään loma pois, yhdysmerkki näyttää, että sanasta puuttuu yhteinen osa.",
    "Avaa ilmaus mielessäsi: kesä- ja talviloma = kesäloma ja talviloma. Samoin aamu- ja iltavuoro.",
  ),
  c21: f(
    "Tumman kuvaa vihreän sävyä. Kun sävyä kuvaava adjektiivi on genetiivissä eli n-loppuinen, yhteen ja erilleen kirjoittaminen ovat tässä molemmat sallittuja.",
    "Vertaa tummanvihreä / tumman vihreä ja kauniin sininen. Kauniin arvottaa väriä eikä kuvaa sen sävyä.",
  ),
  c22: f(
    "Tämän on pronominin tämä genetiivimuoto. Kun tällainen pronomini määrittää -inen-loppuista adjektiivia, molemmat kirjoitusasut voivat olla oikeita.",
    "Tämäntyyppinen ja tämän tyyppinen käyvät; myös tuonnäköinen ja tuon näköinen. Erikokoinen kirjoitetaan sen sijaan yhteen.",
  ),
  c23: f(
    "Kauniin ilmaisee mielipiteen väristä, ei sen tarkkaa sävyä. Arvottava adjektiivi ja väri kirjoitetaan erilleen.",
    "Kauniin sininen, ihanan punainen. Vertaa sävyä kuvaavaan tummanvihreä / tumman vihreä.",
  ),
  c24: f(
    "Kahden vuoden ikäinen ilmaisee iän kolmen erillisen sanan avulla. Kahden määrittää vuotta, ja vuoden ilmaisee määrän yhdessä kahden kanssa.",
    "Vertaa kaksivuotias, 2-vuotias ja kahden vuoden ikäinen.",
  ),
  c25: f(
    "Ulospäin ilmaisee suuntaa. Ulos ja päin voidaan tässä kirjoittaa joko yhteen tai erilleen; kumpikaan asu ei muuta merkitystä.",
    "Myös tännepäin ja tänne päin ovat hyväksyttyjä. Älä oleta, että kaikki pikkusanojen yhdistelmät toimivat samalla tavalla.",
  ),
  n01: f(
    "Helsinki on yhden tietyn kaupungin nimi, siis erisnimi. Se alkaa isolla myös virkkeen keskellä.",
    "Vertaa Helsinki ja kaupunki. Kaupunki on yleisnimi, joka voi tarkoittaa mitä tahansa kaupunkia.",
  ),
  n02: f(
    "Joulukuu on kuukauden yleinen nimitys, ei yksilöllinen erisnimi. Virkkeen keskellä se alkaa pienellä.",
    "Myös tammikuu, maanantai ja syksy kirjoitetaan normaalisti pienellä.",
  ),
  n03: f(
    "Musti on tietylle koiralle annettu nimi. Eläinten yksilölliset nimet kirjoitetaan isolla aivan kuten ihmisten nimet.",
    "Vertaa Musti ja koira. Myös koirarodun nimi, esimerkiksi labradorinnoutaja, alkaa pienellä.",
  ),
  n04: f(
    "Suomalainen kertoo kansallisuudesta, ei nimeä tiettyä maata. Siksi sana alkaa virkkeen keskellä pienellä.",
    "Suomi on maa, suomalainen on kansallisuus ja suomi on kieli.",
  ),
  n05: f(
    "Päijänne on tietyn järven erisnimi. Nimi kirjoitetaan isolla, vaikka järviä on monia.",
    "Päijänne ja Saimaa ovat erisnimiä; järvi ja lampi yleisnimiä.",
  ),
  n06: f(
    "Englannin kieli on kielen nimitys, joten molemmat sanat alkavat keskellä virkettä pienellä. Kielen nimi ei saa isoa kirjainta maan nimestä.",
    "Englantiin matkustetaan, mutta englannin kieltä opiskellaan.",
  ),
  n07: f(
    "Presidentti on tehtävänimike. Se ei ole yksittäisen ihmisen erisnimi, vaikka tarkoitettaisiin tiettyä presidenttiä.",
    "Professorin, opettajan ja presidentin titteli pienellä; henkilön nimi isolla.",
  ),
  n08: f(
    "Ystävänpäivä on juhlapäivän nimitys. Suomessa useimmat juhlapäivien nimet kirjoitetaan pienellä.",
    "Myös joulu, vappu ja itsenäisyyspäivä pienellä, ellei sana aloita virkettä.",
  ),
  n09: f(
    "Pohjois-Suomi on maantieteellisen alueen vakiintunut nimi. Pohjois ja Suomi kuuluvat samaan erisnimeen, joten molemmat alkavat isolla.",
    "Vertaa Pohjois-Suomi ja Suomen pohjoisosa. Jälkimmäisen pohjoisosa ei ole erisnimi.",
  ),
  n10: f(
    "Etelä-Eurooppa tarkoittaa vakiintunutta maantieteellistä aluetta. Nimen osat kirjoitetaan isolla ja liitetään yhdysmerkillä.",
    "Vertaa Etelä-Eurooppa ja Euroopan eteläosa.",
  ),
  n11: f(
    "Atlantin on erisnimi taivutettuna. Valtameri on tässä yleinen lajisana, joten se alkaa pienellä.",
    "Samoin Intian valtameri. Valtameri kertoo, millaisesta maantieteellisestä kohteesta on kyse.",
  ),
  n12: f(
    "Suomenkielisen teoksen nimen ensimmäinen sana saa ison alkukirjaimen. Seuraavat tavalliset sanat kirjoitetaan pienellä, elleivät ne itsessään ole erisnimiä.",
    "Seitsemän veljestä, Tuntematon sotilas. Englannin otsikoiden alkukirjainsääntöjä ei siirretä suomeen.",
  ),
  n13: f(
    "Kalevalan viittaa nimettyyn teokseen Kalevala. Päivä on yleissana, eikä sitä kirjoiteta isolla vain siksi, että koko ilmaus tarkoittaa juhlapäivää.",
    "Vertaa Kalevalan päivä ja Runebergin päivä.",
  ),
  n14: f(
    "Suomen kieltä tarkoittaa tässä kieltä, ei valtiota. Molemmat sanat alkavat pienellä virkkeen keskellä, kun taas ensimmäinen sana Opiskelen alkaa isolla.",
    "Asun Suomessa, mutta opiskelen suomea ja suomen kieltä.",
  ),
  n15: f(
    "Tähtitieteen yhteydessä Maa ja Aurinko ovat kahden tietyn taivaankappaleen nimiä. Ne kirjoitetaan silloin isolla kuten Mars ja Venus.",
    "Arkikielessä esimerkiksi tänään paistaa aurinko kirjoitetaan pienellä. Asiayhteys ratkaisee.",
  ),
  n16: f(
    "Maisemaa valaisevasta kuusta puhutaan tässä tavallisessa arkikielen merkityksessä. Sana kuu alkaa silloin pienellä.",
    "Tähtitieteessä Kuu on erisnimi. Vertaa Kuu kiertää Maata ja kuu näkyy ikkunasta.",
  ),
  n17: f(
    "Euroopan unionin suomenkielisessä nimessä Eurooppa on erisnimi, mutta unioni on yleissana ja alkaa pienellä. Taivutus ei muuta alkukirjaimen kokoa.",
    "Kirjoita Euroopan unioni myös taivutettuna: Euroopan unionissa.",
  ),
  n18: f(
    "Aleksis Kivi on henkilön nimi, joten molemmat osat alkavat isolla myös taivutettuina. Katu on yleissana ja alkaa pienellä.",
    "Vertaa Aleksis Kiven katu ja Mannerheimintie: monisanaiset nimenosat ja yhdyssanainen nimi voivat noudattaa eri rakennetta.",
  ),
  d01: f(
    "Kun kirjoitat suoran vuorosanan ilman johtolausetta, koko repliikki kuuluu lainausmerkkeihin. Aloita Olen isolla ja aseta virkkeen piste ennen viimeistä lainausmerkkiä.",
    "Piste kuuluu repliikin sisään: ”Olen valmis.”",
  ),
  d02: f(
    "Vuorosanaviiva ilmoittaa, että puhuja aloittaa repliikkinsä. Käytä pitkää ajatusviivaa ja välilyöntiä, aloita Hei isolla ja lisää sopiva lopetusmerkki.",
    "Lyhyt yhdysmerkki (-) yhdistää sanoja. Pitkä vuorosanaviiva (–) aloittaa vuorosanan.",
  ),
  d03: f(
    "Kun väitelauseen jälkeen tulee puhumisesta kertova johtolause, repliikin perään tulee pilkku vasta sulkevan lainausmerkin jälkeen. Sanoi alkaa pienellä, Aino isolla ja piste lopettaa kokonaisuuden.",
    "”Olen väsynyt”, sanoi Aino. Jos repliikki on kysymys tai huudahdus, erillistä pilkkua ei tarvita.",
  ),
  d04: f(
    "Tuletko on kysymys, joten repliikki päättyy kysymysmerkkiin. Johtolause kysyi Leo jatkaa samaa kokonaisuutta ja alkaa pienellä. Kysymysmerkin jälkeen ei lisätä pilkkua.",
    "– Tuletko? kysyi Leo. Sana Leo alkaa isolla, koska se on nimi.",
  ),
  d05: f(
    "Äiti huusi kertoo ensin, kuka puhui. Sen jälkeen kaksoispiste johdattaa suoran repliikin. Varo on huudahdus, jonka huutomerkki jää lainausmerkkien sisään.",
    "Puhuja ensin: Äiti sanoi: ”Tule tänne.” Repliikki ensin: ”Tule tänne”, äiti sanoi.",
  ),
  d06: f(
    "Odota on huudahdus. Huutomerkki päättää repliikin, minkä jälkeen huusi Emma jatkaa johtolauseena pienellä alkukirjaimella. Pilkkua ei lisätä huutomerkin jälkeen.",
    "– Odota! huusi Emma. Vertaa väitettä: – Minä odotan, sanoi Emma.",
  ),
  d07: f(
    "Kysymysmerkki kuuluu lainausmerkkien sisään ja korvaa pilkun. Hän kysyi on johtolause, ei uusi itsenäinen virke, joten hän alkaa pienellä.",
    "Poista muodosta ”Miksi?”, ylimääräinen pilkku ja muuta Hän pienelle.",
  ),
  d08: f(
    "Hän avasi oven kuvaa tekemistä eikä sitä, kuka sanoi sanat. Siksi se on uusi virke. Edeltävä repliikki päätetään pisteeseen lainausmerkkien sisällä, ja Hän alkaa isolla.",
    "Vertaa ”Tule sisään”, hän sanoi ja ”Tule sisään.” Hän avasi oven.",
  ),
  d09: f(
    "Hän sanoi kertoo, kuka lausui vuorosanan. Kun väitelause jatkuu johtolauseeseen, repliikin sisäistä pistettä ei kirjoiteta. Pilkku tulee sulkevan lainausmerkin jälkeen.",
    "Piste vasta johtolauseen loppuun: ”Olen valmis”, hän sanoi.",
  ),
  d10: f(
    "Äiti on tässä puhujaa kuvaava yleissana, ei henkilön erisnimi. Koska johtolause jatkaa virkettä, se alkaa pienellä; lopun piste päättää virkkeen.",
    "”Se riittää”, äiti sanoi. Mutta ”Se riittää”, Aino sanoi: Aino on erisnimi.",
  ),
  d11: f(
    "Repliikin osat muodostavat yhden virkkeen: Minä tulen, jos ehdit odottaa. Keskelle sijoitettu hän sanoi erotetaan pilkuilla molemmilta puolilta, ja jatko alkaa pienellä.",
    "Poista johtolause mielessäsi ja tarkista, syntyykö yksi virke vai kaksi.",
  ),
  d12: f(
    "Olen väsynyt ja Haluan levätä ovat kaksi eri virkettä. Johtolause päättyy pisteeseen, ja seuraavan repliikin ensimmäinen sana alkaa isolla.",
    "Jos sama virke jatkuisi, käyttäisit johtolauseen jälkeen pilkkua ja pientä kirjainta.",
  ),
  d13: f(
    "Hän kysyi on edellisen kysymyksen johtolause. Kysymysmerkki jää lainausmerkkien sisään, eikä sen jälkeen tarvita pilkkua. Hän ei aloita uutta virkettä, joten käytä pientä kirjainta.",
    "”Oletko kunnossa?” hän kysyi. Jos seuraava lause kuvaisi toimintaa, se alkaisi isolla.",
  ),
  d14: f(
    "Hän vilkaisi kelloaan ei ilmaise puhumista vaan erillistä toimintaa. Kysymysmerkki päättää repliikin, eikä sen jälkeen tule pilkkua. Uusi virke alkaa isolla Hän-sanalla.",
    "Vertaa ”Oletko kunnossa?” hän kysyi ja ”Oletko kunnossa?” Hän vilkaisi kelloaan.",
  ),
  d15: f(
    "Epäsuora esitys kertoo puheen sisällöstä omin sanoin. Lainausmerkit ja kaksoispiste poistuvat. Pilkku erottaa että-lauseen, ja minä muuttuu hän-muotoon, koska puheesta kerrotaan ulkopuolelta.",
    "Aino sanoi, että hän on valmis tai että hän oli valmis. Molemmat aikamuodot voivat sopia tilanteeseen.",
  ),
};

const from = (id: string) => practiceFeedback[id]!;
const groups: Record<string, Explanation[]> = {
  e1: [
    from("c01"),
    f(
      "Pitkä kertoo matkan pituudesta eikä nimeä tiettyä matkalajia. Adjektiivi ja pääsana kirjoitetaan tässä erilleen.",
      "Vertaa pitkä matka ja lentomatka.",
    ),
    f(
      "Syntymäpäivä on nimitys syntymisen vuosipäivälle. Sanat muodostavat yhden vakiintuneen käsitteen.",
      "Vertaa syntymäpäivä ja iloinen päivä.",
    ),
    from("c03"),
    from("c02"),
    from("c04"),
    f(
      "Äidinkieli on oppiaineen ja ensikielen vakiintunut nimitys. Se ei tarkoita tässä vain tietyn äidin käyttämää kieltä.",
      "Vertaa äidinkieli oppiaineena ja äidin kieli omistusta tai suhdetta ilmaisevana sanaliittona.",
    ),
    from("c05"),
    from("c08"),
    f(
      "Ala-aste on yhdyssana, jossa ala päättyy a:han ja aste alkaa a:lla. Yhdysmerkki tarvitaan samojen vokaalien rajalle.",
      "Vertaa ala-aste ja yläaste.",
    ),
  ],
  e2: [
    from("n01"),
    f(
      "Maanantai on viikonpäivän yleinen nimitys. Se kirjoitetaan virkkeen keskellä pienellä.",
      "Maanantai, tiistai ja sunnuntai alkavat isolla vain virkkeen alussa.",
    ),
    from("n05"),
    from("n06"),
    from("n04"),
    from("n03"),
    from("n02"),
    f(
      "Eurooppa on tietyn maanosan erisnimi, joten se alkaa isolla.",
      "Eurooppa ja Aasia isolla; eurooppalainen ja aasialainen pienellä.",
    ),
    from("n08"),
    f(
      "Matti on etunimi ja Virtanen sukunimi. Molemmat ovat henkilön erisnimiä, joten kummankin alkukirjain on iso.",
      "Taivutettunakin nimi pysyy isolla: Matti Virtaselle.",
    ),
  ],
  e3: [
    f(
      "Maanantai päättyy i:hin ja ilta alkaa i:llä, joten yhdyssanan rajalla tarvitaan yhdysmerkki.",
      "Vertaa maanantai-ilta ja maanantaiaamu.",
    ),
    f(
      "Maanantai ja aamu muodostavat yhdyssanan. I ja a ovat eri vokaaleja, joten samojen vokaalien sääntö ei vaadi yhdysmerkkiä.",
      "Maanantaiaamu mutta maanantai-ilta.",
    ),
    from("c06"),
    f(
      "Puhe päättyy e:hen ja elin alkaa e:llä. Sama vokaali sananrajalla erotetaan yhdysmerkillä.",
      "Puhe-elin kuten sade-ennuste.",
    ),
    from("c07"),
    f(
      "USB on kirjainlyhenne. Yhdyssanan osana oleva lyhenne liitetään tavallisesti jälkiosaan yhdysmerkillä.",
      "USB-kaapeli ja EU-maa. Ei välilyöntiä yksisanaisen lyhenteen jälkeen.",
    ),
    f(
      "Suomi on yksisanainen erisnimi. Kun nimi liittyy paita-sanaan yhdyssanan alkuosaksi, osat yhdistetään yhdysmerkillä.",
      "Suomi-paita mutta monisanaisen nimen jälkeen välilyönti: Harry Potter -kirja.",
    ),
    f(
      "Syys ja sade muodostavat tavallisen yhdyssanan. S:n ja s:n kohtaaminen ei vaadi samaa yhdysmerkkiä kuin kahden saman vokaalin kohtaaminen.",
      "Syyssade, kevättalvi. Vertaa sade-ennuste.",
    ),
    f(
      "Tasa-arvo tarvitsee yhdysmerkin, koska a ja a kohtaavat. Jälkiosa kysymys liitetään suoraan sanaan tasa-arvo: o ja k eivät tarvitse yhdysmerkkiä.",
      "Tasa-arvokysymys, tasa-arvokeskustelu.",
    ),
    f(
      "Harry Potter on monisanainen nimi. Kun koko nimi liitetään elokuva-sanaan, ennen yhdysmerkkiä tulee välilyönti ja elokuva heti merkin jälkeen.",
      "Harry Potter -elokuva, Harry Potter -kirja; mutta Suomi-paita.",
    ),
    from("c19"),
    from("c20"),
  ],
  e4: [
    f(
      "Eri mieltä on vakiintunut sanaliitto. Eri määrittää tässä mieltä-sanaa, joka ei ole adjektiivi.",
      "Eri mieltä mutta erimielinen ja erikokoinen.",
    ),
    from("c13"),
    f(
      "Eri tavalla on sanaliitto, jossa eri kuvaa tapaa. Sanoista muodostettava adjektiivi kirjoitettaisiin sen sijaan yhteen.",
      "Eri tavalla mutta erikokoinen.",
    ),
    f(
      "Viimevuotisen on adjektiivin viimevuotinen taivutusmuoto. Sanat säilyvät yhdessä myös taivutuksessa.",
      "Viime vuonna, mutta viimevuotinen / viimevuotisen.",
    ),
    f(
      "Ensi-ilta tarkoittaa teoksen ensimmäistä julkista esitystä. Se on yhdyssana, jonka i ja i kohtaavat, joten tarvitaan yhdysmerkki.",
      "Ensi iltana ajankohtana erilleen, ensi-ilta tapahtumana yhdysmerkillä.",
    ),
    f(
      "Kaksi ja vuotias muodostavat yhden ikää kuvaavan adjektiivin. Kirjaimin kirjoitettuna kaksivuotias ei tarvitse yhdysmerkkiä.",
      "Kaksivuotias, 2-vuotias, kahden vuoden ikäinen.",
    ),
    f(
      "Samaan aikaan on vakiintunut sanaliitto. Samaan määrittää aikaan-sanaa, ja molemmat ovat taivutettuja.",
      "Samaan aikaan, samaan paikkaan.",
    ),
    f(
      "Koko ajan on kahden sanan ilmaus, jossa koko määrittää aikaa. Tiivis ääntämys ei muuta kirjoitusasua.",
      "Koko ajan, koko päivän, koko viikon.",
    ),
    f(
      "Suomen kieltä on taivutettu muoto kielen nimityksestä suomen kieli. Kaksi sanaa säilyvät erillään ja alkavat keskellä virkettä pienellä.",
      "Puhun suomen kieltä, mutta luen suomenkielistä kirjaa.",
    ),
    f(
      "Suomenkielisen on adjektiivin suomenkielinen taivutusmuoto. Se kertoo sanakirjan kielen, ja sanan osat kirjoitetaan yhteen.",
      "Suomen kieli on kaksi sanaa, suomenkielinen yksi.",
    ),
    from("c16"),
    from("c15"),
  ],
  e5: [
    f(
      "Olen valmis on väitelause. Kun sitä seuraa johtolause sanoi Aino, piste jää pois lainausmerkkien sisältä ja pilkku tulee niiden jälkeen. Sanoi alkaa pienellä, Aino isolla.",
      "Vertaa väitettä ja kysymystä: kysymysmerkin jälkeen ei tule pilkkua.",
    ),
    f(
      "Kysymys päättyy kysymysmerkkiin lainausmerkkien sisällä. Kysyi Leo jatkuu pienellä johtolauseena; Leo on erisnimi.",
      "Älä kirjoita kysymysmerkin perään pilkkua.",
    ),
    f(
      "Äiti huusi on johtolause ennen repliikkiä. Sen perään tulee kaksoispiste. Varokaa autoa alkaa isolla ja huutomerkki jää lainausmerkkien sisään.",
      "Äiti huusi: ”Varokaa autoa!”",
    ),
    f(
      "Kun käytät vuorosanaviivaa ja repliikki on väite, repliikin perään tulee pilkku ennen johtolausetta. Vastasi alkaa pienellä, Emma isolla.",
      "Käytä pitkää viivaa ja välilyöntiä: – Olin koulussa, vastasi Emma.",
    ),
    f(
      "Miksi olet myöhässä on kysymys. Pitkän vuorosanaviivan jälkeen tulee välilyönti, kysymys päättyy kysymysmerkkiin ja opettaja kysyi alkaa pienellä.",
      "Opettaja on yleisnimi. Kysymysmerkin jälkeen ei tarvita pilkkua.",
    ),
    f(
      "Tulkaa nopeasti on huudahdus. Huutomerkki päättää repliikin ja huusi Oliver jatkaa johtolauseena. Pilkkua ei lisätä; Oliver alkaa isolla nimenä.",
      "– Tulkaa nopeasti! huusi Oliver.",
    ),
  ],
  e6: [
    f(
      "Yhteen kirjoitettuna isoäiti tarkoittaa sukulaista, erikseen iso äiti kuvaa äidin kokoa. Välilyönti voi siis muuttaa koko ilmauksen merkityksen.",
      "Pohdi, onko kyse nimityksestä vai ominaisuudesta.",
    ),
    f(
      "Märkäpuku on vesiurheilussa käytettävä erityinen vaate. Märkä puku on mikä tahansa puku, joka on kastunut.",
      "Voit kirjoittaa: Märkäpukuni on märkä. Sanat tarkoittavat eri asioita.",
    ),
    f(
      "Mustarastas on tietyn lintulajin nimi. Musta rastas kuvailee yleisemmin rastaan väriä.",
      "Lajin nimi muodostaa yhden käsitteen, tavallinen värin kuvaus ei.",
    ),
    f(
      "Talonmies tarkoittaa kiinteistön hoitajaa, kun taas talon mies voi olla esimerkiksi talossa asuva tai siihen kuuluva mies.",
      "Yhdyssana voi nimetä ammatin, erilliset sanat suhteen tai omistamisen.",
    ),
    from("c21"),
    from("c12"),
    from("c22"),
    f(
      "Sitruunankeltainen tarkoittaa sitruunan väristä keltaista sävyä. Lyhyt substantiivimäärite sitruunan muodostaa värin kanssa tavallisesti yhdyssanan.",
      "Vertaa taivaansininen ja pidempää yksilöivää määritettä: kesätaivaan sininen.",
    ),
    from("c23"),
    from("c25"),
  ],
  e7: [
    f(
      "Pohjois-Eurooppa on vakiintunut maantieteellisen alueen erisnimi. Molemmat nimiosat alkavat isolla ja niiden välissä on yhdysmerkki myös taivutettuna.",
      "Pohjois-Euroopassa, mutta Euroopan pohjoisosassa.",
    ),
    from("n12"),
    f(
      "Virke on oikein, sillä suomen kieli aloittaa virkkeen. Vaikka kielen nimi yleensä alkaa pienellä, virkkeen ensimmäinen sana alkaa aina isolla.",
      "Vertaa Suomen kieli kuuluu… ja Opiskelen suomen kieltä.",
    ),
    from("n15"),
    from("n16"),
    from("n13"),
    f(
      "Haluaisin tulla, mutta minulla ei ole aikaa on yksi virke. Sen keskelle sijoitettu hän sanoi erotetaan pilkuilla molemmin puolin. Mutta alkaa tässä pienellä, koska sama virke jatkuu.",
      "Poista johtolause mielessäsi: jos repliikki muodostaa yhden virkkeen, jatkokohta ei ala uutena virkkeenä.",
    ),
    f(
      "Olen väsynyt ja Haluan mennä nukkumaan ovat kaksi itsenäistä virkettä. Johtolauseen hän sanoi jälkeen tulee piste, ja jälkimmäinen repliikki alkaa isolla.",
      "Kaksi virkettä: piste. Sama jatkuva virke: pilkku.",
    ),
    from("d08"),
    from("d13"),
  ],
  e8: [
    f(
      "Tekstissä on useita erilaisia oikeinkirjoitussääntöjä. Tarkista ensin yhteen ja erilleen kirjoitettavat ilmaukset, sitten erisnimet ja lopuksi jokaisen vuorosanan välimerkit. Huomaa, ettei oikeita vaihtoehtoisia kirjoitusasuja tarvitse korjata.",
      "Oikolue kolmella erillisellä lukukerralla: sananrajat ja yhdysmerkit, isot kirjaimet, sitten vuorosanat. Vertaa lopuksi omaa tekstiäsi malliin ja merkitse jokainen onnistunut kohta.",
    ),
  ],
};

export function getExamFeedback(id: string): Explanation | undefined {
  const match = /^(e\d)-(\d+)$/.exec(id);
  return match ? groups[match[1]!]?.[Number(match[2])] : undefined;
}

export const entireTextModel = `Viime viikolla Emma matkusti perheensä kanssa Etelä-Suomeen. He olivat suunnitelleet matkaa koko ajan, vaikka olivat eri mieltä siitä, minne heidän kannattaisi mennä.

”Oletko ottanut mukaasi englanninkielisen matkaoppaan?” kysyi isä.

”En”, Emma vastasi, ”mutta minulla on suomenkielinen kirja.”

”Se riittää.” Isä avasi auton oven.

Matkalla Emma katseli tumman vihreitä metsiä ja luki Harry Potter -kirjaa.`;

/** Only claim a specific error when the compared strings support the diagnosis. */
export function diagnoseAnswer(value: string, alternatives: string[]): string | null {
  const given = normalizeAnswer(value);
  if (!given)
    return "Et vielä kirjoittanut vastausta. Käy mallivastaus läpi ja kokeile seuraavalla kerralla itse.";
  if (correctAnswer(value, alternatives)) return null;
  const models = alternatives.map(normalizeAnswer);
  const same = (transform: (s: string) => string) =>
    models.some((model) => transform(given) === transform(model));
  if (same((s) => s.toLocaleLowerCase("fi"))) {
    return "Kirjaimet ja muut merkit ovat kohdallaan, mutta iso tai pieni alkukirjain eroaa mallista. Vertaa erityisesti sanojen alkuja.";
  }
  if (same((s) => s.replace(/\s/g, ""))) {
    return "Kirjaimet ja välimerkit ovat kohdallaan, mutta välilyönti on eri paikassa tai puuttuu. Tarkista, mitkä sanat kuuluvat yhteen.";
  }
  if (same((s) => s.replace(/[-–—]/g, ""))) {
    return "Yhdysmerkki tai vuorosanaviiva puuttuu, on ylimääräinen tai on vääränlainen. Vertaa viivan pituutta ja kohtaa mallivastaukseen.";
  }
  if (same((s) => s.replace(/[.,:;!? ”]/g, ""))) {
    return "Sanojen kirjaimet vastaavat mallia, mutta välimerkki tai välilyönti eroaa. Tarkista erityisesti pisteet, pilkut ja lainausmerkit.";
  }
  if (same((s) => s.toLocaleLowerCase("fi").replace(/[\s\-–—.,:;!?”]/g, ""))) {
    return "Sanojen kirjaimet ovat samat, mutta kirjoitusasussa on eroja. Tarkista alkukirjaimet, sananrajat ja välimerkit mallin avulla.";
  }
  return "Vastauksesi poikkeaa mallista myös kirjainten tai sanojen osalta. Vertaa sitä rauhassa oikeaan muotoon ja huomaa, mitä muuttui.";
}
