/* =========================================
   UNLIVED 4.4 — HACKATHON DEMO
========================================= */

export const DEMO_SETTINGS = {
  explorationMode: "decision",

  decision:
    "Should I move abroad and start a new chapter, or build my future where I already belong?",

  firstOption:
    "Move abroad and build an independent life",

  secondOption:
    "Stay and develop my existing relationships and career",

  interests: "",

  horizonMonths: 60
};

/* =========================================
   DEMO PHOTOGRAPHS
========================================= */

const images = {
  north:
    "/demo-photos/fde54d0c57e60a95.jpg",

  home:
    "/demo-photos/e1e016bd4c5597fd.jpg",

  south:
    "/demo-photos/c36a45534a6569b4.jpg",

  coffee:
    "/demo-photos/872f4aade93350fe.jpg",

  desk:
    "/demo-photos/c106e73c4116555a.jpg",

  books:
    "/demo-photos/3ca07866df34affe.jpg",

  street:
    "/demo-photos/e9a281ec506d989d.jpg",

  dinner:
    "/demo-photos/1496fbf18c5d0559.jpg",

  art:
    "/demo-photos/fce76783c6d18552.jpg"
};

const DATE = "29 November 2031";

/* =========================================
   LIFE 01 — COPENHAGEN
========================================= */

