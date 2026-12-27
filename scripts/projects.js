
/* =========================================
   TEAM UNITY - ARTIST PROFILE CONTROLLER
========================================= */

document.addEventListener("DOMContentLoaded", () => {

  const artists = window.ARTISTS || [];

  let currentArtist = 0;

  const artistImage = document.getElementById("artistImage");
  const artistInitials = document.getElementById("artistInitials");

  const artistName = document.getElementById("artistName");
  const artistForm = document.getElementById("artistForm");
  const artistLocation = document.getElementById("artistLocation");
  const artistSkills = document.getElementById("artistSkills");

  const artistCard = document.getElementById("artistCard");
  const artistDots = document.getElementById("artistDots");

  const prevArtist = document.getElementById("prevArtist");
  const nextArtist = document.getElementById("nextArtist");

  const infoButton = document.getElementById("infoButton");
  const infoOverlay = document.getElementById("infoOverlay");
  const closeInfo = document.getElementById("closeInfo");

  const menuBtn = document.getElementById("menuBtn");
  const mobileNav = document.getElementById("mobileNav");


  /* =========================================
     GET ARTIST INITIALS
  ========================================= */

  function getInitials(name) {

    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(word => word.charAt(0))
      .join("")
      .toUpperCase();

  }


  /* =========================================
     DISPLAY ARTIST
  ========================================= */

  function displayArtist(index) {

    if (!artists.length) {

      artistName.textContent = "No Artists Available";
      artistInitials.textContent = "TU";

      artistImage.hidden = true;

      artistForm.textContent = "";
      artistLocation.textContent = "";
      artistSkills.innerHTML = "";

      prevArtist.hidden = true;
      nextArtist.hidden = true;
      artistDots.innerHTML = "";

      return;
    }

    const artist = artists[index];

    // Artist name
    artistName.textContent = artist.name || "Unnamed Artist";

    // Artist image or initials
    if (artist.image && artist.image.trim() !== "") {

      artistImage.src = artist.image;
      artistImage.alt = artist.name || "Artist";

      artistImage.hidden = false;
      artistInitials.hidden = true;

      artistImage.onerror = () => {
        artistImage.hidden = true;
        artistInitials.hidden = false;
      };

    } else {

      artistImage.hidden = true;
      artistInitials.hidden = false;

      artistInitials.textContent =
        getInitials(artist.name || "Team Unity");

    }

    // Extra information
    artistForm.textContent = artist.artForm || "";
    artistLocation.textContent = artist.location || "";


    // Skills
    artistSkills.innerHTML = "";

    const validLevels = [
      "beginner",
      "intermediate",
      "between",
      "advanced",
      "master"
    ];

    (artist.skills || []).forEach(skill => {

      const level = validLevels.includes(skill.level)
        ? skill.level
        : "beginner";

      const skillElement = document.createElement("div");

      skillElement.className = "skill-chip";

      const skillText = document.createElement("span");
      skillText.textContent = skill.name;

      const skillDot = document.createElement("span");

      skillDot.className = `skill-dot ${level}`;

      skillDot.setAttribute(
        "aria-label",
        `Skill level: ${level}`
      );

      skillElement.appendChild(skillText);
      skillElement.appendChild(skillDot);

      artistSkills.appendChild(skillElement);

    });


    // Refresh card animation
    artistCard.style.animation = "none";

    void artistCard.offsetWidth;

    artistCard.style.animation = "cardIn .4s var(--ease)";


    // Update slider dots
    updateDots();

  }


  /* =========================================
     SLIDER DOTS
  ========================================= */

  function createDots() {

    artistDots.innerHTML = "";

    artists.forEach((artist, index) => {

      const dot = document.createElement("button");

      dot.className = "slider-dot";

      dot.setAttribute(
        "aria-label",
        `View artist ${index + 1}`
      );

      dot.addEventListener("click", () => {

        currentArtist = index;
        displayArtist(currentArtist);

      });

      artistDots.appendChild(dot);

    });

    updateDots();

  }


  function updateDots() {

    const dots = artistDots.querySelectorAll(".slider-dot");

    dots.forEach((dot, index) => {

      dot.classList.toggle(
        "active",
        index === currentArtist
      );

      dot.setAttribute(
        "aria-current",
        index === currentArtist ? "true" : "false"
      );

    });

  }


  /* =========================================
     NEXT / PREVIOUS
  ========================================= */

  function next() {

    if (!artists.length) return;

    currentArtist =
      (currentArtist + 1) % artists.length;

    displayArtist(currentArtist);

  }


  function previous() {

    if (!artists.length) return;

    currentArtist =
      (currentArtist - 1 + artists.length) % artists.length;

    displayArtist(currentArtist);

  }


  nextArtist.addEventListener("click", next);
  prevArtist.addEventListener("click", previous);


  /* =========================================
     INFORMATION PANEL
  ========================================= */

  function openInfo() {

    infoOverlay.classList.add("active");

    infoButton.setAttribute("aria-expanded", "true");

    document.body.style.overflow = "hidden";

    closeInfo.focus();

  }


  function hideInfo() {

    infoOverlay.classList.remove("active");

    infoButton.setAttribute("aria-expanded", "false");

    document.body.style.overflow = "";

    infoButton.focus();

  }


  infoButton.addEventListener("click", openInfo);

  closeInfo.addEventListener("click", hideInfo);

  infoOverlay.addEventListener("click", event => {

    if (event.target === infoOverlay) {
      hideInfo();
    }

  });


  // Close information panel with Escape
  document.addEventListener("keydown", event => {

    if (event.key === "Escape" &&
        infoOverlay.classList.contains("active")) {

      hideInfo();

    }

  });


  /* =========================================
     MOBILE NAVIGATION
  ========================================= */

  menuBtn.addEventListener("click", () => {

    const isOpen = mobileNav.classList.toggle("active");

    menuBtn.setAttribute(
      "aria-expanded",
      String(isOpen)
    );

    menuBtn.textContent = isOpen ? "✕" : "☰";

  });


  mobileNav.querySelectorAll("a").forEach(link => {

    link.addEventListener("click", () => {

      mobileNav.classList.remove("active");

      menuBtn.setAttribute("aria-expanded", "false");

      menuBtn.textContent = "☰";

    });

  });


  /* =========================================
     KEYBOARD SLIDER NAVIGATION
  ========================================= */

  document.addEventListener("keydown", event => {

    if (
      event.target.closest("button") ||
      infoOverlay.classList.contains("active")
    ) return;

    if (event.key === "ArrowRight") {
      next();
    }

    if (event.key === "ArrowLeft") {
      previous();
    }

  });


  /* =========================================
     INITIAL LOAD
  ========================================= */

  createDots();

  displayArtist(currentArtist);

});