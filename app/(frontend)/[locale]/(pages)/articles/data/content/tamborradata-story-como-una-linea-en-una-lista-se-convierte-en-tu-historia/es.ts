import type { ArticleTexts } from '../../../types/article.types';
import { articleSlugs } from '../../slugs';
import { buildArticleContent } from './build';
import type { ArticleCopy, StoryItem } from './copy.types';
import { figures } from './figures';

const heading = (content: string): StoryItem => ({ kind: 'heading', text: () => content });
const text = (content: StoryItem['text']): StoryItem => ({ kind: 'text', text: content });
const highlight = (content: string): StoryItem => ({ kind: 'highlight', text: () => content });

const { aitor, names, stories, tiedWith5 } = figures;
const namesArticle = `/articles/${articleSlugs['detras-de-cada-dato-hay-una-historia-y-un-problema-que-resolver'].es}`;
const reliabilityArticle = `/articles/${articleSlugs['como-de-fiables-son-los-datos-de-tamborradata'].es}`;

const copy: ArticleCopy = {
  story: [
    text(
      () =>
        '**Tamborradata Story es un resumen interactivo y gratuito que cuenta el paso de una persona por la Tamborrada Infantil de Donostia.** Repasa los años en los que salió, su colegio y la historia de su nombre y sus apellidos.'
    ),
    text(
      () =>
        'Todo empieza con muy poco. En las listas de la Tamborrada Infantil, cada participante ocupa una sola línea, con su nombre en la página de un colegio y en un año concreto. No hay fotos ni anécdotas. ¿Qué se puede contar con eso?'
    ),
    text(
      (f) =>
        `Más de lo que parece. Imaginemos a Aitor Goikoetxea Lasa. No existe, nos lo hemos inventado, pero su nombre sí tiene una historia real. Aitor aparece ${f.int(aitor.total)} veces en las listas y ha pasado por ${f.int(aitor.schools)} de los ${f.int(aitor.allSchools)} colegios y compañías. En 2008 había ${f.int(aitor.y2008)}. En 2026, solo ${f.int(aitor.y2026)}.`
    ),
    text(
      () =>
        'Si Aitor hubiera salido en 2008, habría desfilado rodeado de tocayos sin saberlo. Eso no lo dice su línea. Lo dicen todas las demás.'
    ),

    heading('De una línea a una historia'),
    text(
      (f) =>
        `La Story coloca la línea de una persona junto a las ${f.int(figures.participations)} participaciones que hemos reunido, de ${f.int(figures.editions)} ediciones. Así puede contar si su nombre era de los más repetidos aquel año, cuál de sus dos apellidos se oye más o cuántos salieron con su colegio.`
    ),
    text(
      () =>
        'Por eso lo primero que ves es una pantalla que se llena de puntos, uno por cada participación, y entre todos ellos se encienden los tuyos.'
    ),
    highlight('Una línea dice que estuviste. Todas juntas cuentan cómo era aquello.'),
    text(
      (f) =>
        `Después toca jugar. Antes de darte algunas respuestas, la Story te pregunta a ti. ¿En qué puesto quedó tu nombre? ¿Cuál de tus apellidos se repite más? A veces se responde eligiendo y otras dibujando una línea con el dedo o golpeando un tambor. Son ${f.int(figures.maxQuestions)} preguntas como mucho, y pueden cambiar de una visita a otra.`
    ),

    heading('¿Por qué no hay una historia igual para todos?'),
    text(
      () =>
        'Porque no a todo el mundo le ha pasado lo mismo. Antes de empezar, la Story busca qué tiene de especial cada caso. Quizá contigo se estrenó un apellido en las listas. Quizá nadie más se llama como tú, o tu colegio ha crecido mucho desde que saliste. Si encuentra algo así, le da prioridad. Si no, empieza por el nombre.'
    ),
    text(
      () =>
        'Los textos no los inventa una inteligencia artificial cuando abres la historia. Son frases preparadas de antemano, en castellano, euskera e inglés, que se completan con los datos de cada persona. Si un dato no está, su frase no sale.'
    ),

    heading('¿Y si nadie se llama como tú?'),
    text(
      (f) =>
        `Era la gran duda. ¿Se quedaría sin historia quien tiene un nombre poco común? No son casos raros. De los ${f.int(names.distinct)} nombres distintos que hay en las listas, ${f.int(names.rare)} aparecen menos de quince veces, y ${f.int(names.once)}, una sola.`
    ),
    text(
      () =>
        'Lo hemos comprobado, y no se queda sin ella. Cuando falta una cosa, entra otra. Si el nombre es muy poco común, la Story no habla de su puesto. Cuenta cuántas veces ha salido y qué lugar ocupa su inicial. Con los apellidos poco comunes pasa algo parecido. Y si el colegio era pequeño, enseña cuántos salieron aquel año.'
    ),
    text(
      (f) =>
        `La historia más corta tiene ${f.int(stories.shortest)} escenas. Lo habitual son ${f.int(stories.median)}. Y a quien lleva un nombre único se le dice tal cual que nadie más se llama así en las listas y que ese nombre es todo suyo.`
    ),
    highlight('Si apareces en el buscador, tienes tu historia.'),

    heading('Lo que la Story prefiere callar'),
    text(
      (f) =>
        `Con pocos datos es fácil decir tonterías. Hay ${f.int(tiedWith5.names)} nombres que aparecen exactamente cinco veces. Puestos en fila, van del ${f.int(tiedWith5.first)} al ${f.int(tiedWith5.last)}, y lo único que los separa es el orden alfabético. Decirle a alguien que su nombre es el ${f.int(tiedWith5.first)} sería darle un número que no significa nada. Por eso solo hablamos del puesto de un nombre a partir de quince apariciones.`
    ),
    text(
      () =>
        'También calla cuando no sabe si dos registros son la misma persona. En una lista puede aparecer «Aitor Goikoetxea Lasa» y, en otra del mismo colegio, «Aitor Goikoetxea» a secas. Podría ser él. Podría ser otro. En ese caso la Story no lo decide. Pregunta «¿Eres también Aitor Goikoetxea?» y solo suma ese año si le dices que sí.'
    ),
    text(
      (f) =>
        `Hay un límite que no podemos saltar. En ${f.int(figures.ambiguous)} participaciones, el ${f.percent(figures.ambiguousPct)}, no hemos podido separar con seguridad el nombre de los apellidos. No salen en el buscador y tampoco tienen historia. En otro artículo contamos [cómo distinguimos un nombre de un apellido](${namesArticle}).`
    ),

    heading('Una tarjeta para compartir, si quieres'),
    text(
      (f) =>
        `Al final puedes elegir entre ${f.int(figures.cards.min)} o ${f.int(figures.cards.max)} tarjetas con tus datos, para guardarlas o compartirlas. La imagen se crea en tu propio navegador y no se envía a Tamborradata. Tampoco guardamos la historia, que se prepara cada vez que alguien la abre.`
    ),
    text(
      () =>
        'Hay una versión anónima, que enseña como mucho dos de estos tres datos, el nombre, el primer apellido y el colegio. Si la tarjeta es de otra persona, piénsalo antes de publicarla, sobre todo si es menor.'
    ),
    text(
      () =>
        'La idea de resumir datos personales en pantallas breves y una imagen final recuerda a Spotify Wrapped, y en él nos inspiramos. Tamborradata no tiene relación con Spotify. La diferencia es que aquí no se repasa el último año, sino un día de tambores que quizá quede muy atrás.'
    ),

    heading('Cómo ver la tuya'),
    text(
      () =>
        'Entra en el [buscador de participantes](/search-participants), escribe el nombre y los dos apellidos, elige el colegio y pulsa «Ver tu historia». No hace falta registrarse.'
    ),
    text(
      () =>
        'Aitor Goikoetxea Lasa no va a encontrar nada, porque nunca existió. Tú, si saliste en alguna de estas ediciones, puede que tengas una línea esperándote.'
    ),
  ],
  action: 'Buscar mi historia',
  data: {
    heading: 'La historia en datos',
    name: {
      lede: (f) =>
        `**De ${f.int(aitor.y2008)} participantes llamados Aitor en 2008 a ${f.int(aitor.y2026)} en 2026.** Cuántos hubo en cada edición (no hay datos de 2009, 2010 ni 2021, la de 2012 está incompleta, y en la de 2022 hubo colegios que no salieron por la covid).`,
      label: 'Participantes llamados Aitor',
    },
    steps: {
      lede: '**De la búsqueda a la tarjeta, en cinco pasos.** Esto es lo que ocurre cuando alguien abre su historia.',
      items: [
        {
          title: 'Encontrar la línea',
          description:
            'El buscador localiza los registros de esa persona en su colegio. Si hay uno dudoso, le pregunta.',
        },
        {
          title: 'Ponerla junto a las demás',
          description:
            'Se cruza con las estadísticas ya publicadas de nombres, apellidos y colegios de todas las ediciones.',
        },
        {
          title: 'Elegir qué contar',
          description:
            'Se buscan los rasgos más llamativos y se descarta lo que, con tan pocos datos, no significaría nada.',
        },
        {
          title: 'Montar las escenas',
          description: 'Cada dato encuentra su frase, su dibujo y, a veces, una pregunta.',
        },
        {
          title: 'Dibujar la tarjeta',
          description: 'El navegador crea la imagen con los datos de la historia.',
        },
      ],
    },
    answers: {
      lede: '**Seis maneras de responder.** Cada historia usa solo algunas.',
      items: [
        'Deslizar hasta un número',
        'Elegir una opción',
        'Elegir un año',
        'Dibujar una línea',
        'Enfrentar dos apellidos',
        'Golpear el tambor',
      ],
    },
    scenes: {
      lede: (f) =>
        `**La mayoría de las historias tiene entre 13 y 16 escenas y ninguna baja de ${f.int(stories.shortest)}.** Cuántas de las ${f.int(stories.total)} historias posibles hay según su número de escenas, sin contar las preguntas ni las tarjetas.`,
    },
    rare: {
      lede: (f) =>
        `**Con un nombre y unos apellidos poco comunes, la historia más corta tiene ${f.int(figures.rareEverything.shortest)} escenas.** Poco común es lo que aparece menos de quince veces en todas las ediciones.`,
      columns: ['Historias', 'Cuántas', 'La más corta'],
      all: 'Todas',
      uniqueName: 'Nombre único',
      everything: 'Nombre y apellidos poco comunes',
    },
    ties: {
      lede: () =>
        '**Cuantas menos veces sale un nombre, más empates hay.** Cuántos nombres aparecen exactamente cinco veces y cuántos, quince.',
      times: (count) => `Aparecen ${count} veces`,
      names: (count) => `${count} nombres`,
    },
  },
  used: {
    heading: 'Datos utilizados',
    blocks: [
      (f) =>
        `**Qué datos.** Participaciones de ${f.int(figures.editions)} ediciones de la Tamborrada Infantil: 2008, 2011 a 2020 y 2022 a 2026. Consulta del 29 de diciembre de 2026, sobre las versiones publicadas el 13 de diciembre de 2026 (la de 2008, el 18 de octubre). Contamos [lo fiables que son y dónde fallan](${reliabilityArticle}) en otro artículo.`,
      (f) =>
        `**Qué es una historia en este recuento.** Cada combinación de nombre completo y colegio con el nombre identificado. Son ${f.int(stories.total)}. No equivalen a personas, porque alguien que cambió de colegio, o cuyo nombre se escribió de dos maneras, cuenta más de una vez.`,
      () =>
        '**Cómo hemos contado las escenas.** Aplicando las reglas de la Story a todas las combinaciones, no abriéndolas una a una. Las más cortas, las de siete escenas, juntan un nombre único con tres o más palabras en los apellidos. Como no es seguro separarlos, la Story no habla de ellos.',
      () =>
        '**Límites.** La Story solo conoce lo que dicen las listas. Que un nombre se estrene en ellas no significa que nadie lo llevara antes en Donostia, y que falte un año no demuestra que esa persona no saliera.',
      () =>
        '**Privacidad.** Aitor Goikoetxea Lasa es un nombre inventado. Las cifras de este artículo son agregadas y no describen a ningún participante concreto.',
    ],
  },
};

const texts: ArticleTexts = {
  title: 'Cómo una línea en una lista se convierte en tu historia',
  description:
    'Tamborradata Story es el resumen interactivo de tu paso por la Tamborrada Infantil de Donostia. Qué es, cómo está hecho y qué cuenta cuando nadie más se llama como tú.',
  category: 'Cómo se hace',
  readTime: '7 min',
  articleContent: buildArticleContent('es', copy),
};

export default texts;
