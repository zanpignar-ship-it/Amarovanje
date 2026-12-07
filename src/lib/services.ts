export type Service = {
  slug: string; name: string; short: string; house: string; business: string;
  intro: string[]; includes: string[]; houseLong: string; businessLong: string; steps: string[];
};

export const SERVICES: Service[] = [
  {
    slug: 'videonadzor', name: 'Videonadzor',
    short: 'Kamere za zunanje in notranje prostore, snemalnik in ogled v živo na telefonu.',
    house: 'Vhod, dovoz, vrt in garaža.', business: 'Vhodi, skladišče, parkirišče in blagajna.',
    intro: [
      'Videonadzor postavimo tako, da pokrije točke, ki so za vaš objekt res pomembne: vhode, dovoz, parkirišče in prostore, kjer je vrednost. Vsaka kamera ima svojo nalogo in svoje vidno polje.',
      'Sliko gledate v živo na telefonu ali računalniku, posnetki pa se shranjujejo na snemalnik, da jih lahko pozneje pregledate po času ali po dogodku.',
    ],
    includes: [
      'Zunanje in notranje kamere, izbrane glede na razdaljo, svetlobo in vreme',
      'Nočni vid za nadzor v popolni temi',
      'Snemalnik s shranjevanjem posnetkov',
      'Zaznavanje gibanja in oseb z obvestilom na telefon',
      'Ogled v živo in pregled posnetkov na daljavo',
    ],
    houseLong: 'Pri hiši običajno pokrijemo vhodna vrata, dovoz, garažo in vrt. Kamere postavimo tako, da vidijo vašo parcelo in ne posegajo k sosedom.',
    businessLong: 'V podjetju pokrijemo vhode, skladišče, parkirišče in prodajni prostor. Svetujemo tudi glede obvestila o videonadzoru, ki ga mora imeti objekt.',
    steps: ['Ogled objekta in pogovor o tem, kaj želite videti', 'Načrt postavitve kamer z vidnimi polji', 'Montaža, nastavitev in preizkus', 'Predaja z navodili za uporabo'],
  },
  {
    slug: 'alarmni-sistemi', name: 'Alarmni sistemi',
    short: 'Senzorji gibanja in odpiranja, sirena ter obvestila na telefon.',
    house: 'Vrata, okna in garaža, z ločenim nočnim načinom.', business: 'Ločena območja za pisarne, skladišče in lokal.',
    intro: [
      'Alarmni sistem zazna vstop, še preden nekdo pride do notranjosti objekta. Senzorji na vratih in oknih ter senzorji gibanja v prostorih sprožijo sireno in vam pošljejo obvestilo.',
      'Sistem vklapljate in izklapljate s tipkovnico, obeskom ali telefonom. Povežemo ga lahko z videonadzorom, da ob alarmu takoj vidite, kaj se dogaja.',
    ],
    includes: [
      'Senzorji odpiranja za vrata in okna',
      'Senzorji gibanja za notranje prostore',
      'Notranja in zunanja sirena',
      'Centrala z rezervnim napajanjem',
      'Vklop in izklop s telefonom ter obvestila ob dogodku',
    ],
    houseLong: 'Doma je uporaben nočni način: varovana so vrata, okna in pritličje, vi pa se po hiši prosto gibate. Ko odidete, se vklopi celoten sistem.',
    businessLong: 'V podjetju sistem razdelimo na območja, na primer pisarne, skladišče in lokal. Vsako območje se vklaplja posebej in ima svoje uporabnike.',
    steps: ['Ogled in določitev točk vstopa', 'Predlog senzorjev in območij', 'Montaža in nastavitev uporabnikov', 'Preizkus alarma in predaja'],
  },
  {
    slug: 'svetovanje', name: 'Svetovanje',
    short: 'Ogled objekta, izris vidnih polj in predlog opreme glede na vaše potrebe.',
    house: 'Katere točke res potrebujejo kamero in katere ne.', business: 'Postavitev po prostorih, vhodih in delovnih procesih.',
    intro: [
      'Dober sistem se začne z ogledom, ne s katalogom. Pridemo na objekt, pogledamo vhode, dovoze in slepe kote ter se pogovorimo, kaj vas skrbi in kaj želite imeti pod nadzorom.',
      'Na podlagi ogleda pripravimo predlog: kje stojijo kamere, kaj vsaka vidi in katero opremo priporočamo. Tako veste, kaj dobite, preden se karkoli montira.',
    ],
    includes: [
      'Brezplačen ogled objekta',
      'Izris postavitve kamer in vidnih polj',
      'Pregled slepih peg in kritičnih točk',
      'Predlog opreme glede na objekt in proračun',
      'Ponudba brez obveznosti',
    ],
    houseLong: 'Pri hiši pogosto zadostuje manj kamer, kot si ljudje predstavljajo, če stojijo na pravih mestih. Pokažemo vam, katere točke so nujne in katere ne.',
    businessLong: 'V podjetju postavitev prilagodimo prostorom, vhodom in delovnim procesom ter pregledamo, kaj morate urediti glede obveščanja o videonadzoru.',
    steps: ['Dogovor za termin ogleda', 'Ogled in pogovor na objektu', 'Načrt postavitve in ponudba', 'Odločitev je vaša'],
  },
  {
    slug: 'montaza', name: 'Montaža',
    short: 'Napeljava, pritrditev, nastavitev in preizkus. Sistem predamo delujoč.',
    house: 'Urejena izvedba, ki ne kazi hiše.', business: 'Dela uskladimo z vašim delovnim časom.',
    intro: [
      'Montažo izvedemo sami, od napeljave do zadnje nastavitve. Kamere in senzorje pritrdimo na dogovorjena mesta, napeljemo kable, postavimo snemalnik in vse povežemo.',
      'Preden končamo, vsako kamero nastavimo in preizkusimo, na vaš telefon namestimo ogled ter vam pokažemo, kako sistem uporabljate.',
    ],
    includes: [
      'Napeljava kablov in pritrditev opreme',
      'Postavitev snemalnika in povezava v omrežje',
      'Nastavitev vidnih polj, zaznavanja in obvestil',
      'Namestitev ogleda na telefon',
      'Preizkus sistema in predaja z navodili',
    ],
    houseLong: 'Pri hiši pazimo na urejen videz: kable vodimo čim bolj skrito, kamere pa postavimo tako, da ne kazijo fasade.',
    businessLong: 'V podjetju dela uskladimo z vašim delovnim časom, da montaža čim manj moti poslovanje.',
    steps: ['Potrditev načrta in termina', 'Napeljava in pritrditev', 'Nastavitev in preizkus', 'Predaja delujočega sistema'],
  },
  {
    slug: 'vzdrzevanje', name: 'Vzdrževanje',
    short: 'Pregled delovanja, čiščenje objektivov, posodobitve in nadgradnje.',
    house: 'Občasen pregled in pomoč, ko jo potrebujete.', business: 'Redni pregledi po dogovoru.',
    intro: [
      'Sistem, ki ga nihče ne pregleda, sčasoma vidi manj: objektivi se umažejo, nastavitve zastarajo, disk se napolni. Z vzdrževanjem poskrbimo, da kamere in alarm delujejo tako kot prvi dan.',
      'Ko se objekt spremeni, sistem nadgradimo: dodamo kamero, premaknemo vidno polje ali zamenjamo opremo.',
    ],
    includes: [
      'Pregled delovanja kamer, snemalnika in senzorjev',
      'Čiščenje objektivov in preverjanje vidnih polj',
      'Posodobitve programske opreme',
      'Preverjanje shranjevanja posnetkov',
      'Nadgradnje in širitve sistema',
    ],
    houseLong: 'Za hišo je dovolj občasen pregled, vmes pa smo na voljo, ko potrebujete pomoč.',
    businessLong: 'Za podjetja se dogovorimo za redne preglede v intervalih, ki ustrezajo vašemu objektu.',
    steps: ['Dogovor o obsegu pregledov', 'Pregled in čiščenje na objektu', 'Poročilo o stanju', 'Predlog nadgradenj, če so potrebne'],
  },
];
