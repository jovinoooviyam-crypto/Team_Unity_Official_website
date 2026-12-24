
/*
==================================================
 TEAM UNITY - ARTIST DATABASE
==================================================
 EXPERIENCE LEVELS

 LV1 = Beginner      - Gray
 LV2 = Intermediate  - Green
 LV3 = Advanced      - Blue
 LV4 = Expert        - Red
 LV5 = Master        - Gold
==================================================
*/

window.EXPERIENCE_LEVELS = {

  lv1: {
    label: "LV1 - Beginner",
    color: "#9e9e9e"
  },

  lv2: {
    label: "LV2 - Intermediate",
    color: "#43a047"
  },

  lv3: {
    label: "LV3 - Advanced",
    color: "#2874e8"
  },

  lv4: {
    label: "LV4 - Expert",
    color: "#e53935"
  },

  lv5: {
    label: "LV5 - Master",
    color: "#e8c35f"
  }

};


/*
==================================================
 ARTIST DATA

 name  = Artist name
 role  = Artform
 photo = Image URL

 skills:
 name  = Skill name
 level = lv1 / lv2 / lv3 / lv4 / lv5
==================================================
*/

window.TEAM_DATA = [

  {
    name: "Mani Pandian",
    role: "Leader",
    photo: "src/MP-anna.jpg",

    skills: [
      { name: "Parai", level: "lv5" },
      { name: "oyil", level: "lv5" },
      { name: "Lead", level: "lv5" },
      { name: "Organizer", level: "lv5" },
      { name: "Dance", level: "lv5" }
    ]
  },

  {
    name: "Saran",
    role: "Co-Lead",
    photo: "",

    skills: [
      { name: "Parai", level: "lv5" },
      { name: "Lead", level: "lv4" },
      { name: "Dance", level: "lv4" },
      { name: "Oyil", level: "lv4" }
    ]
  },
];