const north = {
  id: "demo-north-2031",

  title: "A Northern Beginning",

  subtitle: "Copenhagen, Denmark",

  description:
    "You chose independence. Five years later, you have built a quiet life in a city that once felt unfamiliar.",

  detail:
    "A life shaped by independence, curiosity, and the slow process of finding belonging somewhere new.",

  image: images.north,

  tag: "THE INDEPENDENT LIFE",

  generated: true,

  archive: {
    location: "Copenhagen, Denmark",

    date: DATE,

    dayDate: DATE,

    localTime: "20:00",

    deviceTime: "20:00",

    description:
      "A small apartment, a bicycle by the entrance, a job you worked hard to earn. Some evenings feel wonderfully free. Others make you miss the people you left behind.",

    gallery: [
      {
        id: 1,
        title: "The city before work",
        date: "24 November 2031",
        image: images.north,
        description:
          "Five years ago, these streets were unfamiliar. Now you know which corners are sheltered from the wind."
      },
      {
        id: 2,
        title: "Saturday morning",
        date: "22 November 2031",
        image: images.coffee,
        description:
          "Coffee, a book, and absolutely no plans until noon."
      },
      {
        id: 3,
        title: "My little workspace",
        date: "19 November 2031",
        image: images.desk,
        description:
          "The desk where you finished your first independent project."
      },
      {
        id: 4,
        title: "A place to disappear",
        date: "16 November 2031",
        image: images.books,
        description:
          "The library has become your favourite place on difficult days."
      }
    ],

    messages: [
      {
        id: 1,
        person: "Emma",
        initials: "E",
        time: "18:42",
        messages: [
          {
            from: "them",
            text:
              "Are you still coming to dinner tomorrow?"
          },
          {
            from: "me",
            text:
              "Yes! I'll bring something."
          },
          {
            from: "them",
            text:
              "Just bring yourself. You work too much."
          },
          {
            from: "me",
            text:
              "Fair enough. See you tomorrow."
          }
        ]
      },
      {
        id: 2,
        person: "Marta",
        initials: "M",
        time: "16:15",
        messages: [
          {
            from: "them",
            text:
              "I walked past our old coffee place today."
          },
          {
            from: "me",
            text:
              "I miss that place so much."
          },
          {
            from: "them",
            text:
              "Come visit in December?"
          },
          {
            from: "me",
            text:
              "I'm looking at tickets already."
          }
        ]
      },
      {
        id: 3,
        person: "Jonas",
        initials: "J",
        time: "11:30",
        messages: [
          {
            from: "them",
            text:
              "The project was approved. Congratulations!"
          },
          {
            from: "me",
            text:
              "Finally. Thank you for believing in it."
          }
        ]
      }
    ],

    notes: [
      {
        id: 1,
        title: "Things I learned here",
        date: "25 November 2031",
        content:
          "Being independent does not mean doing everything alone.\n\nA familiar place can become unfamiliar, and an unfamiliar place can become home.\n\nI am still learning how to ask for help."
      },
      {
        id: 2,
        title: "December plans",
        date: "27 November 2031",
        content:
          "Book a ticket home.\nFinish the project.\nTake at least three days completely off.\nBuy a birthday present for Marta."
      },
      {
        id: 3,
        title: "An ordinary good day",
        date: "29 November 2031",
        content:
          "Nothing extraordinary happened today. I worked, bought groceries, walked home in the cold. Somehow, it felt like enough."
      }
    ],

    calendar: [
      {
        id: 1,
        day: 29,
        month: "Nov",
        title: "Project review",
        time: "10:00",
        type: "work"
      },
      {
        id: 2,
        day: 30,
        month: "Nov",
        title: "Dinner with Emma",
        time: "19:00",
        type: "personal"
      },
      {
        id: 3,
        day: 4,
        month: "Dec",
        title: "Evening language class",
        time: "18:00",
        type: "personal"
      },
      {
        id: 4,
        day: 19,
        month: "Dec",
        title: "Travel home",
        time: "08:30",
        type: "travel"
      }
    ],

    places: [
      {
        id: 1,
        name: "Home",
        detail:
          "A small apartment in Nørrebro.",
        image: images.home
      },
      {
        id: 2,
        name: "The neighbourhood café",
        detail:
          "Your usual Saturday morning coffee.",
        image: images.coffee
      },
      {
        id: 3,
        name: "The library",
        detail:
          "A quiet place to read and think.",
        image: images.books
      }
    ],

    day: [
      {
        time: "07:30",
        title: "A quiet morning",
        description:
          "Coffee before leaving for work."
      },
      {
        time: "10:00",
        title: "Project review",
        description:
          "The meeting went better than expected."
      },
      {
        time: "13:15",
        title: "Lunch break",
        description:
          "A short walk through the city."
      },
      {
        time: "17:30",
        title: "Back home",
        description:
          "Groceries, a warm shower, and music."
      },
      {
        time: "20:00",
        title: "A moment of reflection",
        description:
          "Thinking about the people you miss."
      }
    ],

    wallet: {
      currency: "DKK",
      balance: 12450,

      transactions: [
        {
          id: 1,
          title: "Neighbourhood café",
          amount: -42,
          date: DATE,
          category: "Food",
          receiptId: 1
        },
        {
          id: 2,
          title: "Monthly transport",
          amount: -510,
          date: "28 November 2031",
          category: "Transport"
        }
      ]
    },

    weather: {
      location: "Copenhagen",
      temperature: 5,
      condition: "Cloudy",
      high: 7,
      low: 2,
      humidity: 83,
      wind: 18
    },

    futurePackage: {
      title: "From the life you chose",

      date: DATE,

      letter:
        "Dear past me,\n\nMoving away did not solve everything. Some things followed me here. But I discovered that I could build a life from unfamiliar beginnings.\n\nI hope you never confuse fear with a reason not to try.\n\nWith love,\nYour possible future self",

      objects: [
        {
          id: 1,
          kind: "receipt",
          title: "A Saturday coffee",
          date: "29 November 2031",
          content:
            "NØRREBRO COFFEE\nFlat white — 42 DKK\nTOTAL: 42 DKK\nCARD PAYMENT",
          meaning:
            "A small ritual that makes an unfamiliar city feel like home.",
          links: [
            { tab: "places", id: 2 },
            { tab: "gallery", id: 2 }
          ]
        },
        {
          id: 2,
          kind: "ticket",
          title: "A journey home",
          date: "19 December 2031",
          content:
            "COPENHAGEN → KRAKÓW\nDeparture: 08:30\nPassenger: You",
          meaning:
            "Independence does not mean leaving everyone behind.",
          links: [
            { tab: "calendar", id: 4 },
            { tab: "messages", id: 2 }
          ]
        },
        {
          id: 3,
          kind: "physical",
          title: "The notebook",
          date: "25 November 2031",
          image: images.desk,
          meaning:
            "A record of things you learned while building this life.",
          links: [
            { tab: "notes", id: 1 }
          ]
        }
      ],

      polaroids: [
        {
          id: 1,
          title: "A city that became home",
          date: "24 November 2031",
          image: images.north,
          description:
            "The ordinary streets of your new life.",
          links: [
            { tab: "gallery", id: 1 }
          ]
        }
      ]
    }
  }
};

/* =========================================
   LIFE 02 — KRAKÓW
========================================= */

