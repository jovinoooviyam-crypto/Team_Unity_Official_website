
/*
==================================================
 TEAM UNITY - WEBSITE FUNCTIONALITY
==================================================
*/

const TEAM = window.TEAM_DATA || [];
const LEVELS = window.EXPERIENCE_LEVELS || {};

const SLOTS = 6;


// HTML ELEMENTS

const el = {
  card: document.querySelector(".card"),
  avatar: document.getElementById("avatar"),
  nameField: document.getElementById("nameField"),
  skills: document.getElementById("skills"),

  prev: document.getElementById("prevBtn"),
  next: document.getElementById("nextBtn"),

  search: document.getElementById("searchInput"),
  role: document.getElementById("roleFilter"),
  exp: document.getElementById("expFilter"),

  menuBtn: document.getElementById("menuBtn"),
  menuPanel: document.getElementById("mobileNav"),
  infoBtn: document.getElementById("infoBtn"),
  infoPanel: document.getElementById("infoPanel")
};


let index = 0;
let animating = false;


// EXPERIENCE FILTER

function matchesExperience(member, level) {

  if (!level) return true;

  return member.skills.some(skill =>
    skill.level === level
  );

}


// SEARCH

function matchesSearch(member, query) {

  if (!query) return true;

  if (member.name.toLowerCase().includes(query))
    return true;

  if (member.role.toLowerCase().includes(query))
    return true;

  return member.skills.some(skill => {

    const level = LEVELS[skill.level];

    return (
      skill.name.toLowerCase().includes(query) ||
      skill.level.includes(query) ||
      (level && level.label.toLowerCase().includes(query))
    );

  });

}


// FILTER ARTISTS

function filteredMembers() {

  const query = el.search.value.trim().toLowerCase();

  const artform = el.role.value.trim().toLowerCase();

  const experience = el.exp.value;

  return TEAM.filter(member => {

    const matchesArtform = !artform ||
      member.skills.some(skill =>
        skill.name.trim().toLowerCase() === artform
      );

    return (
      matchesArtform &&
      matchesExperience(member, experience) &&
      matchesSearch(member, query)
    );

  });

}


// RENDER SKILLS

function renderChips(skills) {

  el.skills.innerHTML = "";

  for (let i = 0; i < SLOTS; i++) {

    const skill = skills[i];

    const chip = document.createElement("div");

    chip.className = "chip";

    if (skill) {

      const level = LEVELS[skill.level];

      const text = document.createElement("span");

      text.className = "txt";

      text.textContent = skill.name;

      const dot = document.createElement("span");

      dot.className = "dot";

      dot.style.backgroundColor = level
        ? level.color
        : "#9e9e9e";

      chip.title = level
        ? `${skill.name} - ${level.label}`
        : skill.name;

      chip.appendChild(text);
      chip.appendChild(dot);

    }

    el.skills.appendChild(chip);

  }

}


// RENDER AVATAR

function renderAvatar(member) {

  el.avatar.innerHTML = "";

  if (member && member.photo) {

    const img = document.createElement("img");

    img.src = member.photo;

    img.alt = member.name;

    el.avatar.appendChild(img);

  } else {

    el.avatar.textContent = "img";

  }

}


// RENDER CARD

function render() {

  const list = filteredMembers();

  if (index >= list.length) index = 0;

  const member = list[index];

  if (!member) {

    renderAvatar(null);

    el.nameField.textContent = "No members found";

    renderChips([]);

    el.prev.disabled = true;
    el.next.disabled = true;

    return;

  }

  renderAvatar(member);

  el.nameField.textContent = member.name;

  renderChips(member.skills);

  const single = list.length <= 1;

  el.prev.disabled = single;
  el.next.disabled = single;

}


// CAROUSEL ANIMATION

function changeTo(newIndex, direction) {

  if (animating) return;

  animating = true;

  const outClass = direction > 0
    ? "shuffle-out-left"
    : "shuffle-out-right";

  const inClass = direction > 0
    ? "shuffle-in-right"
    : "shuffle-in-left";

  el.card.classList.add(outClass);

  setTimeout(() => {

    el.card.classList.remove(outClass);

    index = newIndex;

    render();

    el.card.classList.add(inClass);

    setTimeout(() => {

      el.card.classList.remove(inClass);

      animating = false;

    }, 340);

  }, 220);

}


// NAVIGATION

function step(direction) {

  const list = filteredMembers();

  if (list.length <= 1) return;

  const newIndex =
    (index + direction + list.length) % list.length;

  changeTo(newIndex, direction);

}


el.prev.addEventListener("click", () => step(-1));

el.next.addEventListener("click", () => step(1));


// KEYBOARD NAVIGATION

document.addEventListener("keydown", event => {

  if (
    event.target.tagName === "INPUT" ||
    event.target.tagName === "SELECT" ||
    event.target.isContentEditable
  ) return;

  if (event.key === "ArrowLeft") step(-1);

  if (event.key === "ArrowRight") step(1);

});


// SWIPE NAVIGATION

let touchX = null;

el.card.addEventListener("touchstart", event => {

  touchX = event.touches[0].clientX;

}, { passive: true });


el.card.addEventListener("touchend", event => {

  if (touchX === null) return;

  const difference =
    event.changedTouches[0].clientX - touchX;

  if (Math.abs(difference) > 40) {

    step(difference < 0 ? 1 : -1);

  }

  touchX = null;

}, { passive: true });


// SEARCH AND FILTER EVENTS

function updateFilters() {

  index = 0;

  render();

}

el.search.addEventListener("input", updateFilters);

el.role.addEventListener("change", updateFilters);

el.exp.addEventListener("change", updateFilters);


// MENU

el.menuBtn.addEventListener("click", event => {

  event.stopPropagation();

  const open = el.menuPanel.classList.toggle("active");

  el.menuBtn.setAttribute(
    "aria-expanded",
    String(open)
  );

});

// Close menu when clicking outside

document.addEventListener("click", event => {

  if (
    !el.menuPanel.contains(event.target) &&
    !el.menuBtn.contains(event.target)
  ) {

    el.menuPanel.classList.remove("active");

    el.menuBtn.setAttribute("aria-expanded", "false");

  }

});

// Close menu after selecting a link

el.menuPanel.querySelectorAll("a").forEach(link => {

  link.addEventListener("click", () => {

    el.menuPanel.classList.remove("active");

    el.menuBtn.setAttribute("aria-expanded", "false");

  });

});

// INFORMATION POPUP

el.infoBtn.addEventListener("click", event => {

  event.stopPropagation();

  const isOpen = !el.infoPanel.hidden;

  el.infoPanel.hidden = isOpen;

  el.infoBtn.setAttribute(
    "aria-expanded",
    String(!isOpen)
  );

});


document.addEventListener("click", event => {

  if (
    !el.infoPanel.contains(event.target) &&
    !el.infoBtn.contains(event.target)
  ) {

    el.infoPanel.hidden = true;

    el.infoBtn.setAttribute("aria-expanded", "false");

  }

});


// INITIALISE

render();
