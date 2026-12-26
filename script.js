(() => {
  "use strict";

  // Category filter
  const filterBtns = document.querySelectorAll(".filter-btn");
  const cards = document.querySelectorAll(".dir-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.dataset.cat;
      filterBtns.forEach((b) => {
        const active = b.dataset.cat === cat;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      cards.forEach((card) => {
        const cats = (card.dataset.cats || "").split(/\s+/);
        card.hidden = cat !== "all" && !cats.includes(cat);
      });
    });
  });

  // Mobile menu
  const menuToggle = document.getElementById("menuToggle");
  const mobileMenu = document.getElementById("mobileMenu");
  menuToggle.addEventListener("click", () => {
    const open = !mobileMenu.hidden;
    mobileMenu.hidden = open;
    menuToggle.setAttribute("aria-expanded", String(!open));
  });
  mobileMenu.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => {
      mobileMenu.hidden = true;
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
})();