const home = {
  id: "demo-home-2031",

  title: "The Art of Staying",

  subtitle: "Kraków, Poland",

  description:
    "You stayed. Instead of searching for a different place, you built something meaningful in the one you already knew.",

  detail:
    "A life built through familiar relationships, patient progress, and a deeper sense of belonging.",

  image: images.home,

  tag: "THE CONNECTED LIFE",

  generated: true,

  archive: {
    location: "Kraków, Poland",

    date: DATE,

    dayDate: DATE,

    localTime: "20:00",

    deviceTime: "20:00",

    description:
      "Your friends live nearby. Your work has become more meaningful over time. You sometimes wonder what would have happened if you had left, but there are things here you would not want to lose.",

    gallery: [
      {
        id: 1,
        title: "Our apartment",
        date: "23 November 2031",
        image: images.home,
        description:
          "The room you slowly made your own."
      },
      {
        id: 2,
        title: "Dinner with old friends",
        date: "21 November 2031",
        image: images.dinner,
        description:
          "The same people, five years of new stories."
      },
      {
        id: 3,
        title: "A familiar coffee place",
        date: "27 November 2031",
        image: images.coffee,
        description:
          "Some things have changed. This place has not."
      },
      {
        id: 4,
        title: "Work in progress",
        date: "28 November 2031",
        image: images.desk,
        description:
          "A project you started with a close friend."
      }
    ],

    messages: [
      {
        id: 1,
        person: "Marta",
        initials: "M",
        time: "19:20",
        messages: [
          {
            from: "them",
            text:
              "Sunday dinner at mine?"
          },
          {
            from: "me",
            text:
              "Of course. Same time?"
          },
          {
            from: "them",
            text:
              "Yes. Can't believe we've been doing this for five years."
          }
        ]
      },
      {
        id: 2,
        person: "Alex",
        initials: "A",
        time: "14:10",
        messages: [
          {
            from: "them",
            text:
              "We finally got the funding!"
          },
          {
            from: "me",
            text:
              "Wait, seriously?"
          },
          {
            from: "them",
            text:
              "Our project is happening."
          }
        ]
      },
      {
        id: 3,
        person: "Julia",
        initials: "J",
        time: "09:45",
        messages: [
          {
            from: "them",
            text:
              "You should visit me abroad next summer."
          },
          {
            from: "me",
            text:
              "I think I really need that."
          }
        ]
      }
    ],

    notes: [
      {
        id: 1,
        title: "Staying was also a choice",
        date: "24 November 2031",
        content:
          "For a long time I thought that change had to involve leaving.\n\nBut I have changed so much here.\n\nSometimes I still wonder about the other cities, the other versions of myself."
      },
      {
        id: 2,
        title: "Things worth keeping",
        date: "26 November 2031",
        content:
          "Sunday dinners.\nLong conversations.\nThe people who know my history.\nA project that feels like mine."
      },
      {
        id: 3,
        title: "Next summer",
        date: DATE,
        content:
          "Travel somewhere alone.\nLearn something completely unrelated to work.\nMake room for uncertainty again."
      }
    ],

    calendar: [
      {
        id: 1,
        day: 29,
        month: "Nov",
        title: "Team meeting",
        time: "11:00",
        type: "work"
      },
      {
        id: 2,
        day: 30,
        month: "Nov",
        title: "Dinner with friends",
        time: "18:00",
        type: "personal"
      },
      {
        id: 3,
        day: 3,
        month: "Dec",
        title: "Project launch",
        time: "14:00",
        type: "work"
      },
      {
        id: 4,
        day: 7,
        month: "Dec",
        title: "A day off",
        time: "10:00",
        type: "personal"
      }
    ],

    places: [
      {
        id: 1,
        name: "Home",
        detail:
          "An apartment near the city centre.",
        image: images.home
      },
      {
        id: 2,
        name: "Our coffee place",
        detail:
          "Where old friends still meet.",
        image: images.coffee
      },
      {
        id: 3,
        name: "Shared workspace",
        detail:
          "The home of your collaborative project.",
        image: images.desk
      }
    ],

    day: [
      {
        time: "08:00",
        title: "Breakfast at home",
        description:
          "A slow start to the day."
      },
      {
        time: "11:00",
        title: "Team meeting",
        description:
          "Planning the upcoming launch."
      },
      {
        time: "14:00",
        title: "Good news",
        description:
          "Alex confirmed the project funding."
      },
      {
        time: "17:00",
        title: "Coffee with a friend",
        description:
          "Talking about everything except work."
      },
      {
        time: "20:00",
        title: "Home again",
        description:
          "Making plans for Sunday."
      }
    ],

    wallet: {
      currency: "PLN",
      balance: 7850,

      transactions: [
        {
          id: 1,
          title: "Coffee with a friend",
          amount: -36,
          date: DATE,
          category: "Food",
          receiptId: 1
        },
        {
          id: 2,
          title: "Bookshop",
          amount: -59,
          date: "28 November 2031",
          category: "Shopping"
        }
      ]
    },

    weather: {
      location: "Kraków",
      temperature: 3,
      condition: "Cloudy",
      high: 5,
      low: -1,
      humidity: 78,
      wind: 9
    },

    futurePackage: {
      title: "The things that stayed",

      date: DATE,

      letter:
        "Dear past me,\n\nYou might think staying means being afraid of change. But there are many ways to begin again without changing your address.\n\nI built things here that I could not have imagined five years ago. I still wonder about the roads I did not take.\n\nPerhaps that is simply part of living.\n\nYour possible future self",

      objects: [
        {
          id: 1,
          kind: "receipt",
          title: "Two coffees",
          date: DATE,
          content:
            "OUR COFFEE PLACE\n2 × Cappuccino — 36 PLN\nTOTAL: 36 PLN",
          meaning:
            "A familiar conversation can be worth more than an extraordinary experience.",
          links: [
            { tab: "gallery", id: 3 },
            { tab: "places", id: 2 }
          ]
        },
        {
          id: 2,
          kind: "note",
          title: "Sunday dinner",
          date: "30 November 2031",
          content:
            "Bring dessert.\nDon't forget the keys.\n18:00, as always.",
          meaning:
            "A small tradition that survived five years of change.",
          links: [
            { tab: "messages", id: 1 },
            { tab: "calendar", id: 2 }
          ]
        },
        {
          id: 3,
          kind: "physical",
          title: "A shared project",
          date: "28 November 2031",
          image: images.desk,
          meaning:
            "Something you built with people you trust.",
          links: [
            { tab: "messages", id: 2 }
          ]
        }
      ],

      polaroids: [
        {
          id: 1,
          title: "Five years of friendship",
          date: "21 November 2031",
          image: images.dinner,
          description:
            "An evening that felt like belonging.",
          links: [
            { tab: "gallery", id: 2 }
          ]
        }
      ]
    }
  }
};

