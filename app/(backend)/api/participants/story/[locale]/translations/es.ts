const es = {
  intro: {
    title: 'Hola, {name}',
    text: 'Esta es la historia de tu nombre.',
  },
  editions: {
    title: 'Saliste con {school}',
    text: '{count, plural, one {Tu edición está marcada} other {Tus ediciones están marcadas}} entre las {total} con datos desde {from}.',
    shown: 'Se ven {shown} de {total} ediciones.',
  },
  nameRank: {
    question: '¿En qué puesto quedó el nombre {name} en {year}?',
    questionText:
      'Ese año, {count, number, grouped} participantes se llamaban {name}. El puesto 1 es para el nombre más repetido.',
    correct: '¡Muy bien! Era el puesto {rank}',
    almost: '¡Casi! Era el puesto {rank}',
    wrong: 'Era el puesto {rank}',
    title: '{name}, puesto {rank}',
    text: 'Así quedó tu nombre en {year}.',
  },
  nameCount: {
    title:
      '{count, plural, one {participante se llamaba {name}} other {participantes se llamaban {name}}}',
    text: 'Fue en {year}, entre {total, number, grouped} participaciones.',
  },
  nameChange: {
    up: 'Tu nombre subió al puesto {rank}',
    down: 'Tu nombre cayó al puesto {rank}',
    equal: 'Tu nombre repitió puesto',
    shareUp:
      'En {from}, el {previous} de los participantes se llamaban {name}. En {to} fueron el {current}, un {change} más.',
    shareDown:
      'En {from}, el {previous} de los participantes se llamaban {name}. En {to} fueron el {current}, un {change} menos.',
    shareEqual: 'El porcentaje de participantes llamados {name} fue el mismo en {from} y en {to}.',
  },
  nameEvolution: {
    question: '¿En qué año fue más común el nombre {name}?',
    timeline:
      'Elige el año, entre {from} y {to}, con mayor porcentaje de participantes llamados {name}.',
    draw: 'Dibuja lo común que fue cada año, entre {from} y {to}. Tu respuesta es el año del punto más alto.',
    correct: '¡Eso es! Fue en {year}',
    wrong: 'Fue en {year}',
    title: 'Así ha sonado tu nombre',
    text: 'Cuanto más alto está el punto, más común era llamarse {name} ese año. Toca uno para ver su dato.',
    detail:
      '{count, plural, =0 {Nadie se llamaba así} one {# participante} other {# participantes}}',
    partialDetail:
      '{count, plural, =0 {Nadie se llamaba así} one {# participante} other {# participantes}}. Edición con datos incompletos',
    peak: 'Nunca fue tan común llamarse {name} como en {year}, con el {share} de los participantes. Toca un punto para ver su dato.',
  },
  school: {
    taps: '¿Cuántos participantes de tu colegio se llamaban {name} en {year}?',
    tapsText: 'Golpea el tambor una vez por cada uno de {school}. Tú también cuentas.',
    tapsCorrect: '¡Exacto! Fueron {count}',
    tapsWrong: 'Fueron {count}',
    trend: 'En tu colegio, ¿hubo más participantes llamados {name} en {to} que en {from}?',
    trendText: 'Hablamos solo de {school}.',
    more: 'Sí, hubo más',
    same: 'No, hubo los mismos',
    less: 'No, hubo menos',
    correct: '¡Has acertado!',
    wrong: 'No has acertado',
    up: 'En {to} hubo más participantes llamados {name}',
    down: 'En {to} hubo menos participantes llamados {name}',
    equal: 'En {to} hubo los mismos participantes llamados {name}',
    changeText:
      'En {school} hubo {previous, plural, one {una persona llamada} other {# personas llamadas}} {name} en {from} y {current} en {to}.',
    dots: '{count, plural, one {Una sola persona se llamaba {name}} other {# participantes se llamaban {name}}}',
    dotsText:
      'Cada punto es una de las {total, number, grouped} personas que salieron con {school} en {year}. {count, plural, one {El azul eres tú.} other {Uno de los azules eres tú.}}',
    position: '{label}, puesto {rank} en tu colegio',
    count:
      '{count, plural, one {vez ha salido {label} en tu colegio} other {veces ha salido {label} en tu colegio}}',
    other: '{surname} ha salido {count, plural, one {una vez} other {# veces}}.',
    timesAlways:
      'Ha salido {count, number, grouped} veces en {school} y no ha faltado en ninguna edición.',
    times:
      'Ha salido {count, number, grouped} veces en {school}, repartidas en {editions} de sus {total} ediciones.',
    always: 'No ha faltado en ninguna edición de {school}.',
    some: '{editions, plural, one {Fue en una sola de las {total} ediciones que tenemos de {school}.} other {Fue en {editions} de las {total} ediciones que tenemos de {school}.}}',
    onlyEdition: 'Solo tenemos datos de una edición de {school}.',
  },
  surnames: {
    versus: '¿Cuál de tus dos apellidos se repite más?',
    versusText: 'Contamos todas las ediciones y todos los colegios.',
    versusCorrect: '¡Has acertado!',
    versusWrong: 'Es {surname}',
    winner: '{surname} aparece más veces',
    winnerText:
      'Desde {from}, {winner} ha salido {most, number, grouped} veces y {loser}, {least, plural, one {una vez} other {{least, number, grouped} veces}}.',
    tie: 'Tus apellidos aparecen las mismas veces',
    totalText: 'Contando todas las ediciones.',
    rankCorrect: '¡Muy bien! Era el puesto {rank}',
    rankAlmost: '¡Casi! Era el puesto {rank}',
    rankWrong: 'Era el puesto {rank}',
    rankTitle: '{surname}, puesto {rank}',
    count: '{count, plural, one {vez aparece {surname}} other {veces aparece {surname}}}',
    rank: '¿En qué puesto está el apellido {surname}?',
    rankText:
      'Sumando todas las ediciones, ha salido {count, number, grouped} veces. El puesto 1 es para el apellido más repetido.',
    rankDetail:
      'Hay {total, number, grouped} apellidos distintos en las listas y {surname} es el {rank} que más se repite.',
    rankOther: '{surname} es el {rank}.',
  },
  nameTotal: {
    title:
      '{count, plural, one {vez ha salido el nombre {name} desde {from}} other {veces ha salido el nombre {name} desde {from}}}',
    distinct: 'En las listas hay {total, number, grouped} nombres distintos.',
    overall: 'Sumando todas las ediciones, es el {rank} que más se repite.',
    rare: '{count, plural, one {Es la única vez, y fue la tuya.} other {No es un nombre habitual en las listas.}}',
  },
  schools: {
    question: '¿En cuántos colegios ha salido alguna vez el nombre {name}?',
    questionText: 'Desde {from} han participado {total} colegios.',
    correct: '¡Muy bien! Ha salido en {count}',
    almost: '¡Casi! Ha salido en {count}',
    wrong: 'Ha salido en {count}',
    common: '{label} suele salir en {regular} de los {total} colegios',
    uncommon: '{label} ha salido en {present} colegios, pero solo suele salir en {regular}',
    never: '{label} ha salido en {present} colegios, pero en ninguno suele salir',
    onlyMine: '{label} solo ha salido en tu colegio',
    regularText:
      'Suele salir en un colegio cuando ha aparecido la mitad de los años o más. Solo lo decimos si tenemos al menos tres años de ese colegio.',
    regular: 'Suele salir',
    occasional: 'Ha salido pocas veces',
    absent: 'Nunca ha salido',
    top: '{school} es donde más ha salido {name}',
    topText:
      'El tuyo está en el puesto {rank}. Los colegios grandes tienen ventaja, porque contamos todas las veces que ha salido.',
    topMine: 'Tu colegio es donde más ha salido {name}',
    topMineText:
      'Los colegios grandes tienen ventaja, porque contamos todas las veces que ha salido.',
    sameRule: 'Contamos igual que con tu nombre, la mitad de los años o más.',
  },
  card: {
    position: 'Puesto',
    times: '{count, plural, one {Una vez} other {{count, number, grouped} veces}}',
    timesAndRank: '{count, number, grouped} veces, puesto {rank}',
    crowd:
      '{count, plural, one {Nadie más se llamaba {name} en {school}} other {En {school} éramos {count, number, grouped} {name}}}',
    crowdNote:
      'Cada punto es una de las {total, number, grouped} personas que salimos con el colegio en una misma edición.',
    bestEdition: 'El año más {name}',
    schoolsReached: 'Colegios en los que ha salido',
    peakNote: 'Cuanto más alta la línea, más común era llamarse {name}.',
    total: '{name} en total',
    best: 'Su mejor año fue {year}, con {count}',
    most: 'Como mucho, {count} en una edición',
    participants: 'Participantes',
    editionsWith: 'Ediciones con algún {name}',
    positions: 'Nuestros puestos entre los que más se repiten.',
    editions: '{count} ediciones',
    myYears: 'Salí en {years}',
    myEditions: 'Salí en {count} ediciones entre {first} y {last}',
    nameIn: '{name} en {year}',
    positionIn: 'Puesto en {year}',
    mySchool: 'Mi colegio es el número {position} en {name}',
    mySchoolFirst: 'Ningún colegio ha tenido más {name} que el mío',
    schoolsNote: 'En cada tambor, cuántas veces ha salido {name} con ese colegio.',
    inMySchool: '{name} en mi colegio',
    mySchoolEdition:
      '{count, plural, one {En {year} salimos {total, number, grouped} con {school}, y nadie más se llamaba {name}} other {En {year} salimos {total, number, grouped} con {school}, y {count, number, grouped} éramos {name}}}',
    editionNote: 'Cada punto es un participante. En blanco, mi colegio. En amarillo, sus {name}.',
    iAm: 'Soy {name} {surname}',
    iAmBoth: 'Soy {name}, {first} y {second}',
    barsNote: 'Cada barra es una edición. En amarillo, mis años.',
    soundedMine:
      '{count, number, grouped} veces ha sonado {name}, y {mine, plural, one {una es mía} other {# son mías}}',
    onlyMine:
      '{count, plural, one {{name} ha sonado una vez, y es la mía} other {{name} ha sonado # veces, y todas son mías}}',
    drumNote: 'Cada baqueta es una edición. Las amarillas son las mías.',
  },
};

export default es;
