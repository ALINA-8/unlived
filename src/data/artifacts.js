
export const archives = {
  A: {
    location: "Berlin, Germany",
    date: "SEPTEMBER 2027",
    description: "A life shaped by a new beginning.",

    gallery: [
      {
        id: 1,
        title: "First apartment",
        date: "September 04, 2027",
        image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=85",
        description: "The first place that feels like mine."
      },
      {
        id: 2,
        title: "Sunday in Berlin",
        date: "September 12, 2027",
        image: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1000&q=85",
        description: "A quiet afternoon exploring the city."
      },
      {
        id: 3,
        title: "A new neighbourhood",
        date: "September 18, 2027",
        image: "https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=1000&q=85",
        description: "Somewhere I could imagine staying."
      },
      {
        id: 4,
        title: "Late evening",
        date: "September 23, 2027",
        image: "https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1000&q=85",
        description: "One of those evenings I wish could last longer."
      }
    ],

    messages: [
      {
        id: 1,
        person: "Marta",
        initials: "M",
        time: "Today, 14:32",
        messages: [
          { from: "them", text: "Are we still meeting tonight?" },
          { from: "me", text: "Of course! I found a little place near Kreuzberg." },
          { from: "them", text: "Perfect. Send me the address :)" },
          { from: "me", text: "Already sent. See you at 8!" }
        ]
      },
      {
        id: 2,
        person: "Leon",
        initials: "L",
        time: "Yesterday, 19:45",
        messages: [
          { from: "them", text: "How are you finding the new city?" },
          { from: "me", text: "Still getting used to everything. But I think I'm starting to feel at home." },
          { from: "them", text: "Give it time. Berlin grows on you." }
        ]
      }
    ],

    notes: [
      {
        id: 1,
        title: "A month later",
        date: "October 04, 2027",
        content: "It's strange how quickly unfamiliar places can become familiar. I know which streets to take now, where to get coffee, which windows have the nicest evening light. I think I'm beginning to build a life here."
      },
      {
        id: 2,
        title: "Things I want to remember",
        date: "September 19, 2027",
        content: "The first walk without checking the map. The little bookshop around the corner. Meeting people who don't know anything about the person I used to be."
      },
      {
        id: 3,
        title: "A small reminder",
        date: "September 08, 2027",
        content: "Being new at something doesn't mean you made the wrong choice."
      }
    ],

    calendar: [
      { id: 1, day: "04", month: "SEP", title: "Moved into the apartment", time: "11:00", type: "personal" },
      { id: 2, day: "08", month: "SEP", title: "First day at work", time: "09:30", type: "work" },
      { id: 3, day: "12", month: "SEP", title: "Coffee with Marta", time: "16:00", type: "social" },
      { id: 4, day: "18", month: "SEP", title: "Explore Kreuzberg", time: "13:00", type: "personal" },
      { id: 5, day: "23", month: "SEP", title: "Dinner with new friends", time: "20:00", type: "social" }
    ],

    places: [
      {
        id: 1,
        name: "Kreuzberg",
        detail: "A neighbourhood that slowly feels familiar.",
        image: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=900&q=85"
      },
      {
        id: 2,
        name: "The little bookshop",
        detail: "A place discovered on a rainy afternoon.",
        image: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=900&q=85"
      }
    ]
  },

  B: {
    location: "Copenhagen, Denmark",
    date: "SEPTEMBER 2027",
    description: "A different direction, a different everyday life.",
    gallery: [
      {
        id: 1,
        title: "Morning by the water",
        date: "September 05, 2027",
        image: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1000&q=85",
        description: "A new morning in a new city."
      },
      {
        id: 2,
        title: "The new apartment",
        date: "September 11, 2027",
        image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=85",
        description: "A small beginning."
      }
    ],
    messages: [],
    notes: [
      {
        id: 1,
        title: "Starting again",
        date: "September 11, 2027",
        content: "Everything feels different here. I'm still learning the rhythm of this place, but there's something exciting about not knowing exactly what comes next."
      }
    ],
    calendar: [
      { id: 1, day: "05", month: "SEP", title: "First walk around the city", time: "10:00", type: "personal" },
      { id: 2, day: "11", month: "SEP", title: "Move into the apartment", time: "12:00", type: "personal" }
    ],
    places: []
  },

  C: {
    location: "Kraków, Poland",
    date: "SEPTEMBER 2027",
    description: "A familiar path with new possibilities.",
    gallery: [
      {
        id: 1,
        title: "An ordinary morning",
        date: "September 03, 2027",
        image: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1000&q=85",
        description: "Sometimes ordinary days become important."
      },
      {
        id: 2,
        title: "An afternoon outside",
        date: "September 15, 2027",
        image: "https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=1000&q=85",
        description: "Finding something new in a familiar place."
      }
    ],
    messages: [],
    notes: [
      {
        id: 1,
        title: "Things are changing",
        date: "September 15, 2027",
        content: "I thought staying would mean everything remained the same. But there are still new people to meet, new places to discover and new directions to consider."
      }
    ],
    calendar: [
      { id: 1, day: "03", month: "SEP", title: "Start of a new semester", time: "09:00", type: "work" },
      { id: 2, day: "15", month: "SEP", title: "An afternoon exploring the city", time: "15:00", type: "personal" }
    ],
    places: []
  }
};
