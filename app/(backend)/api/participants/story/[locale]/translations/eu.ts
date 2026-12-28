import type { StoryMessages } from './index';

// Names, surnames and schools are never declined: a noun next to them takes the suffix instead
// ("{name} izena"). `yearOf` is the year with its suffix ("2018ko", "2025eko").
export default {
  intro: {
    title: 'Kaixo, {name}',
    text: 'Hau da zure izenaren historia.',
  },
  editions: {
    title: '{school} ikastetxearekin atera zinen',
    text: '{count, plural, one {Zure edizioa markatuta dago} other {Zure edizioak markatuta daude}}, {from} urteaz geroztik datuak dituzten {total} edizioen artean.',
    shown: '{total} ediziotik {shown} ikusten dira.',
  },
  nameRank: {
    question: 'Zein postutan geratu zen {name} izena {yearOf} edizioan?',
    questionText:
      'Edizio horretan, {count, number, grouped} parte-hartzailek zuten {name} izena. Izenik errepikatuena da 1. postua.',
    correct: 'Oso ondo! {rank}. postua zen',
    almost: 'Ia-ia! {rank}. postua zen',
    wrong: '{rank}. postua zen',
    title: '{name}, {rank}. postua',
    text: 'Hor geratu zen zure izena {yearOf} edizioan.',
  },
  nameCount: {
    title:
      '{count, plural, one {parte-hartzailek zuen {name} izena} other {parte-hartzailek zuten {name} izena}}',
    text: '{yearOf} edizioan izan zen, {total, number, grouped} parte-hartzeren artean.',
  },
  nameChange: {
    up: 'Zure izena {rank}. postura igo zen',
    down: 'Zure izena {rank}. postura jaitsi zen',
    equal: 'Zure izenak postu bera izan zuen',
    shareUp:
      '{fromOf} edizioan, parte-hartzaileen {previous} zuen {name} izena. {toOf} edizioan {current} izan zen, {change} gehiago.',
    shareDown:
      '{fromOf} edizioan, parte-hartzaileen {previous} zuen {name} izena. {toOf} edizioan {current} izan zen, {change} gutxiago.',
    shareEqual:
      '{name} izena zuten parte-hartzaileen ehunekoa bera izan zen {fromOf} eta {toOf} edizioetan.',
  },
  nameEvolution: {
    question: 'Zein urtetan izan zen ohikoena {name} izena?',
    timeline:
      'Aukeratu, {from} eta {to} artean, {name} izena zuten parte-hartzaileen ehunekorik handieneko urtea.',
    draw: 'Marraztu zein ohikoa izan zen urte bakoitzean, {from} eta {to} artean. Punturik altuenaren urtea da zure erantzuna.',
    correct: 'Hori da! {yearOf} edizioan izan zen',
    wrong: '{yearOf} edizioan izan zen',
    title: 'Horrela entzun da zure izena',
    text: 'Puntua zenbat eta gorago egon, orduan eta ohikoagoa zen {name} izena urte horretan. Ukitu bat datua ikusteko.',
    detail:
      '{count, plural, =0 {Inork ez zuen izen hori} one {Parte-hartzaile #} other {# parte-hartzaile}}',
    partialDetail:
      '{count, plural, =0 {Inork ez zuen izen hori} one {Parte-hartzaile #} other {# parte-hartzaile}}. Edizio honetako datuak ez daude osorik',
    peak: '{name} izena ez da inoiz {yearOf} edizioan bezain ohikoa izan, parte-hartzaileen {share} izan baitzuen. Ukitu puntu bat datua ikusteko.',
  },
  school: {
    taps: 'Zure ikastetxeko zenbat parte-hartzailek zuten {name} izena {yearOf} edizioan?',
    tapsText: 'Jo danborra behin {school} ikastetxeko bakoitzeko. Zu ere kontatzen zara.',
    tapsCorrect: 'Hori da! {count} izan ziren',
    tapsWrong: '{count} izan ziren',
    trend:
      'Zure ikastetxean, {name} izeneko parte-hartzaile gehiago egon ziren {toOf} edizioan {fromOf} edizioan baino?',
    trendText: '{school} ikastetxeaz bakarrik ari gara.',
    more: 'Bai, gehiago',
    same: 'Ez, berdin',
    less: 'Ez, gutxiago',
    correct: 'Asmatu duzu!',
    wrong: 'Ez duzu asmatu',
    up: '{toOf} edizioan {name} izeneko parte-hartzaile gehiago egon ziren',
    down: '{toOf} edizioan {name} izeneko parte-hartzaile gutxiago egon ziren',
    equal: '{toOf} edizioan {name} izeneko parte-hartzaile berdinak egon ziren',
    changeText:
      '{school} ikastetxean, {fromOf} edizioan {previous, plural, one {pertsona batek zuen} other {# pertsonak zuten}} {name} izena, eta {toOf} edizioan {current, plural, one {pertsona batek} other {# pertsonak}}.',
    dots: '{count, plural, one {Pertsona bakar batek zuen {name} izena} other {# parte-hartzailek zuten {name} izena}}',
    dotsText:
      'Puntu bakoitza {yearOf} edizioan {school} ikastetxearekin atera ziren {total, number, grouped} pertsonetako bat da. {count, plural, one {Urdina zu zara.} other {Urdinetako bat zu zara.}}',
    position: '{label}, {rank}. postua zure ikastetxean',
    count: 'aldiz agertu da {label} zure ikastetxean',
    other: '{surname} {count, plural, one {behin} other {# aldiz}} agertu da.',
    timesAlways:
      '{count, number, grouped} aldiz agertu da {school} ikastetxean, eta ez du edizio bakar batean ere huts egin.',
    times:
      '{count, number, grouped} aldiz agertu da {school} ikastetxean, {total} ediziotatik {editions, plural, one {bakarrean} other {# ediziotan}}.',
    always: 'Ez du {school} ikastetxeko edizio bakar batean ere huts egin.',
    some: '{school} ikastetxeaz ditugun {total} ediziotatik {editions, plural, one {bakarrean} other {# ediziotan}} izan zen.',
    onlyEdition: '{school} ikastetxeko edizio bakar baten datuak ditugu.',
  },
  surnames: {
    versus: 'Zure bi abizenetatik, zein errepikatzen da gehiago?',
    versusText: 'Edizio eta ikastetxe guztiak hartzen dira kontuan.',
    versusCorrect: 'Asmatu duzu!',
    versusWrong: '{surname} da',
    winner: '{surname} abizena gehiagotan agertzen da',
    winnerText:
      '{fromOf} ediziotik, {winner} abizena {most, number, grouped} aldiz agertu da eta {loser} abizena {least, plural, one {behin} other {{least, number, grouped} aldiz}}.',
    tie: 'Zure abizenak berdin agertzen dira',
    totalText: 'Edizio guztiak kontuan hartuta.',
    rankCorrect: 'Oso ondo! {rank}. postua zen',
    rankAlmost: 'Ia-ia! {rank}. postua zen',
    rankWrong: '{rank}. postua zen',
    rankTitle: '{surname}, {rank}. postua',
    count: 'aldiz agertzen da {surname} abizena',
    rank: 'Zein postutan dago {surname} abizena?',
    rankText:
      'Edizio guztiak batuta, {count, number, grouped} aldiz agertu da. Abizenik errepikatuena da 1. postua.',
    rankDetail:
      'Zerrendetan {total, number, grouped} abizen desberdin daude, eta {surname} {rank}. errepikatuena da.',
    rankOther: '{surname} {rank}. errepikatuena da.',
  },
  nameTotal: {
    title: 'aldiz agertu da {name} izena, {from} urteaz geroztik',
    distinct: 'Zerrendetan {total, number, grouped} izen desberdin daude.',
    overall: 'Edizio guztiak batuta, {rank}. errepikatuena da.',
    rare: '{count, plural, one {Behin bakarrik agertu da, zurekin.} other {Ez da ohiko izena zerrendetan.}}',
  },
  schools: {
    question: 'Zenbat ikastetxetan agertu da noizbait {name} izena?',
    questionText: '{fromOf} ediziotik, {total} ikastetxek hartu dute parte.',
    correct: 'Oso ondo! {count} ikastetxetan agertu da',
    almost: 'Ia-ia! {count} ikastetxetan agertu da',
    wrong: '{count} ikastetxetan agertu da',
    common: '{label} {total} ikastetxetatik {regular} ikastetxetan agertu ohi da',
    uncommon:
      '{label} {present} ikastetxetan agertu da, baina {regular, plural, one {bakarrean} other {# ikastetxetan bakarrik}} agertu ohi da',
    never: '{label} {present} ikastetxetan agertu da, baina ez da bakar batean ere agertu ohi',
    onlyMine: '{label} zure ikastetxean bakarrik agertu da',
    regularText:
      'Izen bat ikastetxe batean agertu ohi dela diogu urteen erdietan edo gehiagotan agertu denean. Ikastetxe horren hiru urte izan behar ditugu gutxienez.',
    regular: 'Agertu ohi da',
    occasional: 'Gutxitan agertu da',
    absent: 'Ez da inoiz agertu',
    top: '{school} da {name} gehien agertu den ikastetxea',
    topText:
      'Zurea {rank}. postuan dago. Ikastetxe handiek abantaila dute, agertu den aldi guztiak zenbatzen ditugulako.',
    topMine: 'Zurea da {name} gehien agertu den ikastetxea',
    topMineText: 'Ikastetxe handiek abantaila dute, agertu den aldi guztiak zenbatzen ditugulako.',
    sameRule: 'Zure izenarekin bezala zenbatzen dugu, urteen erdietan edo gehiagotan.',
  },
  card: {
    position: 'Postua',
    times: '{count, plural, one {Behin} other {{count, number, grouped} aldiz}}',
    timesAndRank: '{count, number, grouped} aldiz, {rank}. postua',
    crowd:
      '{count, plural, one {{school} ikastetxean ez zegoen beste {name} bat} other {{school} ikastetxean {count, number, grouped} {name} ginen}}',
    crowdNote:
      'Puntu bakoitza ikastetxearekin edizio berean atera ginen {total, number, grouped} pertsonetako bat da.',
    bestEdition: 'Urterik onena',
    schoolsReached: 'Ikastetxeak',
    peakNote: 'Lerroa zenbat eta gorago egon, orduan eta ohikoagoa zen {name} izena.',
    total: '{name} guztira',
    best: 'Urterik onena {year} izan zen, {count} aldiz',
    most: 'Gehienez, {count} edizio batean',
    participants: 'Parte-hartzaileak',
    editionsWith: '{name} izan duten edizioak',
    positions: 'Gure postuak gehien errepikatzen direnen artean.',
    editions: '{count} edizio',
    myYears:
      '{count, plural, one {{years} urtean atera nintzen} other {{years} urteetan atera nintzen}}',
    myEditions: '{first} eta {last} artean, {count} ediziotan atera nintzen',
    nameIn: '{name}, {year}',
    positionIn: 'Postua ({year})',
    mySchool: 'Nire ikastetxea {position}. postuan dago {name} izenean',
    mySchoolFirst: 'Ez dago nireak baino {name} gehiago izan duen ikastetxerik',
    schoolsNote: 'Danbor bakoitzean, {name} zenbat aldiz atera den ikastetxe horrekin.',
    inMySchool: '{name} nire ikastetxean',
    mySchoolEdition:
      '{count, plural, one {{yearOf} edizioan {total, number, grouped} atera ginen {school} ikastetxearekin, eta ez zegoen beste {name} bat} other {{yearOf} edizioan {total, number, grouped} atera ginen {school} ikastetxearekin, eta {count, number, grouped} {name} ginen}}',
    editionNote:
      'Puntu bakoitza parte-hartzaile bat da. Zuriz, nire ikastetxea. Horiz, bertako {name} guztiak.',
    iAm: '{name} {surname} naiz',
    iAmBoth: '{name} naiz, {first} eta {second}',
    barsNote: 'Barra bakoitza edizio bat da. Horiz, nire urteak.',
    soundedMine:
      '{count, number, grouped} aldiz entzun da {name}, eta {mine, plural, one {bat nirea da} other {# nireak dira}}',
    onlyMine:
      '{count, plural, one {Behin entzun da {name}, eta nirea da} other {# aldiz entzun da {name}, eta guztiak nireak dira}}',
    drumNote: 'Makila bakoitza edizio bat da. Horiak nireak dira.',
  },
} satisfies StoryMessages;
