import type search from '../es/search';

export default {
  title: 'Search participants',
  metadata: {
    title: "Search Children's Tamborrada Participants in Donostia",
    description:
      "Search participants of the Children's Tamborrada of Donostia by name and school, see which years they took part ({startYear}-{endYear}) and open their Story to share it.",
    descriptionFallback:
      "Search participants of the Children's Tamborrada of Donostia by name and school, see which years they took part and open their Story to share it.",
  },
  hero: {
    titleLine1: 'Search for a participant',
    titleLine2: "of the Children's <accent>Tamborrada</accent>",
    description:
      "Type the first name and both surnames, choose the school and find out in which years they took part in the Children's Tamborrada of Donostia. Each year links to its original source.",
    about:
      "This search tool covers the participants of the Children's Tamborrada of Donostia, the yearly parade of child drummers and cantineras. It shows in which years a person appears at the chosen school and links to the original source of each year.",
  },
  form: {
    ariaLabel: 'Participant search',
    hint: 'All fields are required: type at least three words (first name and two surnames) and choose a school.',
    name: {
      placeholder: 'First name and two surnames',
      ariaLabel: 'First name and two surnames',
    },
    school: {
      placeholder: 'School',
      ariaLabel: 'School',
      searchPlaceholder: 'Search school...',
      searchAriaLabel: 'Search school',
      empty: 'No school matches',
      resultsCount:
        '{count, plural, =0 {No school matches} one {# school found} other {# schools found}}',
    },
    submit: 'Search',
  },
  results: {
    grouping:
      'We group years by the same full name and school. We cannot confirm that they are always the same person.',
    title: 'Search results',
    loading: 'Searching…',
    announce:
      'Search complete: {records, plural, one {# matching record} other {# matching records}} and {participations, plural, one {# participation} other {# participations}} for “{participant}” at {school}.',
    summary: {
      records: '{count, plural, one {# matching record} other {# matching records}}',
      participations: '{count, plural, one {# participation} other {# participations}}',
      query: '“{participant}” · {school}',
      clear: 'Clear search',
    },
    card: {
      exact: 'Exact match',
      compatible: 'Compatible match',
      count: '{count, plural, one {# participation} other {# participations}}',
    },
    row: {
      viewSource: 'View source',
      viewSourceAriaLabel: 'View source for {year} at {host}, opens in a new tab',
      noSource: 'No source',
    },
  },
  story: {
    banner: {
      first: 'See your',
      second: 'story',
      text: 'Your time at the Tamborrada, told with data.',
    },
    label: 'Your story in the Children’s Tamborrada',
    loading: 'Getting your story ready…',
    notReady: 'Your story is not ready yet. Come back when we publish the data of your edition.',
    error: 'The story could not be prepared. Please try again.',
    rateLimited: 'You have made many requests in a short time. Wait a little and try again.',
    retry: 'Try again',
    close: 'Close',
    progress: 'Story progress',
    next: 'Continue',
    back: 'Previous scene',
    skip: 'Skip',
    restart: 'Start again',
    check: 'Check',
    yourAnswer: 'Your answer',
    hints: {
      tap: 'Tap here',
      slide: 'Slide',
      draw: 'Draw here',
      choose: 'Pick one',
    },
    hit: 'Hit the drum',
    hits: '{count, plural, one {# hit} other {# hits}}',
    undo: 'Remove one',
    yourLine: 'Your drawing',
    realLine: 'What really happened',
    noData: 'No data',
    partial: 'Incomplete data',
    mine: 'You took part',
    possible: {
      title: 'Are you {name} too?',
      text: 'Someone with that name took part with your school in {years}, without a second surname. If it was you, we will add it to your story.',
      yes: 'Yes, that’s me',
      no: 'No, that’s not me',
    },
    opening: {
      total:
        'participations in the Children’s Tamborrada between {from} and {to}. Each dot is one.',
      mine: '{count, plural, =1 {One is yours} =2 {Two are yours} =3 {Three are yours} other {# are yours}}',
      tap: 'Tap',
      waiting: 'Just a moment…',
    },
    card: {
      title: 'Choose your card',
      text: 'Each one shows something different. Pick one to save it or share it.',
      anonymous: 'Make the card anonymous',
      download: 'Download',
      share: 'Share',
      choose: 'What do you want to do with your card?',
      save: 'Save',
      hold: 'Hold your finger on the image to save it to your photos or share it.',
      failed: 'The card could not be prepared. Try again.',
      name: 'Your name at the Tamborrada',
      evolution: 'Your years',
      schools: 'Your school among the rest',
      surnames: 'Your surnames',
      edition: 'Your school in a year of yours',
      school: 'Your name at your school',
      complete: 'Everything together',
    },
  },
  status: {
    prompt: {
      title: 'Enter first name, surnames and school',
      description:
        'Type the full name as you know it. It does not have to match the record word for word, and accents do not matter. Then choose the school.',
    },
    noResults: {
      title: 'We found no matches',
      description:
        'There is no record matching that name at this school. Check that it is spelled correctly or try another school.',
    },
    error: {
      title: 'The search could not be completed',
      description: 'An error occurred or the request took too long. Please try again.',
      retry: 'Try again',
    },
    schoolsUnavailable: {
      title: 'The search is unavailable',
      description:
        'Searching for participants is not possible at the moment because the search is having a temporary problem. The rest of the page keeps working as usual, so you can keep exploring and try again in a little while.',
      retry: 'Try again',
      retrying: 'Trying again…',
    },
    rateLimited: {
      title: 'Too many searches in a row',
      description:
        'You have made many searches in a short time. Please try again {minutes, plural, one {in # minute} other {in # minutes}}.',
      countdown:
        'You have made many searches in a short time. You can search again in {minutes, plural, =0 {{seconds} s} other {{minutes} min {seconds} s}}.',
      ready: 'You can search again now.',
      retry: 'Try again',
    },
  },
  overview: {
    title: 'Data available in the search',
    summary:
      'Participations recorded across {editionsCount, plural, one {<highlight>#</highlight> edition} other {<highlight>#</highlight> editions}} and {schoolsCount, plural, one {<highlight>#</highlight> distinct school} other {<highlight>#</highlight> distinct schools}}. This is everything you can find in the search.',
  },
  timeline: {
    ariaLabel: 'Editions from {startYear} to {endYear}',
    gapsCount: '{count, plural, one {# year without data} other {# years without data}}',
    gapsCaption: 'Gaps: {years}',
    missingYear: '{year}: no data',
    missingRange: '{from}–{to}: no data',
  },
  topStats: {
    name: 'Most repeated first name',
    surname: 'Most repeated surname',
    school: 'School with the most participations',
    count: '{count, plural, one {# participation} other {# participations}}',
  },
  structuredData: {
    home: 'Home',
    keywords:
      "search Children's Tamborrada participants, Tamborradata Story, personal Tamborrada recap, participation history, Children's Tamborrada Donostia, drummers and cantineras, participation by school, Diario Vasco",
    appName: "Children's Tamborrada participant search",
    appDescription:
      "Web tool to search participants of the Children's Tamborrada of Donostia by name and school and check in which years they took part. Editions from {startYear} to {endYear}. It includes Tamborradata Story, an interactive recap of each participant in the style of Spotify Wrapped, with a card to share.",
    appDescriptionFallback:
      "Web tool to search participants of the Children's Tamborrada of Donostia by name and school and check in which years they took part. It includes Tamborradata Story, an interactive recap of each participant in the style of Spotify Wrapped, with a card to share.",
  },
  faq: {
    kicker: 'Frequently asked questions',
    title: 'Frequently asked questions',
    items: {
      scope: {
        question: "What can I look up in the Children's Tamborrada search?",
        answer:
          "You can check in which editions of the Children's Tamborrada of Donostia a person appears over the years. Each result shows the name as it was published, the school, the years of participation and a link to the source where that participation was obtained.",
      },
      story: {
        question: 'What is Tamborradata Story?',
        answer:
          "It is an interactive recap of a person's time in the Children's Tamborrada of Donostia, in the style of Spotify Wrapped. Search for their name, press “See your story” and find out in which years they took part and how often their first name and surnames are repeated. At the end you can save or share a card with their data. It is free and you do not need to sign up.",
      },
      requirements: {
        question: 'What do I need to search for someone?',
        answer:
          'Type at least three words (for example, the first name and both surnames) and choose the school. Capital letters and accents do not matter. If the person has two first names, you can leave out the second one. The school helps to tell apart people with the same name.',
      },
      matchTypes: {
        question: 'What do “exact match” and “compatible match” mean?',
        answer:
          '“Exact” means that the name you typed matches the registered one word for word. “Compatible” means that what you typed fits a record that has more or less information: for example, a second first name that you did not type or a single surname. We cannot guarantee that a compatible result is the same person, so it is worth checking the year and the source.',
      },
      multipleResults: {
        question: 'Why do I get several results for the same search?',
        answer:
          'Each different form in which a name appears in the sources is a result. For example, a person may be published one year with a second first name and another year without it, or with a single surname. Within each result, all the years in which that form of the name appears at that school are grouped together. It is a grouping by registered name, not a verified identification: two different people with the same name and school in different years would appear together, so it is worth checking the sources.',
      },
      years: {
        question: 'Which years is there data for?',
        answer:
          'There is data for {editionsCount, plural, one {# edition} other {# editions}}, between {startYear} and {endYear}.{hasGaps, select, yes { There is no data for {missingYears}.} other {}}',
      },
      yearsFallback: {
        question: 'Which years is there data for?',
        answer:
          "There is data for several editions of the Children's Tamborrada of Donostia, but we cannot show the exact range of years right now. You can search as usual and come back later to check it.",
      },
      sources: {
        question: 'Where does the data come from, and is it official?',
        answer:
          "The names come from the pages that Diario Vasco dedicates to the children's companies of the Tamborrada; for the oldest editions, archived copies of those pages on the Internet Archive are read. It is not an official register: the lists are processed so that they can be searched and may contain errors, both from the source and from the processing. That is why each result links to its source.",
      },
      notFound: {
        question: 'Why does the person I am looking for not appear?',
        answer:
          'The most common causes are that the chosen school is not the right one, that the name is written differently in the source, or that the person took part in an edition for which there is no data. Also, a very small number of records (less than 1%) could not be split into first name and surnames and cannot be found. Try changing the school, leaving out the second first name or typing another variant of the surname.',
      },
    },
  },
} satisfies typeof search;