/* =========================================
   LIFE 03 — LISBON
========================================= */

const south = {
  id: "demo-south-2031",

  title: "An Unexpected Turn",

  subtitle: "Lisbon, Portugal",

  description:
    "You found a third direction. Neither of your original plans survived unchanged. You built a life around creativity and exploration.",

  detail:
    "An unconventional future filled with new projects, unexpected friendships, and financial uncertainty.",

  image: images.south,

  tag: "THE UNEXPECTED LIFE",

  generated: true,

  archive: {
    location: "Lisbon, Portugal",

    date: DATE,

    dayDate: DATE,

    localTime: "20:00",

    deviceTime: "20:00",

    description:
      "You work on independent creative projects. Some months are easier than others. Your days are less predictable, but you have found a way of living that gives you room to experiment.",

    gallery: [
      {
        id: 1,
        title: "The view from here",
        date: "26 November 2031",
        image: images.south,
        description:
          "The city you never planned to live in."
      },
      {
        id: 2,
        title: "An unfinished painting",
        date: "28 November 2031",
        image: images.art,
        description:
          "Learning to create without needing everything to be perfect."
      },
      {
        id: 3,
        title: "Working from a café",
        date: "25 November 2031",
        image: images.coffee,
        description:
          "An ordinary freelance afternoon."
      },
      {
        id: 4,
        title: "New ideas",
        date: DATE,
        image: images.desk,
        description:
          "The beginning of another uncertain project."
      }
    ],

    messages: [
      {
        id: 1,
        person: "Inês",
        initials: "I",
        time: "18:10",
        messages: [
          {
            from: "them",
            text:
              "The exhibition opens next Friday!"
          },
          {
            from: "me",
            text:
              "I still can't believe my work will be there."
          },
          {
            from: "them",
            text:
              "You earned it."
          }
        ]
      },
      {
        id: 2,
        person: "Marta",
        initials: "M",
        time: "15:30",
        messages: [
          {
            from: "them",
            text:
              "Are you happy there?"
          },
          {
            from: "me",
            text:
              "Sometimes. Sometimes I'm terrified."
          },
          {
            from: "me",
            text:
              "But I feel like I'm discovering something."
          }
        ]
      },
      {
        id: 3,
        person: "Daniel",
        initials: "D",
        time: "10:15",
        messages: [
          {
            from: "them",
            text:
              "Sorry, the payment will be delayed until next week."
          },
          {
            from: "me",
            text:
              "Thanks for letting me know."
          }
        ]
      }
    ],

    notes: [
      {
        id: 1,
        title: "Freedom has a price",
        date: "27 November 2031",
        content:
          "I love deciding how to spend my days.\n\nI do not love wondering whether next month's rent will be covered.\n\nI need to find a better balance between independence and security."
      },
      {
        id: 2,
        title: "Things to create",
        date: "28 November 2031",
        content:
          "A small exhibition.\nA collection of illustrations.\nSomething that combines art and technology.\nSomething just for myself."
      },
      {
        id: 3,
        title: "The third option",
        date: DATE,
        content:
          "I thought I had to choose between two lives. In the end, neither was exactly right.\n\nMaybe the most important thing was allowing myself to change the question."
      }
    ],

    calendar: [
      {
        id: 1,
        day: 29,
        month: "Nov",
        title: "Freelance project",
        time: "10:00",
        type: "work"
      },
      {
        id: 2,
        day: 30,
        month: "Nov",
        title: "Studio afternoon",
        time: "14:00",
        type: "personal"
      },
      {
        id: 3,
        day: 5,
        month: "Dec",
        title: "Exhibition opening",
        time: "19:00",
        type: "personal"
      },
      {
        id: 4,
        day: 8,
        month: "Dec",
        title: "Client deadline",
        time: "12:00",
        type: "work"
      }
    ],

    places: [
      {
        id: 1,
        name: "Home",
        detail:
          "A small rented room in Lisbon.",
        image: images.south
      },
      {
        id: 2,
        name: "The shared studio",
        detail:
          "A place for unfinished ideas.",
        image: images.art
      },
      {
        id: 3,
        name: "The corner café",
        detail:
          "Your unofficial office.",
        image: images.coffee
      }
    ],

    day: [
      {
        time: "09:00",
        title: "A late breakfast",
        description:
          "Opening the window to the morning sun."
      },
      {
        time: "10:00",
        title: "Client work",
        description:
          "Finishing a design revision."
      },
      {
        time: "13:00",
        title: "Lunch outside",
        description:
          "Taking a break from the screen."
      },
      {
        time: "16:00",
        title: "The studio",
        description:
          "Preparing work for the exhibition."
      },
      {
        time: "20:00",
        title: "Writing down ideas",
        description:
          "Thinking about what to create next."
      }
    ],

    wallet: {
      currency: "EUR",
      balance: 940,

      transactions: [
        {
          id: 1,
          title: "Art supplies",
          amount: -28,
          date: DATE,
          category: "Shopping",
          receiptId: 1
        },
        {
          id: 2,
          title: "Corner café",
          amount: -4.5,
          date: DATE,
          category: "Food"
        }
      ]
    },

    weather: {
      location: "Lisbon",
      temperature: 15,
      condition: "Partly cloudy",
      high: 18,
      low: 12,
      humidity: 72,
      wind: 12
    },

    futurePackage: {
      title: "A different kind of beginning",

      date: DATE,

      letter:
        "Dear past me,\n\nThere was another option you could not see yet. It was not safer or easier. It simply gave you room to become someone unexpected.\n\nI have difficult days, too. But I am learning that uncertainty can hold possibilities as well as fear.\n\nYou do not need to have everything figured out.\n\nYour possible future self",

      objects: [
        {
          id: 1,
          kind: "receipt",
          title: "Materials for a new idea",
          date: DATE,
          content:
            "ART SUPPLIES\nPaper — 8 EUR\nPaint — 14 EUR\nBrushes — 6 EUR\nTOTAL: 28 EUR",
          meaning:
            "A small investment in something that matters to you.",
          links: [
            { tab: "gallery", id: 2 },
            { tab: "notes", id: 2 }
          ]
        },
        {
          id: 2,
          kind: "ticket",
          title: "First exhibition",
          date: "5 December 2031",
          content:
            "INDEPENDENT ART EVENING\nLISBON\n19:00\nARTIST PASS",
          meaning:
            "The first time your personal work became part of a public exhibition.",
          links: [
            { tab: "calendar", id: 3 },
            { tab: "messages", id: 1 }
          ]
        },
        {
          id: 3,
          kind: "physical",
          title: "An unfinished painting",
          date: "28 November 2031",
          image: images.art,
          meaning:
            "Not everything meaningful needs to be finished.",
          links: [
            { tab: "gallery", id: 2 }
          ]
        }
      ],

      polaroids: [
        {
          id: 1,
          title: "Somewhere unexpected",
          date: "26 November 2031",
          image: images.south,
          description:
            "A place you had never imagined calling home.",
          links: [
            { tab: "gallery", id: 1 }
          ]
        }
      ]
    }
  }
};

/* =========================================
   EXPORT
========================================= */

export const HACKATHON_LIVES = [
  north,
  home,
  south
];

export function getHackathonLives() {
  return JSON.parse(
    JSON.stringify(HACKATHON_LIVES)
  );
}