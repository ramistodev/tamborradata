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
    text: 'Toca un punto para ver cuántos {name} hubo ese año.',
    detail:
      '{count, plural, =0 {Nadie se llamaba así} one {# participante} other {# participantes}}',
    partialDetail:
      '{count, plural, =0 {Nadie se llamaba así} one {# participante} other {# participantes}}. Edición con datos incompletos',
    peak: 'Nunca fue tan común llamarse {name} como en {year}, con el {share} de los participantes.',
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
    versusText: 'Piensa en todos los años y en todos los colegios.',
    versusCorrect: '¡Has acertado!',
    versusWrong: 'Es {surname}',
    winner: '{surname} aparece más veces',
    winnerText:
      'Desde {from}, {winner} ha salido {most, number, grouped} veces y {loser}, {least, plural, one {una vez} other {{least, number, grouped} veces}}.',
    tie: 'Tus apellidos aparecen las mismas veces',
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
    tieText: 'Ninguno de los dos le gana al otro.',
    countText: 'Muy poca gente puede decir que se apellida así.',
  },
  nameTotal: {
    title:
      '{count, plural, one {vez ha salido el nombre {name} desde {from}} other {veces ha salido el nombre {name} desde {from}}}',
    distinct: 'Y eso que hay {total, number, grouped} nombres distintos.',
    overall: 'Sumando todas las ediciones, es el {rank} que más se repite.',
    rare: 'No todo el mundo puede decir que se llama así.',
    only: 'Nadie más se llama así en las listas. Este nombre es todo tuyo.',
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
    regular: 'Suele salir',
    occasional: 'Ha salido pocas veces',
    absent: 'Nunca ha salido',
    first: 'Tu colegio es la casa de {name}',
    firstText: 'En ningún otro ha salido más veces tu nombre.',
    second: 'Tu colegio es territorio {name}',
    secondText: 'Solo en {school} ha salido más veces tu nombre.',
    third: 'Tu colegio está en el podio de {name}',
    thirdText: 'Solo hay dos en los que tu nombre ha salido más veces.',
    lower: 'Tu colegio, puesto {rank} en {name}',
    lowerText: 'Tu nombre se ha oído en {total} colegios, y el tuyo es uno de ellos.',
  },
  traits: {
    surnamePeak: '{year} fue el gran año de {surname}',
    surnamePeakText: 'Nunca habéis sido tantos, {count}. Y tú estabas ahí.',
    schoolSurname: '{surname} es cosa de tu colegio',
    schoolSurnameText: 'Ese apellido solo se ha oído con {school}.',
    perennial: '{names} nunca {count, plural, one {falla} other {fallan}}',
    perennialText:
      '{count, plural, one {Ha salido} other {Han salido}} en las {total} ediciones que conocemos. Muy pocos pueden decir lo mismo.',
    nameDebut: 'Contigo se estrenó el nombre {name}',
    surnameDebut: 'Contigo se estrenó el apellido {surname}',
    debutText:
      '{count, plural, one {Nadie lo había llevado en nuestras listas hasta que saliste en {year}.} other {Nadie lo había llevado en nuestras listas hasta {year}. Ese año lo estrenasteis {count}.}}',
    onlySurname: 'Nadie más se apellida {surname}',
    onlySurnameText:
      'Entre {total, number, grouped} apellidos distintos, este solo lo has llevado tú.',
    schoolUp: 'Tu colegio ha crecido un {change} desde que saliste',
    schoolDown: 'Viviste los años grandes de tu colegio',
    schoolText: 'En {from} salieron {previous} con {school}. En {to} fueron {current}.',
  },
  extras: {
    initial: 'La {letter} es la inicial número {rank}',
    nameInitial:
      '{count, plural, one {En {year} un solo nombre empezaba por {letter}, y era el tuyo.} other {En {year}, {count, number, grouped} nombres empezaban por {letter}, y uno era el tuyo.}}',
    surnameInitial:
      '{count, plural, one {En {year} un solo apellido empezaba por {letter}, y era el tuyo.} other {En {year}, {count, number, grouped} apellidos empezaban por {letter}, y uno era el tuyo.}}',
    schoolSize: 'Tu colegio fue el número {rank} en participantes',
    schoolSizeText:
      '{count, plural, one {En {year} saliste sin nadie más de tu colegio.} other {En {year} salisteis {count, number, grouped}.}}',
  },
  card: {
    position: 'Puesto',
    times: '{count, plural, one {Una vez} other {{count, number, grouped} veces}}',
    timesAndRank: '{count, number, grouped} veces, puesto {rank}',
    crowd:
      '{count, plural, one {Nadie más se llamaba {name} en {school}} other {En {school} éramos {count, number, grouped} {name}}}',
    bestEdition: 'El año más {name}',
    schoolsReached: 'Colegios en los que ha salido',
    total: '{name} en total',
    best: 'Su mejor año fue {year}, con {count}',
    most: 'Como mucho, {count} en una edición',
    editionsWith: 'Ediciones con algún {name}',
    editions: '{count} ediciones',
    myYears: 'Salí en {years}',
    myEditions: 'Salí en {count} ediciones entre {first} y {last}',
    nameIn: '{name} en {year}',
    positionIn: 'Puesto en {year}',
    mySchool: 'Mi colegio es el número {position} en {name}',
    mySchoolFirst: 'Ningún colegio ha tenido más {name} que el mío',
    inMySchool: '{name} en mi colegio',
    mySchoolEdition:
      '{count, plural, one {En {year} salimos {total, number, grouped} con {school}, y nadie más se llamaba {name}} other {En {year} salimos {total, number, grouped} con {school}, y {count, number, grouped} éramos {name}}}',
    iAm: 'Soy {name} {surname}',
    iAmBoth: 'Soy {name} {first} {second}',
    soundedMine:
      '{count, number, grouped} veces ha sonado {name}, y {mine, plural, one {una es mía} other {# son mías}}',
    onlyMine:
      '{count, plural, one {{name} ha sonado una vez, y es la mía} other {{name} ha sonado # veces, y todas son mías}}',
    participants: 'Participantes en {year}',
    positionOf: 'Puesto de {name}',
    positionInMySchool: 'Puesto de {name} en mi colegio',
    editionsInMySchool: 'Años con {name} en mi colegio',
    inMyEdition: '{count, number, grouped} en {year}',
    inMyEditions: '{count, number, grouped} veces en mis {editions} ediciones',
    fromMySchool: 'Eran de mi colegio',
    mySchoolIn: 'Con mi colegio en {year}',
    distinctNames: 'Nombres distintos en total',
    weWere:
      '{count, plural, one {En {year} nadie más se llamaba {name}} other {En {year} éramos {count, number, grouped} {name}}}',
    iWasThere: 'En {year} salimos {total, number, grouped} y yo estaba ahí',
  },
};

export default es;
