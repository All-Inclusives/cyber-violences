/* Comportements partagés par toutes les pages. */
(function () {
  "use strict";

  /* --- Menu de navigation (mobile) ---------------------------------------- */
  var burger = document.querySelector(".burger");
  var nav = document.getElementById("nav-principal");

  if (burger && nav) {
    burger.addEventListener("click", function () {
      var ouvert = nav.classList.toggle("est-ouvert");
      burger.setAttribute("aria-expanded", ouvert ? "true" : "false");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        nav.classList.remove("est-ouvert");
        burger.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("est-ouvert")) {
        nav.classList.remove("est-ouvert");
        burger.setAttribute("aria-expanded", "false");
        burger.focus();
      }
    });
  }

  /* --- Apparition au défilement ------------------------------------------- */
  var aReveler = document.querySelectorAll(".revele");

  if (aReveler.length) {
    if ("IntersectionObserver" in window) {
      var observateur = new IntersectionObserver(
        function (entrees) {
          entrees.forEach(function (entree) {
            if (entree.isIntersecting) {
              entree.target.classList.add("est-visible");
              observateur.unobserve(entree.target);
            }
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
      );
      aReveler.forEach(function (el, i) {
        el.style.setProperty("--delai", Math.min(i % 4, 3) * 70 + "ms");
        observateur.observe(el);
      });
    } else {
      aReveler.forEach(function (el) {
        el.classList.add("est-visible");
      });
    }
  }

  /* --- Compteurs animés ---------------------------------------------------- */
  var compteurs = document.querySelectorAll("[data-compteur]");
  var reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function animerCompteur(el) {
    var cible = parseFloat(el.getAttribute("data-compteur"));
    var suffixe = el.getAttribute("data-suffixe") || "";
    if (isNaN(cible)) return;
    if (reduit) {
      el.textContent = cible + suffixe;
      return;
    }
    var debut = performance.now();
    var duree = 1100;
    function pas(maintenant) {
      var t = Math.min((maintenant - debut) / duree, 1);
      var adouci = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(cible * adouci) + suffixe;
      if (t < 1) requestAnimationFrame(pas);
    }
    requestAnimationFrame(pas);
  }

  if (compteurs.length) {
    if ("IntersectionObserver" in window) {
      var obsCompteur = new IntersectionObserver(
        function (entrees) {
          entrees.forEach(function (entree) {
            if (entree.isIntersecting) {
              animerCompteur(entree.target);
              obsCompteur.unobserve(entree.target);
            }
          });
        },
        { threshold: 0.4 }
      );
      compteurs.forEach(function (el) {
        obsCompteur.observe(el);
      });
    } else {
      compteurs.forEach(animerCompteur);
    }
  }

  /* --- Année dans le pied de page ----------------------------------------- */
  document.querySelectorAll("[data-annee]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
