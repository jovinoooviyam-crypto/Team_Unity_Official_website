/*
==================================================
 TEAM UNITY - LIST VIEW (toggled by the + button)
==================================================
*/

(function () {
  "use strict";

  const TEAM = window.TEAM_DATA || [];
  const LEVELS = window.EXPERIENCE_LEVELS || {};

  const carouselView = document.getElementById("carouselView");
  const listView = document.getElementById("listView");
  const toggleBtn = document.getElementById("viewToggle");

  const search = document.getElementById("listSearch");
  const roleSel = document.getElementById("listRole");
  const expSel = document.getElementById("listExp");

  const body = document.getElementById("listBody");
  const countEl = document.getElementById("listCount");


  // HELPERS

  const esc = value =>
    String(value ?? "").replace(/[&<>"']/g, c => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[c]));

  const levelNum = key => parseInt((key || "").replace("lv", ""), 10) || 0;

  const initials = name =>
    name.split(" ").filter(Boolean).slice(0, 2).map(w => w[0]).join("").toUpperCase();

  function sortedSkills(member) {
    return [...member.skills].sort(
      (a, b) => levelNum(b.level) - levelNum(a.level)
    );
  }


  // FILTERING

  function matchesSearch(member, query) {
    if (!query) return true;

    if (member.name.toLowerCase().includes(query)) return true;
    if (member.role.toLowerCase().includes(query)) return true;

    return member.skills.some(skill => {
      const level = LEVELS[skill.level];
      return (
        skill.name.toLowerCase().includes(query) ||
        skill.level.includes(query) ||
        (level && level.label.toLowerCase().includes(query))
      );
    });
  }

  function filteredMembers() {
    const query = search.value.trim().toLowerCase();
    const role = roleSel.value;
    const exp = expSel.value;

    return TEAM.filter(member =>
      (!role || member.role === role) &&
      (!exp || member.skills.some(s => s.level === exp)) &&
      matchesSearch(member, query)
    );
  }


  // ROW MARKUP

  function rowHTML(member) {
    const skills = sortedSkills(member);
    const top = skills[0] ? LEVELS[skills[0].level] : null;

    const avatar = member.photo
      ? `<img src="${esc(member.photo)}" alt="${esc(member.name)}">`
      : esc(initials(member.name));

    const chips = skills.length
      ? skills.map(skill => {
          const level = LEVELS[skill.level];
          const color = level ? level.color : "#9e9e9e";
          return `
            <span class="skill-chip" title="${esc(level ? level.label : "")}">
              <i class="dot" style="background:${esc(color)}"></i>
              ${esc(skill.name)}
            </span>`;
        }).join("")
      : `<span class="muted">No skills listed</span>`;

    const badge = top
      ? `<span class="level-badge ${esc(skills[0].level)}">${esc(top.label)}</span>`
      : `<span class="muted">—</span>`;

    return `
      <div class="list-row">
        <div class="cell cell-avatar" data-label="Photo">
          <div class="row-avatar">${avatar}</div>
        </div>
        <div class="cell cell-name" data-label="Name">
          <span class="row-name">${esc(member.name)}</span>
        </div>
        <div class="cell cell-artform" data-label="Artform">
          <span class="row-tag">${esc(member.role)}</span>
        </div>
        <div class="cell cell-skills" data-label="Skills">
          <div class="skill-chips">${chips}</div>
        </div>
        <div class="cell cell-exp" data-label="Top experience">
          ${badge}
        </div>
      </div>`;
  }


  // RENDER

  function render() {
    const list = filteredMembers();

    body.innerHTML = list.length
      ? list.map(rowHTML).join("")
      : `<div class="list-empty">No artists match your search.</div>`;

    countEl.textContent = `Showing ${list.length} of ${TEAM.length} artists`;
  }


  // VIEW TOGGLE

  function setView(showList) {
    carouselView.hidden = showList;
    listView.hidden = !showList;

    toggleBtn.setAttribute("aria-pressed", String(showList));
    toggleBtn.setAttribute(
      "aria-label",
      showList ? "Back to profile view" : "Show list view"
    );

    if (showList) render();

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  toggleBtn.addEventListener("click", () => {
    setView(listView.hidden);
  });


  // EVENTS

  search.addEventListener("input", render);
  roleSel.addEventListener("change", render);
  expSel.addEventListener("change", render);


  // INITIALISE

  render();

  // FIXED INFO POPUP

  const infoBtn = document.getElementById("listInfoBtn");
  const infoPanel = document.getElementById("listInfoPanel");

  infoBtn.addEventListener("click", event => {
    event.stopPropagation();

    const willOpen = infoPanel.hidden;
    infoPanel.hidden = !willOpen;
    infoBtn.setAttribute("aria-expanded", String(willOpen));
  });

  document.addEventListener("click", event => {
    if (!infoPanel.contains(event.target) && event.target !== infoBtn) {
      infoPanel.hidden = true;
      infoBtn.setAttribute("aria-expanded", "false");
    }
  });

})();