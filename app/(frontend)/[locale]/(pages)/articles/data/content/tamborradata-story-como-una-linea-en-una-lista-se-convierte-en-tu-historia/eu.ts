import type { ArticleTexts } from '../../../types/article.types';
import { articleSlugs } from '../../slugs';
import { buildArticleContent } from './build';
import type { ArticleCopy, StoryItem } from './copy.types';
import { figures } from './figures';

const heading = (content: string): StoryItem => ({ kind: 'heading', text: () => content });
const text = (content: StoryItem['text']): StoryItem => ({ kind: 'text', text: content });
const highlight = (content: string): StoryItem => ({ kind: 'highlight', text: () => content });

const { aitor, names, stories, tiedWith5 } = figures;
const namesArticle = `/articles/${articleSlugs['detras-de-cada-dato-hay-una-historia-y-un-problema-que-resolver'].eu}`;
const reliabilityArticle = `/articles/${articleSlugs['como-de-fiables-son-los-datos-de-tamborradata'].eu}`;

const copy: ArticleCopy = {
  story: [
    text(
      () =>
        '**Tamborradata Story pertsona batek Donostiako Haurren Danborradan egindako bidea kontatzen duen doako laburpen interaktiboa da.** Zein urtetan eta zein ikastetxerekin atera zen gogoratzen du, eta bere izenaren eta abizenen historia kontatzen du.'
    ),
    text(
      () =>
        'Dena oso gutxirekin hasten da. Haurren Danborradako zerrendetan, partaide bakoitzak lerro bakarra hartzen du, bere izenarekin, ikastetxe baten orrian eta urte jakin batean. Ez dago argazkirik, ezta pasadizorik ere. Zer konta daiteke horrekin?'
    ),
    text(
      (f) =>
        `Dirudiena baino gehiago. Imajina dezagun Aitor Goikoetxea Lasa. Ez da existitzen, guk asmatu dugu, baina bere izenak badu benetako historia bat. Aitor izena ${f.int(aitor.total)} aldiz ageri da zerrendetan, eta ${f.int(aitor.allSchools)} ikastetxe eta konpainietatik ${f.int(aitor.schools)}tan izan da. 2008an ${f.int(aitor.y2008)} zeuden. 2026an, ${f.int(aitor.y2026)} besterik ez.`
    ),
    text(
      () =>
        'Aitor 2008an atera izan balitz, izenkidez inguratuta desfilatuko zuen, jakin gabe. Hori ez du bere lerroak esaten. Beste guztiek esaten dute.'
    ),

    heading('Lerro batetik historia batera'),
    text(
      (f) =>
        `Storyk pertsona baten lerroa bildu ditugun ${f.int(figures.participations)} parte-hartzeen ondoan jartzen du, ${f.int(figures.editions)} ediziotakoak. Horrela konta dezake izena urte hartan errepikatuenetakoa zen, bi abizenetatik zein entzuten den gehien edo zenbat atera ziren ikastetxe berarekin.`
    ),
    text(
      () =>
        'Horregatik, ikusten duzun lehen gauza puntuz betetzen den pantaila bat da, puntu bat parte-hartze bakoitzeko, eta guztien artean zureak pizten dira.'
    ),
    highlight('Lerro batek han egon zinela dio. Guztiek batera, hura nolakoa zen kontatzen dute.'),
    text(
      (f) =>
        `Gero, jolasteko ordua da. Erantzun batzuk eman aurretik, Storyk zuri galdetzen dizu. Zein postutan geratu zen zure izena? Zure abizenetatik zein errepikatzen da gehien? Batzuetan aukeratuz erantzuten da, eta besteetan hatzarekin lerro bat marraztuz edo danbor bat joz. Gehienez ${f.int(figures.maxQuestions)} galdera dira, eta bisita batetik bestera alda daitezke.`
    ),

    heading('Zergatik ez da historia bera guztientzat?'),
    text(
      () =>
        'Denok ez dugulako gauza bera kontatzeko. Hasi aurretik, Storyk kasu bakoitzak zer berezi duen bilatzen du. Beharbada zurekin estreinatu zen abizen bat zerrendetan. Beharbada beste inork ez du zure izena, edo zure ikastetxea asko hazi da atera zinenetik. Horrelako zerbait aurkitzen badu, lehentasuna ematen dio. Bestela, izenetik hasten da.'
    ),
    text(
      () =>
        'Testuak ez ditu adimen artifizial batek asmatzen historia irekitzen duzunean. Aldez aurretik prestatutako esaldiak dira, gaztelaniaz, euskaraz eta ingelesez, eta pertsona bakoitzaren datuekin osatzen dira. Datu bat falta bada, haren esaldia ez da agertzen.'
    ),

    heading('Eta beste inork ez badu zure izena?'),
    text(
      (f) =>
        `Hori zen zalantza nagusia. Historiarik gabe geratuko al zen izen ezohikoa duena? Ez dira kasu bakanak. Zerrendetan dauden ${f.int(names.distinct)} izen desberdinetatik, ${f.int(names.rare)} hamabost aldiz baino gutxiagotan ageri dira, eta ${f.int(names.once)} behin bakarrik.`
    ),
    text(
      () =>
        'Egiaztatu dugu, eta ez da historiarik gabe geratzen. Gauza bat falta denean, beste bat sartzen da. Izena oso ezohikoa bada, Storyk ez du haren postuaz hitz egiten. Zenbat aldiz atera den eta haren hasierako letra zein postutan dagoen kontatzen du. Antzeko zerbait gertatzen da abizen ezohikoekin. Eta ikastetxea txikia bazen, urte hartan zenbat atera ziren erakusten du.'
    ),
    text(
      (f) =>
        `Historiarik laburrenak ${f.int(stories.shortest)} eszena ditu. Ohikoena ${f.int(stories.median)} izatea da. Eta izen bakarra duenari hala esaten zaio, zerrendetan beste inork ez duela izen hori eta osorik berea dela.`
    ),
    highlight('Bilatzailean agertzen bazara, baduzu zure historia.'),

    heading('Storyk isiltzea nahiago duena'),
    text(
      (f) =>
        `Datu gutxirekin erraza da zentzugabekeriak esatea. ${f.int(tiedWith5.names)} izen bost aldiz ageri dira, zehazki. Ilaran jarrita, ${f.int(tiedWith5.first)}. postutik ${f.int(tiedWith5.last)}. postura doaz, eta ordena alfabetikoak baino ez ditu bereizten. Norbaiti bere izena ${f.int(tiedWith5.first)}. postuan dagoela esatea ezer esan nahi ez duen zenbaki bat ematea litzateke. Horregatik, hamabost agerralditik aurrera bakarrik hitz egiten dugu izen baten postuaz.`
    ),
    text(
      () =>
        'Bi erregistro pertsona berarenak diren ez dakienean ere isildu egiten da. Zerrenda batean «Aitor Goikoetxea Lasa» ager daiteke eta, ikastetxe bereko beste batean, «Aitor Goikoetxea» soilik. Bera izan liteke. Beste norbait izan liteke. Kasu horretan Storyk ez du erabakitzen. «Aitor Goikoetxea ere bazara?» galdetzen du, eta baietz esaten badiozu bakarrik gehitzen du urte hori.'
    ),
    text(
      (f) =>
        `Bada gainditu ezin dugun muga bat. ${f.int(figures.ambiguous)} parte-hartzetan, %${f.decimal(figures.ambiguousPct, 1)}, ezin izan dugu izena abizenetatik ziurtasunez bereizi. Ez dira bilatzailean agertzen, eta ez dute historiarik ere. Beste artikulu batean kontatzen dugu [izen bat eta abizen bat nola bereizten ditugun](${namesArticle}).`
    ),

    heading('Partekatzeko txartel bat, nahi baduzu'),
    text(
      (f) =>
        `Amaieran zure datuak dituzten ${f.int(figures.cards.min)} edo ${f.int(figures.cards.max)} txartelen artean aukera dezakezu, gordetzeko edo partekatzeko. Irudia zure nabigatzailean bertan sortzen da, eta ez da Tamborradatara bidaltzen. Historia ere ez dugu gordetzen, norbaitek irekitzen duen bakoitzean prestatzen baita.`
    ),
    text(
      () =>
        'Badago bertsio anonimo bat, hiru datu hauetatik gehienez bi erakusten dituena, izena, lehen abizena eta ikastetxea. Txartela beste norbaitena bada, pentsatu ondo argitaratu aurretik, batez ere adin txikikoa bada.'
    ),
    text(
      () =>
        'Datu pertsonalak pantaila labur batzuetan eta amaierako irudi batean laburtzeko ideiak Spotify Wrapped gogorarazten du, eta horretan inspiratu gara. Tamborradatak ez du Spotifyrekin zerikusirik. Aldea da hemen ez dela azken urtea gogoratzen, agian oso atzean geratu den danbor-egun bat baizik.'
    ),

    heading('Nola ikusi zurea'),
    text(
      () =>
        'Sartu [parte-hartzaileen bilatzailean](/search-participants), idatzi izena eta bi abizenak, aukeratu ikastetxea eta sakatu «Ikusi zure historia». Ez da izena eman behar.'
    ),
    text(
      () =>
        'Aitor Goikoetxea Lasak ez du ezer aurkituko, inoiz ez delako existitu. Zuk, edizio hauetakoren batean atera bazinen, baliteke lerro bat zain izatea.'
    ),
  ],
  action: 'Bilatu nire historia',
  data: {
    heading: 'Istorioa datuetan',
    name: {
      lede: (f) =>
        `**2008an Aitor izeneko ${f.int(aitor.y2008)} partaide zeuden, eta 2026an ${f.int(aitor.y2026)}.** Zenbat egon ziren edizio bakoitzean (ez dago 2009ko, 2010eko eta 2021eko daturik, 2012koa osatu gabe dago, eta 2022koan ikastetxe batzuk ez ziren atera, covidagatik).`,
      label: 'Aitor izeneko partaideak',
    },
    steps: {
      lede: '**Bilaketatik txartelera, bost urratsetan.** Hau gertatzen da norbaitek bere historia irekitzen duenean.',
      items: [
        {
          title: 'Lerroa aurkitzea',
          description:
            'Bilatzaileak pertsona horrek bere ikastetxean dituen erregistroak aurkitzen ditu. Zalantzazkoren bat badago, galdetu egiten dio.',
        },
        {
          title: 'Besteen ondoan jartzea',
          description:
            'Edizio guztietako izen, abizen eta ikastetxeei buruz argitaratutako estatistikekin gurutzatzen da.',
        },
        {
          title: 'Zer kontatu aukeratzea',
          description:
            'Ezaugarririk deigarrienak bilatzen dira, eta hain datu gutxirekin ezer esan nahi ez lukeena baztertzen da.',
        },
        {
          title: 'Eszenak osatzea',
          description:
            'Datu bakoitzak bere esaldia, bere marrazkia eta, batzuetan, galdera bat hartzen ditu.',
        },
        {
          title: 'Txartela marraztea',
          description: 'Nabigatzaileak irudia sortzen du historiako datuekin.',
        },
      ],
    },
    answers: {
      lede: '**Erantzuteko sei modu.** Historia bakoitzak batzuk baino ez ditu erabiltzen.',
      items: [
        'Zenbaki bateraino irristatu',
        'Aukera bat hautatu',
        'Urte bat aukeratu',
        'Lerro bat marraztu',
        'Bi abizen aurrez aurre jarri',
        'Danborra jo',
      ],
    },
    scenes: {
      lede: (f) =>
        `**Historia gehienek 13 eta 16 eszena artean dituzte, eta batek ere ez du ${f.int(stories.shortest)} baino gutxiago.** Izan daitezkeen ${f.int(stories.total)} historiak, eszena kopuruaren arabera, galderak eta txartelak kontatu gabe.`,
    },
    rare: {
      lede: (f) =>
        `**Izen eta abizen ezohikoekin, historiarik laburrenak ${f.int(figures.rareEverything.shortest)} eszena ditu.** Ezohikoa da edizio guztietan hamabost aldiz baino gutxiagotan ageri dena.`,
      columns: ['Historiak', 'Zenbat', 'Laburrena'],
      all: 'Guztiak',
      uniqueName: 'Izen bakarra',
      everything: 'Izen eta abizen ezohikoak',
    },
    ties: {
      lede: () =>
        '**Izen bat zenbat eta gutxiagotan atera, orduan eta berdinketa gehiago.** Zenbat izen ageri diren zehazki bost aldiz, eta zenbat hamabost aldiz.',
      times: (count) => `${count} aldiz ageri dira`,
      names: (count) => `${count} izen`,
    },
  },
  used: {
    heading: 'Erabilitako datuak',
    blocks: [
      (f) =>
        `**Zer datu.** Haurren Danborradaren ${f.int(figures.editions)} edizioetako parte-hartzeak: 2008, 2011tik 2020ra eta 2022tik 2026ra. Kontsulta 2026ko abenduaren 29koa da, 2026ko abenduaren 13an argitaratutako bertsioen gainean (2008koa, urriaren 18an). Beste artikulu batean kontatzen dugu [zein fidagarriak diren eta non huts egiten duten](${reliabilityArticle}).`,
      (f) =>
        `**Zer den historia bat zenbaketa honetan.** Izena identifikatuta duen izen osoaren eta ikastetxearen konbinazio bakoitza. ${f.int(stories.total)} dira. Ez dira pertsonen baliokide, ikastetxez aldatu zena edo izena bi modutara idatzita duena behin baino gehiagotan zenbatzen baita.`,
      () =>
        '**Nola zenbatu ditugun eszenak.** Storyren arauak konbinazio guztiei aplikatuta, ez banan-banan irekita. Laburrenek, zazpi eszenakoek, izen bakarra eta abizenetan hiru hitz edo gehiago dituzte. Ziurtasunez bereiztea ezinezkoa denez, Storyk ez du haietaz hitz egiten.',
      () =>
        '**Mugak.** Storyk zerrendek diotena baino ez daki. Izen bat haietan estreinatzeak ez du esan nahi Donostian lehenago inork ez zuenik, eta urte bat falta izateak ez du frogatzen pertsona hori atera ez zenik.',
      () =>
        '**Pribatutasuna.** Aitor Goikoetxea Lasa asmatutako izena da. Artikulu honetako zifrak agregatuak dira, eta ez dute partaide jakin bat deskribatzen.',
    ],
  },
};

const texts: ArticleTexts = {
  title: 'Zerrenda bateko lerro bat zure historia nola bihurtzen den',
  description:
    'Tamborradata Story Donostiako Haurren Danborradan egin zenuen bidearen laburpen interaktiboa da. Zer den, nola egina dagoen eta zer kontatzen duen beste inork zure izena ez duenean.',
  category: 'Nola egiten den',
  readTime: '7 min',
  articleContent: buildArticleContent('eu', copy),
};

export default texts;
