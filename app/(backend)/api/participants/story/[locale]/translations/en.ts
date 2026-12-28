import type { StoryMessages } from './index';

export default {
  intro: {
    title: 'Hello, {name}',
    text: 'This is the story of your name.',
  },
  editions: {
    title: 'You took part with {school}',
    text: '{count, plural, one {Your edition is} other {Your editions are}} marked among the {total} with data since {from}.',
    shown: 'Showing {shown} of {total} editions.',
  },
  nameRank: {
    question: 'What position did the name {name} reach in {year}?',
    questionText:
      'That year, {count, number, grouped} participants were called {name}. Number 1 is the most repeated name.',
    correct: 'Well done! It was number {rank}',
    almost: 'Almost! It was number {rank}',
    wrong: 'It was number {rank}',
    title: '{name}, number {rank}',
    text: 'This is where your name stood in {year}.',
  },
  nameCount: {
    title:
      '{count, plural, one {participant was called {name}} other {participants were called {name}}}',
    text: 'It was in {year}, among {total, number, grouped} participations.',
  },
  nameChange: {
    up: 'Your name rose to number {rank}',
    down: 'Your name fell to number {rank}',
    equal: 'Your name kept its position',
    shareUp:
      'In {from}, {previous} of the participants were called {name}. In {to} it was {current}, a rise of {change}.',
    shareDown:
      'In {from}, {previous} of the participants were called {name}. In {to} it was {current}, a drop of {change}.',
    shareEqual: 'The percentage of participants called {name} was the same in {from} and in {to}.',
  },
  nameEvolution: {
    question: 'In which year was the name {name} most common?',
    timeline:
      'Pick the year, between {from} and {to}, with the highest percentage of participants called {name}.',
    draw: 'Draw how common it was each year, between {from} and {to}. Your answer is the year of the highest point.',
    correct: 'That’s it! It was in {year}',
    wrong: 'It was in {year}',
    title: 'This is how your name has sounded',
    text: 'The higher the point, the more common the name {name} was that year. Tap one to see its figures.',
    detail:
      '{count, plural, =0 {Nobody was called that} one {# participant} other {# participants}}',
    partialDetail:
      '{count, plural, =0 {Nobody was called that} one {# participant} other {# participants}}. Edition with incomplete data',
    peak: 'The name {name} was never as common as in {year}, with {share} of the participants. Tap a point to see its figures.',
  },
  school: {
    taps: 'How many participants from your school were called {name} in {year}?',
    tapsText: 'Hit the drum once for each of them at {school}. You count too.',
    tapsCorrect: 'Exactly! There were {count}',
    tapsWrong: 'There were {count}',
    trend: 'At your school, were there more participants called {name} in {to} than in {from}?',
    trendText: 'This is only about {school}.',
    more: 'Yes, there were more',
    same: 'No, just as many',
    less: 'No, there were fewer',
    correct: 'You got it!',
    wrong: 'That’s not it',
    up: 'In {to} there were more participants called {name}',
    down: 'In {to} there were fewer participants called {name}',
    equal: 'In {to} there were just as many participants called {name}',
    changeText:
      'At {school} there {previous, plural, one {was one person} other {were # people}} called {name} in {from} and {current} in {to}.',
    dots: '{count, plural, one {Only one person was called {name}} other {# participants were called {name}}}',
    dotsText:
      'Each dot is one of the {total, number, grouped} people who took part with {school} in {year}. {count, plural, one {The blue one is you.} other {One of the blue ones is you.}}',
    position: '{label}, number {rank} at your school',
    count:
      '{count, plural, one {time {label} has appeared at your school} other {times {label} has appeared at your school}}',
    other: '{surname} has appeared {count, plural, one {once} other {# times}}.',
    timesAlways:
      'It has appeared {count, number, grouped} times at {school} and has not missed a single edition.',
    times:
      'It has appeared {count, number, grouped} times at {school}, spread over {editions} of its {total} editions.',
    always: 'It has not missed a single edition of {school}.',
    some: '{editions, plural, one {It was in only one of the {total} editions we have for {school}.} other {It was in {editions} of the {total} editions we have for {school}.}}',
    onlyEdition: 'We only have data for one edition of {school}.',
  },
  surnames: {
    versus: 'Which of your two surnames is more common?',
    versusText: 'All the editions and all the schools count.',
    versusCorrect: 'You got it!',
    versusWrong: 'It’s {surname}',
    winner: '{surname} appears more often',
    winnerText:
      'Since {from}, {winner} has appeared {most, number, grouped} times and {loser} {least, plural, one {once} other {{least, number, grouped} times}}.',
    tie: 'Your surnames appear equally often',
    totalText: 'Counting all the editions.',
    rankCorrect: 'Well done! It was number {rank}',
    rankAlmost: 'Almost! It was number {rank}',
    rankWrong: 'It was number {rank}',
    rankTitle: '{surname}, number {rank}',
    count: '{count, plural, one {time {surname} appears} other {times {surname} appears}}',
    rank: 'What position is the surname {surname} in?',
    rankText:
      'Adding up all the editions, it has appeared {count, number, grouped} times. Number 1 is the most repeated surname.',
    rankDetail:
      'There are {total, number, grouped} different surnames in the lists and {surname} is number {rank}.',
    rankOther: '{surname} is number {rank}.',
  },
  nameTotal: {
    title:
      '{count, plural, one {time the name {name} has appeared since {from}} other {times the name {name} has appeared since {from}}}',
    distinct: 'There are {total, number, grouped} different names in the lists.',
    overall: 'Adding up all the editions, it is number {rank}.',
    rare: '{count, plural, one {It is the only time, and it was yours.} other {It is not a common name in the lists.}}',
  },
  schools: {
    question: 'In how many schools has the name {name} ever appeared?',
    questionText: 'Since {from}, {total} schools have taken part.',
    correct: 'Well done! It has appeared in {count}',
    almost: 'Almost! It has appeared in {count}',
    wrong: 'It has appeared in {count}',
    common: '{label} usually appears in {regular} of the {total} schools',
    uncommon: '{label} has appeared in {present} schools, but it only usually appears in {regular}',
    never: '{label} has appeared in {present} schools, but it does not usually appear in any',
    onlyMine: '{label} has only appeared in your school',
    regularText:
      'A name usually appears in a school when it has been there half of the years or more. We only say it with at least three years of that school.',
    regular: 'Usually appears',
    occasional: 'Has appeared a few times',
    absent: 'Has never appeared',
    top: '{school} is where {name} has appeared the most',
    topText:
      'Yours is number {rank}. Big schools have an advantage, because we count every time it has appeared.',
    topMine: 'Your school is where {name} has appeared the most',
    topMineText: 'Big schools have an advantage, because we count every time it has appeared.',
    sameRule: 'We count the same way as with your name, half of the years or more.',
  },
  card: {
    position: 'Number',
    times: '{count, plural, one {Once} other {{count, number, grouped} times}}',
    timesAndRank: '{count, number, grouped} times, number {rank}',
    crowd:
      '{count, plural, one {Nobody else was called {name} at {school}} other {There were {count, number, grouped} of us called {name} at {school}}}',
    crowdNote:
      'Each dot is one of the {total, number, grouped} people who took part with the school in the same edition.',
    bestEdition: 'The most {name} year',
    schoolsReached: 'Schools it has appeared in',
    peakNote: 'The higher the line, the more common the name {name} was.',
    total: '{name} in total',
    best: 'Its best year was {year}, with {count}',
    most: 'At most, {count} in one edition',
    participants: 'Participants',
    editionsWith: 'Editions with a {name}',
    positions: 'Our positions among the most repeated ones.',
    editions: '{count} editions',
    myYears: 'I was there in {years}',
    myEditions: 'I was there in {count} editions between {first} and {last}',
    nameIn: '{name} in {year}',
    positionIn: 'Position in {year}',
    mySchool: 'My school is number {position} for {name}',
    mySchoolFirst: 'No school has had more {name} than mine',
    schoolsNote: 'In each drum, how many times {name} has appeared with that school.',
    inMySchool: '{name} at my school',
    mySchoolEdition:
      '{count, plural, one {In {year} there were {total, number, grouped} of us from {school}, and nobody else was called {name}} other {In {year} there were {total, number, grouped} of us from {school}, and {count, number, grouped} were called {name}}}',
    editionNote:
      'Each dot is a participant. In white, my school. In yellow, everyone called {name} in it.',
    iAm: 'I’m {name} {surname}',
    iAmBoth: 'I’m {name}, {first} and {second}',
    barsNote: 'Each bar is an edition. In yellow, my years.',
    soundedMine:
      '{name} has been heard {count, number, grouped} times, and {mine, plural, one {one is mine} other {# are mine}}',
    onlyMine:
      '{count, plural, one {{name} has been heard once, and it is mine} other {{name} has been heard # times, and all of them are mine}}',
    drumNote: 'Each stick is an edition. The yellow ones are mine.',
  },
} satisfies StoryMessages;
