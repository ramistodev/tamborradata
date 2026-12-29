import type search from '../es/search';

export default {
  title: 'Parte-hartzaileak bilatu',
  metadata: {
    title: 'Bilatu Donostiako Haur Danborradako parte-hartzaileak',
    description:
      'Bilatu Donostiako Haur Danborradako parte-hartzaileak izenaren eta ikastetxearen arabera, jakin zein urtetan atera ziren ({startYear}-{endYear}) eta ireki haien Story partekatzeko.',
    descriptionFallback:
      'Bilatu Donostiako Haur Danborradako parte-hartzaileak izenaren eta ikastetxearen arabera, jakin zein urtetan atera ziren eta ireki haien Story partekatzeko.',
  },
  hero: {
    titleLine1: 'Bilatu parte-hartzailea',
    titleLine2: 'Haur <accent>Danborradan</accent>',
    description:
      'Idatzi izena eta bi abizenak, aukeratu ikastetxea eta jakin zein urtetan atera zen Donostiako Haur Danborradan. Urte bakoitzak bere jatorrizko iturrira darama.',
    about:
      'Bilatzaile honek Donostiako Haur Danborradako parte-hartzaileak biltzen ditu, danborrero eta kantinera txikien urteroko desfilea. Pertsona bat aukeratutako ikastetxean zein urtetan agertzen den erakusten du, eta urte bakoitzaren jatorrizko iturrira darama.',
  },
  form: {
    ariaLabel: 'Parte-hartzaileen bilatzailea',
    hint: 'Eremu guztiak derrigorrezkoak dira: idatzi gutxienez hiru hitz (izena eta bi abizenak) eta aukeratu ikastetxe bat.',
    name: {
      placeholder: 'Izena eta bi abizenak',
      ariaLabel: 'Izena eta bi abizenak',
    },
    school: {
      placeholder: 'Ikastetxea',
      ariaLabel: 'Ikastetxea',
      searchPlaceholder: 'Bilatu ikastetxea...',
      searchAriaLabel: 'Bilatu ikastetxea',
      empty: 'Ez dago bat datorren ikastetxerik',
      resultsCount:
        '{count, plural, =0 {Ez dago bat datorren ikastetxerik} one {Ikastetxe # aurkitu da} other {# ikastetxe aurkitu dira}}',
    },
    submit: 'Bilatu',
  },
  results: {
    grouping:
      'Urteak izen-abizen eta ikastetxe beraren arabera taldekatzen ditugu. Ezin dugu ziurtatu beti pertsona bera denik.',
    title: 'Bilaketaren emaitzak',
    loading: 'Bilatzen…',
    announce:
      'Bilaketa osatu da: {records} erregistro bateragarri eta {participations} parte-hartze, “{participant}” izenarentzat, {school} ikastetxean.',
    summary: {
      records: '{count} erregistro bateragarri',
      participations: '{count} parte-hartze',
      query: '“{participant}” · {school}',
      clear: 'Garbitu bilaketa',
    },
    card: {
      exact: 'Bat-etortze zehatza',
      compatible: 'Bat-etortze bateragarria',
      count: '{count} parte-hartze',
    },
    row: {
      viewSource: 'Ikusi iturria',
      viewSourceAriaLabel: 'Ikusi iturria ({year}, {host}), fitxa berri batean irekitzen da',
      noSource: 'Iturririk gabe',
    },
  },
  story: {
    banner: {
      first: 'Ikusi zure',
      second: 'historia',
      text: 'Danborradan egindako bidea, datuekin kontatuta.',
    },
    label: 'Zure historia Haur Danborradan',
    loading: 'Zure historia prestatzen…',
    notReady:
      'Zure historia ez dago prest oraindik. Itzuli zure edizioko datuak argitaratzen ditugunean.',
    error: 'Ezin izan da historia prestatu. Saiatu berriro.',
    rateLimited: 'Eskaera asko egin dituzu denbora gutxian. Itxaron pixka bat eta saiatu berriro.',
    retry: 'Saiatu berriro',
    close: 'Itxi',
    progress: 'Historiaren aurrerapena',
    next: 'Jarraitu',
    back: 'Aurreko eszena',
    skip: 'Saltatu',
    restart: 'Hasi berriro',
    check: 'Egiaztatu',
    yourAnswer: 'Zure erantzuna',
    hints: {
      tap: 'Sakatu hemen',
      slide: 'Irristatu',
      draw: 'Marraztu hemen',
      choose: 'Aukeratu bat',
    },
    hit: 'Jo danborra',
    hits: '{count, plural, one {Kolpe #} other {# kolpe}}',
    undo: 'Kendu bat',
    yourLine: 'Zure marrazkia',
    realLine: 'Benetako bilakaera',
    noData: 'Daturik ez',
    partial: 'Datu osatugabeak',
    mine: 'Parte hartu zenuen',
    possible: {
      title: '{name} ere bazara?',
      text: 'Izen horretako norbait ageri da zure ikastetxean, bigarren abizenik gabe ({years}). Zu bazara, zure historiari gehituko diogu.',
      yes: 'Bai, ni naiz',
      no: 'Ez, ez naiz ni',
    },
    opening: {
      total: 'parte-hartze Haur Danborradan, {from} eta {to} artean. Puntu bakoitza bat da.',
      mine: '{count, plural, =1 {Bat zurea da} =2 {Bi zureak dira} =3 {Hiru zureak dira} other {# zureak dira}}',
      tap: 'Ukitu',
      waiting: 'Une bat…',
    },
    card: {
      title: 'Aukeratu zure txartela',
      text: 'Bakoitzak gauza desberdin bat erakusten du. Aukeratu bat gordetzeko edo partekatzeko.',
      anonymous: 'Txartela anonimo egin',
      download: 'Deskargatu',
      share: 'Partekatu',
      choose: 'Zer egin nahi duzu zure txartelarekin?',
      save: 'Gorde',
      hold: 'Eduki hatza irudiaren gainean zure argazkietan gordetzeko edo partekatzeko.',
      failed: 'Ezin izan da txartela prestatu. Saiatu berriro.',
      name: 'Zure izena Danborradan',
      evolution: 'Zure urteak',
      schools: 'Zure ikastetxea besteen artean',
      surnames: 'Zure abizenak',
      edition: 'Zure ikastetxea zure urte batean',
      school: 'Zure izena zure ikastetxean',
      complete: 'Dena batera',
    },
  },
  status: {
    prompt: {
      title: 'Idatzi izena, abizenak eta ikastetxea',
      description:
        'Idatzi izen osoa ezagutzen duzun bezala. Ez du erregistroarekin hitzez hitz bat etorri behar, eta azentuek ez dute axolarik. Gero, aukeratu ikastetxea.',
    },
    noResults: {
      title: 'Ez dugu bat-etortzerik aurkitu',
      description:
        'Ez dago izen horrekin bateragarria den erregistrorik ikastetxe honetan. Egiaztatu ondo idatzita dagoela edo saiatu beste ikastetxe batekin.',
    },
    error: {
      title: 'Ezin izan da bilaketa osatu',
      description: 'Errore bat gertatu da edo eskaerak gehiegi iraun du. Saiatu berriro.',
      retry: 'Saiatu berriro',
    },
    schoolsUnavailable: {
      title: 'Bilatzailea ez dago erabilgarri',
      description:
        'Oraingoz ezin da parte-hartzailerik bilatu, bilatzaileak aldi baterako arazo bat duelako. Orriaren gainerakoak ohiko moduan funtzionatzen du, beraz, arakatzen jarrai dezakezu eta berriro saiatu geroxeago.',
      retry: 'Saiatu berriro',
      retrying: 'Berriro saiatzen…',
    },
    rateLimited: {
      title: 'Bilaketa gehiegi segidan',
      description:
        'Bilaketa asko egin dituzu denbora gutxian. Saiatu berriro {minutes, plural, other {# minutu barru}}.',
      countdown:
        'Bilaketa asko egin dituzu denbora gutxian. Berriro bilatu ahal izango duzu {minutes, plural, =0 {{seconds} s} other {{minutes} min {seconds} s}} barru.',
      ready: 'Orain berriro bilatu dezakezu.',
      retry: 'Saiatu berriro',
    },
  },
  overview: {
    title: 'Bilatzailean eskuragarri dauden datuak',
    summary:
      'Erregistratutako parte-hartzeak: <highlight>{editionsCount}</highlight> edizio eta <highlight>{schoolsCount}</highlight> ikastetxe desberdin. Bilatzailean aurki dezakezun guztia da.',
  },
  timeline: {
    ariaLabel: 'Edizioak: {startYear} - {endYear}',
    gapsCount: '{count} urte datu gabe',
    gapsCaption: 'Hutsuneak: {years}',
    missingYear: '{year}: datu gabe',
    missingRange: '{from}–{to}: datu gabe',
  },
  topStats: {
    name: 'Gehien errepikatutako izena',
    surname: 'Gehien errepikatutako abizena',
    school: 'Parte-hartze gehien dituen ikastetxea',
    count: '{count} parte-hartze',
  },
  structuredData: {
    home: 'Hasiera',
    keywords:
      'Haur Danborradako parte-hartzaileak bilatu, Tamborradata Story, Danborradako laburpen pertsonala, parte-hartzearen historia, Donostiako Haur Danborrada, danborrerok eta kantinerak, ikastetxeen araberako parte-hartzea, Diario Vasco',
    appName: 'Haur Danborradako parte-hartzaileen bilatzailea',
    appDescription:
      'Donostiako Haur Danborradako parte-hartzaileak izenaren eta ikastetxearen arabera bilatzeko eta zein urtetan atera ziren kontsultatzeko web tresna. Edizioak: {startYear}-{endYear}. Tamborradata Story ere badu, parte-hartzaile bakoitzaren laburpen interaktiboa, Spotify Wrapped-en estilokoa, partekatzeko irudi batekin.',
    appDescriptionFallback:
      'Donostiako Haur Danborradako parte-hartzaileak izenaren eta ikastetxearen arabera bilatzeko eta zein urtetan atera ziren kontsultatzeko web tresna. Tamborradata Story ere badu, parte-hartzaile bakoitzaren laburpen interaktiboa, Spotify Wrapped-en estilokoa, partekatzeko irudi batekin.',
  },
  faq: {
    kicker: 'Maiz egindako galderak',
    title: 'Maiz egindako galderak',
    items: {
      scope: {
        question: 'Zer kontsulta dezaket Haur Danborradaren bilatzailean?',
        answer:
          'Pertsona bat urteetan zehar Donostiako Haur Danborradaren zein edizioetan agertzen den egiaztatu dezakezu. Emaitza bakoitzak argitaratu zen moduko izena, ikastetxea, parte-hartze urteak eta parte-hartze hori zein iturritatik lortu zen erakusten duen esteka erakusten ditu.',
      },
      story: {
        question: 'Zer da Tamborradata Story?',
        answer:
          'Pertsona batek Donostiako Haur Danborradan izan duen parte-hartzearen laburpen interaktiboa da, Spotify Wrapped-en estilokoa. Bilatu haren izena, sakatu “Ikusi zure historia” eta jakin zein urtetan atera zen eta zenbat errepikatzen diren haren izena eta abizenak. Amaieran, haren datuak dituen irudi bat gorde edo parteka dezakezu. Doakoa da eta ez da izena eman behar.',
      },
      requirements: {
        question: 'Zer behar dut norbait bilatzeko?',
        answer:
          'Idatzi gutxienez hiru hitz (adibidez, izena eta bi abizenak) eta aukeratu ikastetxea. Letra larriek eta azentuek ez dute axolarik. Pertsonak bi izen baditu, bigarrena idatzi gabe utz dezakezu. Ikastetxeak izen bereko pertsonak bereizteko balio du.',
      },
      matchTypes: {
        question:
          'Zer esan nahi dute “bat-etortze zehatza” eta “bat-etortze bateragarria” esapideek?',
        answer:
          '“Zehatza” esan nahi du idatzi duzun izena erregistratutakoarekin hitzez hitz bat datorrela. “Bateragarria” esan nahi du idatzi duzuna datu gehiago edo gutxiago dituen erregistro batekin bat datorrela: adibidez, idatzi ez duzun bigarren izen batekin edo abizen bakarrarekin. Ezin dugu ziurtatu emaitza bateragarri bat pertsona bera denik, beraz, komeni da urtea eta iturria egiaztatzea.',
      },
      multipleResults: {
        question: 'Zergatik agertzen dira emaitza anitz bilaketa berarentzat?',
        answer:
          'Izen bat iturrietan agertzen den forma desberdin bakoitza emaitza bat da. Adibidez, pertsona bat urte batean bigarren izenarekin argitaratuta egon daiteke eta beste urte batean gabe, edo abizen bakarrarekin. Emaitza bakoitzaren barruan, izenaren forma hori ikastetxe horretan agertzen den urte guztiak biltzen dira. Erregistratutako izenaren araberako multzokatzea da, ez identifikazio egiaztatua: izen eta ikastetxe bera duten bi pertsona desberdin urte desberdinetan elkarrekin agertuko lirateke, beraz, komeni da iturriak egiaztatzea.',
      },
      years: {
        question: 'Zein urtetako datuak daude?',
        answer:
          '{editionsCount} edizioren datuak daude, {startYear} eta {endYear} artekoak.{hasGaps, select, yes { Ez dago daturik hauetan: {missingYears}.} other {}}',
      },
      yearsFallback: {
        question: 'Zein urtetako datuak daude?',
        answer:
          'Donostiako Haur Danborradako hainbat edizioren datuak daude, baina oraintxe ezin dugu urte-tarte zehatza erakutsi. Ohi bezala bila dezakezu eta geroago itzuli tartea kontsultatzeko.',
      },
      sources: {
        question: 'Nondik datoz datuak eta ofizialak dira?',
        answer:
          'Izenak Diario Vascok Danborradako haur konpainiei eskaintzen dizkien orrietatik datoz; edizio zaharrenetarako, orri horien kopia artxibatuak irakurtzen dira Internet Archive-n. Ez da erregistro ofiziala: zerrendak bilagarri izateko prozesatzen dira eta akatsak izan ditzakete, bai iturrikoak bai tratamenduarenak. Horregatik, emaitza bakoitzak bere iturrira darama.',
      },
      notFound: {
        question: 'Zergatik ez da agertzen bilatzen ari naizen pertsona?',
        answer:
          'Arrazoi ohikoenak dira aukeratutako ikastetxea ez izatea zuzena, izena iturrian beste modu batera idatzita egotea edo datuak ez dauden edizio batean parte hartu izana. Gainera, erregistro kopuru oso txiki bat (% 1 baino gutxiago) ezin izan da izen eta abizenetan banatu eta ezin da aurkitu. Saiatu ikastetxea aldatzen, bigarren izena kentzen edo abizenaren beste aldaera bat idazten.',
      },
    },
  },
} satisfies typeof search;
