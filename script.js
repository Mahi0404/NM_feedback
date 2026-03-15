/* ============================================================
   NAANDI FOUNDATION — 16-DAY TRAINING PROGRAM
   script.js — All JavaScript for scroll animations & interactions
   ============================================================

   This file handles three main things:
   1. Navbar — shadow + scroll active link highlighting
   2. Scroll Reveal — fade-in animation for sections
   3. Stacked Card Animation — 3D card flip on scroll (main feature)
   4. Mobile Menu — hamburger open/close
   5. Progress Bars — animate when visible

   The code is written to be beginner-friendly with clear comments.
   ============================================================ */


/* ===========================================================
   SECTION 1: WAIT FOR PAGE TO LOAD
   We wrap everything in DOMContentLoaded so the script
   only runs after all HTML elements exist on the page.
   =========================================================== */
document.addEventListener('DOMContentLoaded', function () {

  /* ─────────────────────────────────────────────────────────
     PART A: NAVBAR SCROLL SHADOW
     When the user scrolls down past 10px, add a shadow
     to the navbar so it looks "elevated" above the content.
  ───────────────────────────────────────────────────────── */
  const navbar = document.querySelector('.navbar');

  window.addEventListener('scroll', function () {
    if (window.scrollY > 10) {
      navbar.classList.add('scrolled');    // CSS adds shadow
    } else {
      navbar.classList.remove('scrolled');
    }
  });


  /* ─────────────────────────────────────────────────────────
     PART B: SCROLL REVEAL ANIMATION
     Any element with the class "reveal" will fade in
     when it enters the visible area of the screen.
     We use IntersectionObserver — a browser API that
     "watches" elements and fires a callback when they
     enter or leave the viewport.
  ───────────────────────────────────────────────────────── */

  // Select all elements we want to animate
  const revealElements = document.querySelectorAll('.reveal');

  // Create an observer with options:
  // threshold: 0.15 means the element needs to be 15% visible to trigger
  const revealObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          // Element is visible — add the "is-visible" class
          // CSS handles the actual animation (opacity + translateY)
          entry.target.classList.add('is-visible');

          // Stop watching this element after it has animated
          // (we only want the animation to happen once)
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  // Tell the observer to watch each reveal element
  revealElements.forEach(function (el) {
    revealObserver.observe(el);
  });


  /* ─────────────────────────────────────────────────────────
     PART C: PROGRESS BAR ANIMATION
     Progress bars inside .learning-card should fill
     when the card becomes visible on screen.
     We watch the cards and add "is-revealed" when visible.
  ───────────────────────────────────────────────────────── */

  const learningCards = document.querySelectorAll('.learning-card');

  const progressObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          // Add class that triggers the CSS width transition
          entry.target.classList.add('is-revealed');
          progressObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.3 }
  );

  learningCards.forEach(function (card) {
    progressObserver.observe(card);
  });


  /* ─────────────────────────────────────────────────────────
     PART D: 3D STACKED CARD SCROLL ANIMATION
     
     HOW IT WORKS:
     The stack container is 600vh tall (very tall).
     As the user scrolls through it, we calculate which
     card should be "active" based on scroll position.
     
     Each card gets one of three states:
     - Default  → not yet reached (hidden below, rotated forward)
     - is-active → currently visible (flat, full opacity)
     - is-past   → already scrolled past (tilted back, faded)
     
     The dots at the bottom update to show the current card.
     
     We also handle CLICK on dots to jump to any card.
  ───────────────────────────────────────────────────────── */

  const stackContainer = document.getElementById('cardStack');
  const cards          = document.querySelectorAll('.stack-card');
  const dots           = document.querySelectorAll('.dot');
  const scrollHint     = document.getElementById('scrollHint');

  const totalCards = cards.length;   // 6 cards

  // Keep track of which card is currently shown
  let currentCardIndex = -1;         // -1 = none active yet

  /*
    updateCards(index):
    Given the current active card index, update each card's CSS class.
    - Cards before index  → is-past
    - Card AT index       → is-active
    - Cards after index   → (no class = default hidden state)
  */
  function updateCards(index) {
    cards.forEach(function (card, i) {
      // Remove all state classes first
      card.classList.remove('is-active', 'is-past');

      if (i < index) {
        // Card has been passed — show it slightly faded above
        card.classList.add('is-past');
      } else if (i === index) {
        // This is the current card — show it fully
        card.classList.add('is-active');
      }
      // Cards with i > index stay as default (hidden below)
    });

    // Update the navigation dots
    dots.forEach(function (dot, i) {
      dot.classList.toggle('active', i === index);
    });

    // Hide the "Scroll to explore" hint once user has scrolled
    if (index >= 0 && scrollHint) {
      scrollHint.classList.add('hidden');
    }
  }

  /*
    onScroll():
    Called every time the user scrolls.
    We calculate how far into the stack section the user is,
    then decide which card should be active.
  */
  function onScroll() {
    if (!stackContainer) return;

    // Get the position and size of the stack container
    const rect       = stackContainer.getBoundingClientRect();
    const sectionTop = stackContainer.offsetTop;

    // How far the user has scrolled INTO the section
    const scrolled = window.scrollY - sectionTop;

    // The total scrollable distance inside the section
    // We subtract window.innerHeight to account for the visible viewport
    const totalScroll = stackContainer.offsetHeight - window.innerHeight;

    // What fraction of the section has been scrolled (0 to 1)
    const progress = Math.max(0, Math.min(1, scrolled / totalScroll));

    // Convert that fraction into a card index (0 to totalCards-1)
    const rawIndex  = progress * totalCards;
    const cardIndex = Math.min(Math.floor(rawIndex), totalCards - 1);

    // Only update DOM if the active card has actually changed
    if (cardIndex !== currentCardIndex) {
      currentCardIndex = cardIndex;
      updateCards(cardIndex);
    }
  }

  // Listen for scroll events (passive: true = performance improvement)
  window.addEventListener('scroll', onScroll, { passive: true });

  // Run once on load in case the user is already mid-page
  onScroll();


  /*
    DOT CLICK — jump to a specific card
    When the user clicks a dot, we scroll the page to
    the position that would show that card.
  */
  dots.forEach(function (dot) {
    dot.addEventListener('click', function () {
      const targetIndex = parseInt(dot.getAttribute('data-target'), 10);

      if (!stackContainer) return;

      const sectionTop  = stackContainer.offsetTop;
      const totalScroll = stackContainer.offsetHeight - window.innerHeight;

      // Calculate what scroll position shows the target card
      const targetScroll = sectionTop + (targetIndex / totalCards) * totalScroll;

      // Smooth scroll there
      window.scrollTo({ top: targetScroll, behavior: 'smooth' });
    });
  });


  /* ─────────────────────────────────────────────────────────
     PART E: MOBILE HAMBURGER MENU
     Toggle the mobile menu open/closed when the
     hamburger button is clicked.
  ───────────────────────────────────────────────────────── */

  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');

  hamburger.addEventListener('click', function () {
    // Toggle the open state
    const isOpen = mobileMenu.classList.toggle('is-open');

    // Also animate the hamburger icon itself
    hamburger.classList.toggle('open', isOpen);

    // Update accessibility attribute
    hamburger.setAttribute('aria-expanded', isOpen);
  });

  // Close mobile menu when clicking any link inside it
  // (The onclick="closeMobileMenu()" in HTML also calls this)
  window.closeMobileMenu = function () {
    mobileMenu.classList.remove('is-open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', false);
  };


  /* ─────────────────────────────────────────────────────────
     PART F: SMOOTH SCROLL FOR NAV LINKS
     When any anchor link is clicked, smoothly scroll
     to that section instead of jumping instantly.
     (This supplements the CSS scroll-behavior: smooth)
  ───────────────────────────────────────────────────────── */

  const navLinks = document.querySelectorAll('a[href^="#"]');

  navLinks.forEach(function (link) {
    link.addEventListener('click', function (e) {
      const href = link.getAttribute('href');
      if (href === '#') return;  // skip empty anchors

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();  // don't jump instantly

      // Offset for the fixed navbar height (64px)
      const offsetTop = target.offsetTop - 64;

      window.scrollTo({
        top: offsetTop,
        behavior: 'smooth'
      });
    });
  });


  /* ─────────────────────────────────────────────────────────
     PART G: ACTIVE NAV LINK HIGHLIGHTING
     As the user scrolls, highlight the nav link that
     corresponds to the section currently in view.
  ───────────────────────────────────────────────────────── */

  const sections    = document.querySelectorAll('section[id]');
  const desktopLinks = document.querySelectorAll('.nav-links a');

  function highlightNav() {
    let current = '';

    sections.forEach(function (section) {
      const sectionTop = section.offsetTop - 100;
      if (window.scrollY >= sectionTop) {
        current = '#' + section.getAttribute('id');
      }
    });

    desktopLinks.forEach(function (link) {
      link.style.color = '';              // reset
      if (link.getAttribute('href') === current) {
        link.style.color = 'var(--primary)';  // highlight current
      }
    });
  }

  window.addEventListener('scroll', highlightNav, { passive: true });
  highlightNav(); // run once on load

}); // end DOMContentLoaded
