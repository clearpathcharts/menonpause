// ================================
// HERO LOCK SYSTEM (FORCES HEADER)
// ================================

const HERO_ID = "menopause-hero-lock";

function createHero() {
  const existing = document.getElementById(HERO_ID);
  if (existing) return existing;

  const hero = document.createElement("div");
  hero.id = HERO_ID;

  hero.innerHTML = `
    <div class="hero-inner">
      <h1>
        You’re not crazy. You’re not alone. This is perimenopause.
      </h1>
      <p>
        Finally—a place where women actually talk about it.
      </p>
      <button class="hero-btn" onclick="scrollToCommunity()">
        Join the conversation
      </button>
    </div>
  `;

  return hero;
}

// Insert at VERY TOP
function insertHero() {
  const hero = createHero();
  const root = document.body;

  if (!document.getElementById(HERO_ID)) {
    root.insertBefore(hero, root.firstChild);
  } else {
    // If something moved it, force it back
    if (root.firstChild && root.firstChild.id !== HERO_ID) {
      root.insertBefore(hero, root.firstChild);
    }
  }
}

// Keep it locked even if anything tries to modify DOM
function lockHeroPosition() {
  const observer = new MutationObserver(() => {
    insertHero();
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

// Scroll action
function scrollToCommunity() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// INIT
window.addEventListener("load", () => {
  insertHero();
  lockHeroPosition();
});
