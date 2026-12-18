/* ==========================================================================
   Tasfia Landmark Construction — Dynamic Interactive & Animation Controller
   100% Local GSAP 3.12 + ScrollTrigger + Lenis + Swiper + jQuery | Zero CDNs
   ========================================================================== */

(function ($) {
  "use strict";

  const projects = window.TASFIA_PROJECTS || [];
  let lenisInstance = null;

  function formatBDT(amount) {
    if (isNaN(amount) || !isFinite(amount)) return "0";
    return Math.round(amount).toLocaleString("en-IN");
  }

  function buildProjectCard(p, colClass) {
    const badgeClass =
      p.status === "ongoing"
        ? "badge-ongoing"
        : p.status === "upcoming"
        ? "badge-upcoming"
        : "badge-completed";

    const bedSpec =
      p.category === "commercial"
        ? `<span><i class="fa-solid fa-building"></i> Commercial</span>`
        : `<span><i class="fa-solid fa-bed"></i> ${p.bedrooms} Beds</span>`;

    return `
      <div class="${colClass} project-col" data-status="${p.status}" data-zone="${p.zone}" data-category="${p.category}">
        <article class="property-card">
          <div class="property-media">
            <a href="project-details.html?id=${encodeURIComponent(p.id)}">
              <img src="${p.image}" alt="${p.title} - ${p.location}" loading="lazy">
            </a>
            <div class="property-badges">
              <span class="badge-status ${badgeClass}">${p.statusLabel}</span>
              <span class="badge-tier">${p.tier}</span>
            </div>
            <div class="property-price-tag">${p.priceDisplay}</div>
          </div>
          <div class="property-body">
            <div class="property-location">
              <i class="fa-solid fa-location-dot me-1"></i> ${p.location}
            </div>
            <h3 class="property-title mb-2">
              <a href="project-details.html?id=${encodeURIComponent(p.id)}" class="text-dark">${p.title}</a>
            </h3>
            <div class="property-specs">
              <span><i class="fa-solid fa-ruler-combined"></i> ${p.sizeSqft.toLocaleString()} Sq.Ft.</span>
              ${bedSpec}
              <span><i class="fa-solid fa-layer-group"></i> ${p.landArea}</span>
            </div>
            <div class="d-flex gap-2 mt-2">
              <a href="project-details.html?id=${encodeURIComponent(p.id)}" class="btn btn-obsidian btn-sm flex-grow-1">
                Explore Residence <i class="fa-solid fa-arrow-right ms-1"></i>
              </a>
              <button type="button" class="btn btn-outline-secondary btn-sm js-open-inquiry" data-project="${p.title}" title="Book Site Visit">
                <i class="fa-regular fa-calendar-check"></i>
              </button>
            </div>
          </div>
        </article>
      </div>
    `;
  }

  $(document).ready(function () {
    const prefersReducedMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isDesktop = () => window.innerWidth >= 992;

    // -----------------------------------------------------------------------
    // 1. Luxury Preloader Curtain Reveal
    // -----------------------------------------------------------------------
    setTimeout(function () {
      $("#sitePreloader").addClass("hidden");
    }, 420);

    // -----------------------------------------------------------------------
    // 2. Local AOS Fallback (for subpages using data-aos)
    // -----------------------------------------------------------------------
    if (typeof AOS !== "undefined" && document.querySelector("[data-aos]")) {
      AOS.init({
        duration: 750,
        easing: "ease-out-cubic",
        once: true,
        offset: 50,
      });
    }

    // -----------------------------------------------------------------------
    // 3. Sticky Frosted Header + Scroll Progress Bar + Scroll-to-Top Button
    // -----------------------------------------------------------------------
    const $navbar = $(".navbar-luxury");
    const $progressBar = $("#scrollProgressBar");
    const $scrollTopBtn = $("#scrollTopBtn");

    function handleScroll() {
      const scrollTop = window.pageYOffset || $(window).scrollTop();
      if (scrollTop > 40) {
        $navbar.addClass("scrolled");
      } else {
        $navbar.removeClass("scrolled");
      }
      if ($scrollTopBtn.length) {
        if (scrollTop > 300) {
          $scrollTopBtn.addClass("visible");
        } else {
          $scrollTopBtn.removeClass("visible");
        }
      }
      if ($progressBar.length) {
        const docHeight = $(document).height() - $(window).height();
        const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
        $progressBar.css("width", Math.min(100, Math.max(0, pct)) + "%");
      }
    }
    handleScroll();
    $(window).on("scroll", handleScroll);

    if ($scrollTopBtn.length) {
      $scrollTopBtn.on("click", function () {
        if (lenisInstance) {
          lenisInstance.scrollTo(0, { duration: 1.0 });
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      });
    }

    // -----------------------------------------------------------------------
    // 4. Sleek Slide-In Mobile & Desktop Menu Drawer (with Lenis & Overflow Lock)
    // -----------------------------------------------------------------------
    const $drawer = $("#archMenuOverlay");
    const $backdrop = $("#archMenuBackdrop");
    const $mobileTrigger = $("#openArchMenuMobile");

    function openMenuDrawer() {
      $drawer.addClass("open").attr("aria-hidden", "false");
      $backdrop.addClass("open").attr("aria-hidden", "false");
      $mobileTrigger.attr("aria-expanded", "true");
      $("body").css("overflow", "hidden");
      if (lenisInstance) lenisInstance.stop();
    }

    function closeMenuDrawer() {
      $drawer.removeClass("open").attr("aria-hidden", "true");
      $backdrop.removeClass("open").attr("aria-hidden", "true");
      $mobileTrigger.attr("aria-expanded", "false");
      $("body").css("overflow", "");
      if (lenisInstance) lenisInstance.start();
    }

    $("#openArchMenu, #openArchMenuMobile").on("click", openMenuDrawer);
    $("#closeArchMenu, #archMenuBackdrop, .arch-menu-link, .js-close-drawer-trigger").on(
      "click",
      closeMenuDrawer
    );

    $(document).on("keydown", function (e) {
      if (e.key === "Escape" && $drawer.hasClass("open")) {
        closeMenuDrawer();
      }
    });

    // -----------------------------------------------------------------------
    // 5. Smooth Anchor Scrolling (Lenis on Desktop, Native on Mobile)
    // -----------------------------------------------------------------------
    $(document).on("click", 'a[href^="#"]', function (e) {
      const href = $(this).attr("href");
      if (!href || href === "#" || href.length < 2) return;
      const targetEl = document.querySelector(href);
      if (!targetEl) return;
      e.preventDefault();
      if (lenisInstance) {
        lenisInstance.scrollTo(targetEl, { offset: -76, duration: 1.0 });
      } else {
        targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });

    // -----------------------------------------------------------------------
    // 6. Legacy Hero Swiper (only if present on subpages)
    // -----------------------------------------------------------------------
    if (typeof Swiper !== "undefined" && $(".hero-swiper").length) {
      const heroSwiper = new Swiper(".hero-swiper", {
        effect: "fade",
        fadeEffect: { crossFade: true },
        speed: 1100,
        loop: true,
        autoplay: {
          delay: 5200,
          disableOnInteraction: false,
        },
        navigation: {
          nextEl: "#heroNextBtn",
          prevEl: "#heroPrevBtn",
        },
      });
      window.heroSwiper = heroSwiper;
    }

    // -----------------------------------------------------------------------
    // 7. Home Featured Projects Grid & Smooth jQuery Category Filter
    // -----------------------------------------------------------------------
    const $homeGrid = $("#homeProjectsGrid");
    if ($homeGrid.length) {
      function renderHomeProjects(filterKey, animateCards) {
        const filtered = projects.filter((p) => {
          if (filterKey === "all") return true;
          if (filterKey === "commercial") return p.category === "commercial";
          return p.status === filterKey;
        });

        const html = filtered
          .map((p) => buildProjectCard(p, "col-12 col-md-6 col-lg-4"))
          .join("");

        const emptyHtml = `<div class="col-12 text-center py-5 text-white-50">No projects found in this category.</div>`;

        if (!animateCards) {
          $homeGrid.html(html || emptyHtml);
          return;
        }

        $homeGrid.stop(true, true).fadeOut(140, function () {
          $homeGrid.html(html || emptyHtml);
          $homeGrid.fadeIn(220);
          if (typeof gsap !== "undefined" && !prefersReducedMotion) {
            gsap.fromTo(
              "#homeProjectsGrid .project-col",
              { y: 26, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.45,
                stagger: 0.06,
                ease: "power2.out",
                clearProps: "transform,opacity",
              }
            );
          }
          if (typeof ScrollTrigger !== "undefined") {
            ScrollTrigger.refresh();
          }
        });
      }

      renderHomeProjects("all", false);

      $(".js-home-filter").on("click", function () {
        if ($(this).hasClass("active")) return;
        $(".js-home-filter").removeClass("active");
        $(this).addClass("active");
        renderHomeProjects($(this).data("filter"), true);
      });
    }

    // -----------------------------------------------------------------------
    // 8. Hero Search Redirect to Projects Directory
    // -----------------------------------------------------------------------
    $("#heroSearchForm").on("submit", function (e) {
      e.preventDefault();
      const params = new URLSearchParams();
      const zone = $("#heroZone").val();
      const cat = $("#heroCategory").val();
      const status = $("#heroStatus").val();
      if (zone && zone !== "all") params.set("zone", zone);
      if (cat && cat !== "all") params.set("category", cat);
      if (status && status !== "all") params.set("status", status);
      window.location.href =
        "projects.html" + (params.toString() ? "?" + params.toString() : "");
    });

    // -----------------------------------------------------------------------
    // 9. Interactive Services Showcase (Desktop Sticky Preview + Mobile Accordion)
    // -----------------------------------------------------------------------
    const $serviceItems = $(".service-interactive-item");
    if ($serviceItems.length) {
      let activeServiceIdx = "0";
      let serviceRefreshTimer = null;

      function updateDesktopServicePreview($item) {
        const newImg = $item.data("img");
        const newTag = $item.data("tag");
        const newTitle = $item.data("title");
        const newDesc = $item.data("desc");

        const $previewImg = $("#servicePreviewImg");
        const $previewTag = $("#servicePreviewTag");
        const $previewTitle = $("#servicePreviewTitle");
        const $previewDesc = $("#servicePreviewDesc");
        const $previewBtn = $(".service-preview-body .js-open-inquiry");

        if ($previewImg.length && newImg) {
          $previewImg.attr("src", newImg).attr("alt", newTitle + " Preview");
          if (typeof gsap !== "undefined" && !prefersReducedMotion) {
            gsap.killTweensOf($previewImg[0]);
            gsap.fromTo(
              $previewImg[0],
              { opacity: 0.35, scale: 1.06 },
              {
                opacity: 1,
                scale: 1,
                duration: 0.48,
                ease: "power2.out",
                clearProps: "transform",
              }
            );
          }
        }
        if ($previewTag.length && newTag) $previewTag.text(newTag);
        if ($previewTitle.length && newTitle) $previewTitle.text(newTitle);
        if ($previewDesc.length && newDesc) $previewDesc.text(newDesc);
        if ($previewBtn.length && newTitle) $previewBtn.attr("data-project", newTitle);
      }

      function activateService($item, allowToggleOff) {
        const idx = String($item.data("index"));
        const isAlreadyActive = $item.hasClass("active");

        if (!isDesktop() && allowToggleOff && isAlreadyActive) {
          $item.removeClass("active").attr({ "aria-expanded": "false", "aria-selected": "false" });
          activeServiceIdx = "";
        } else {
          if (idx === activeServiceIdx && isAlreadyActive) return;
          activeServiceIdx = idx;
          $serviceItems
            .removeClass("active")
            .attr({ "aria-expanded": "false", "aria-selected": "false" });
          $item.addClass("active").attr({ "aria-expanded": "true", "aria-selected": "true" });
          if (isDesktop()) {
            updateDesktopServicePreview($item);
          }
        }

        // Gently sync downstream ScrollTriggers after mobile accordion height finishes transitioning
        if (!isDesktop() && typeof ScrollTrigger !== "undefined") {
          clearTimeout(serviceRefreshTimer);
          serviceRefreshTimer = setTimeout(function () {
            ScrollTrigger.refresh();
          }, 480);
        }
      }

      $serviceItems.on("click", function (e) {
        if ($(e.target).closest(".service-mobile-panel button, .service-mobile-panel a, .js-open-inquiry").length) {
          return;
        }
        activateService($(this), !isDesktop());
      });

      $serviceItems.on("keydown", function (e) {
        if ($(e.target).closest(".service-mobile-panel button, .service-mobile-panel a").length) {
          return;
        }
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          activateService($(this), !isDesktop());
        }
      });

      $serviceItems.on("mouseenter", function () {
        if (isDesktop()) activateService($(this), false);
      });
    }

    // -----------------------------------------------------------------------
    // 10. Process Accordion (Sec 11) & 3D Floating Testimonial Deck (Sec 13)
    // -----------------------------------------------------------------------
    function wireExpandableGroup(containerSel, itemSel) {
      const $items = $(containerSel + " " + itemSel);
      if (!$items.length) return;

      function setActive($el) {
        if ($el.hasClass("active")) return;
        $items.removeClass("active");
        $el.addClass("active");
      }

      $items.on("click focus", function () {
        setActive($(this));
      });
      $items.on("mouseenter", function () {
        if (isDesktop()) setActive($(this));
      });
      $items.on("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setActive($(this));
        }
      });
    }

    wireExpandableGroup("#processAccordionRow", ".process-card");

    // 3D Floating & Gently Swaying Testimonial Deck — Tap/Click to Straighten & Focus (delegated for Swiper loop)
    if ($("#testimonialDeck").length) {
      $(document).on("click", "#testimonialDeck .testimonial-deck-card", function (e) {
        e.stopPropagation();
        const $card = $(this);
        const wasFocused = $card.hasClass("is-focused");
        $("#testimonialDeck .testimonial-deck-card").removeClass("is-focused");
        if (!wasFocused) {
          $card.addClass("is-focused");
          if (window.testimonialDeckSwiper && window.testimonialDeckSwiper.autoplay) {
            window.testimonialDeckSwiper.autoplay.stop();
          }
        } else if (window.testimonialDeckSwiper && window.testimonialDeckSwiper.autoplay) {
          window.testimonialDeckSwiper.autoplay.start();
        }
      });

      $(document).on("keydown", "#testimonialDeck .testimonial-deck-card", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          $(this).trigger("click");
        }
      });

      $(document).on("click", function (e) {
        if (!$(e.target).closest("#testimonialDeck").length) {
          $("#testimonialDeck .testimonial-deck-card").removeClass("is-focused");
          if (window.testimonialDeckSwiper && window.testimonialDeckSwiper.autoplay) {
            window.testimonialDeckSwiper.autoplay.start();
          }
        }
      });
    }

    // -----------------------------------------------------------------------
    // 11. BDT Home Loan EMI Calculator
    // -----------------------------------------------------------------------
    function calculateEMI() {
      const priceCrore = parseFloat($("#emiPrice").val()) || 3.5;
      const downPct = parseFloat($("#emiDown").val()) || 25;
      const rateAnnual = parseFloat($("#emiRate").val()) || 10.5;
      const years = parseInt($("#emiYears").val(), 10) || 15;

      $("#emiPriceVal").text(`BDT ${priceCrore.toFixed(2)} Cr`);
      $("#emiDownVal").text(`${downPct}%`);
      $("#emiRateVal").text(`${rateAnnual.toFixed(1)}%`);
      $("#emiYearsVal").text(`${years} Years`);

      const totalBDT = priceCrore * 10000000;
      const downBDT = (totalBDT * downPct) / 100;
      const principal = totalBDT - downBDT;
      const monthlyRate = rateAnnual / 12 / 100;
      const months = years * 12;

      const emi =
        monthlyRate === 0
          ? principal / months
          : (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) /
            (Math.pow(1 + monthlyRate, months) - 1);

      $("#emiMonthlyOutput").text(`৳ ${formatBDT(emi)}`);
      $("#emiLoanOutput").text(`৳ ${formatBDT(principal)}`);
      $("#emiDownOutput").text(`৳ ${formatBDT(downBDT)}`);
    }

    if ($("#emiPrice").length) {
      calculateEMI();
      $("#emiPrice, #emiDown, #emiRate, #emiYears").on("input change", calculateEMI);
    }

    // -----------------------------------------------------------------------
    // 12. Katha <-> Shotok <-> Sq.Ft Converter
    // -----------------------------------------------------------------------
    function convertLandUnits(source) {
      const katha = parseFloat($("#convKatha").val()) || 0;
      const shotok = parseFloat($("#convShotok").val()) || 0;
      const sqft = parseFloat($("#convSqft").val()) || 0;
      if (source === "katha") {
        $("#convSqft").val((katha * 720).toFixed(0));
        $("#convShotok").val((katha * 1.6529).toFixed(2));
      } else if (source === "shotok") {
        $("#convKatha").val((shotok / 1.6529).toFixed(2));
        $("#convSqft").val((shotok * 435.6).toFixed(0));
      } else if (source === "sqft") {
        $("#convKatha").val((sqft / 720).toFixed(2));
        $("#convShotok").val((sqft / 435.6).toFixed(2));
      }
    }

    if ($("#convKatha").length) {
      $("#convKatha").on("input", () => convertLandUnits("katha"));
      $("#convShotok").on("input", () => convertLandUnits("shotok"));
      $("#convSqft").on("input", () => convertLandUnits("sqft"));
    }

    // -----------------------------------------------------------------------
    // 13. LENIS SMOOTH SCROLL + GSAP 3.12 SCROLLTRIGGER ENGINE
    // -----------------------------------------------------------------------
    function runCountersFallback() {
      const $strip = $(".metrics-strip, .landmark-stats-section").first();
      if (!$strip.length) return;
      let ran = false;
      function check() {
        if (ran) return;
        if ($(window).scrollTop() + $(window).height() > $strip.offset().top + 40) {
          ran = true;
          $(".js-counter").each(function () {
            const $el = $(this);
            const target = parseFloat($el.data("target"));
            const suffix = $el.data("suffix") || "";
            const isInt = Number.isInteger(target);
            $({ val: 0 }).animate(
              { val: target },
              {
                duration: 1500,
                easing: "swing",
                step: function (now) {
                  $el.text((isInt ? Math.floor(now) : now.toFixed(1)) + suffix);
                },
                complete: function () {
                  $el.text((isInt ? target : target.toFixed(1)) + suffix);
                },
              }
            );
          });
        }
      }
      check();
      $(window).on("scroll", check);
    }

    if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
      gsap.registerPlugin(ScrollTrigger);
      ScrollTrigger.config({ ignoreMobileResize: true });

      // Balanced smooth scroll on desktop; crisp native touch scroll on mobile
      if (typeof Lenis !== "undefined" && isDesktop() && !prefersReducedMotion) {
        lenisInstance = new Lenis({
          duration: 0.95,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
          wheelMultiplier: 1.05,
        });
        lenisInstance.on("scroll", ScrollTrigger.update);
        gsap.ticker.add((time) => {
          lenisInstance.raf(time * 1000);
        });
        gsap.ticker.lagSmoothing(0);
      }

      // --- SECTION 1: Full-Viewport Pinned Sequential Hero Banner ---
      // Strictly avoids CSS filter:brightness() to prevent Safari WebKit black-screen bug.
      const heroPin = document.querySelector("#fullpageHeroPin");
      const heroSlides = gsap.utils.toArray(".fp-hero-slide");

      if (heroPin && heroSlides.length > 0) {
        // First slide entrance after preloader curtain lifts
        const firstContent = heroSlides[0].querySelector(".fp-hero-content");
        if (firstContent && !prefersReducedMotion) {
          gsap.fromTo(
            firstContent.children,
            { y: 26, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.85,
              stagger: 0.1,
              delay: 0.35,
              ease: "power3.out",
              clearProps: "transform,opacity",
            }
          );
        }

        if (heroSlides.length > 1) {
          heroSlides.forEach((slide, i) => {
            gsap.set(slide, {
              zIndex: i + 1,
              yPercent: i === 0 ? 0 : 100,
              force3D: true,
            });
            const content = slide.querySelector(".fp-hero-content");
            if (content && i > 0) {
              gsap.set(content, { opacity: 0, y: 34 });
            }
          });

          const heroPrompt = heroPin.querySelector(".hero-scroll-prompt");
          const heroTl = gsap.timeline({
            scrollTrigger: {
              trigger: heroPin,
              start: "top top",
              end: () =>
                "+=" +
                Math.round((heroSlides.length - 1) * window.innerHeight * 0.9),
              pin: true,
              pinSpacing: true,
              scrub: 0.6,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });

          if (heroPrompt) {
            heroTl.to(heroPrompt, { opacity: 0, y: 12, duration: 0.25, ease: "power1.out" }, 0);
          }

          heroSlides.forEach((slide, i) => {
            if (i === 0) return;
            const prev = heroSlides[i - 1];
            const prevImg = prev.querySelector(".fp-hero-img, img");
            const prevContent = prev.querySelector(".fp-hero-content");
            const currImg = slide.querySelector(".fp-hero-img, img");
            const currContent = slide.querySelector(".fp-hero-content");
            const pos = (i - 1) * 1.0;

            if (prevContent) {
              heroTl.to(
                prevContent,
                { opacity: 0, y: -26, duration: 0.35, ease: "power2.inOut" },
                pos
              );
            }
            if (prevImg) {
              heroTl.to(
                prevImg,
                { scale: 1.06, opacity: 0.55, duration: 0.85, ease: "power1.inOut" },
                pos
              );
            }

            heroTl.to(
              slide,
              { yPercent: 0, duration: 0.85, ease: "power2.inOut" },
              pos
            );

            if (currImg) {
              heroTl.fromTo(
                currImg,
                { scale: 1.1 },
                { scale: 1, duration: 0.85, ease: "power2.out" },
                pos
              );
            }
            if (currContent) {
              heroTl.to(
                currContent,
                { opacity: 1, y: 0, duration: 0.45, ease: "power2.out" },
                pos + 0.32
              );
            }
          });

          // Brief settle hold on final Hero slide before unpinning into Section 2
          heroTl.to({}, { duration: 0.2 });
        }
      }

      // --- SECTION 2: 3-Circle SEQUENTIAL Full-Screen Expanding Portal ---
      // All 3 circles (Ongoing -> Upcoming -> Handover) expand sequentially to full screen before releasing scroll.
      const portalSec = document.querySelector("#circlePortalSection");
      if (portalSec) {
        const portalTl = gsap.timeline({
          scrollTrigger: {
            trigger: portalSec,
            start: "top top",
            end: () => "+=" + Math.round(window.innerHeight * 2.85),
            pin: true,
            pinSpacing: true,
            scrub: 0.65,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        portalTl
          // Phase 1: Center Circle (#circlePortal1 — Ongoing) expands to full screen
          .to(
            "#circlePortalIntro",
            { y: -36, opacity: 0, duration: 0.35, ease: "power2.out" },
            0
          )
          .to(
            "#circleOrbRing",
            { scale: 3.1, opacity: 0, rotation: 45, duration: 0.5, ease: "power2.inOut" },
            0
          )
          .to(
            "#circlePortal1",
            { clipPath: "circle(115% at 50% 50%)", duration: 0.85, ease: "power2.inOut" },
            0.05
          )
          .to("#circleImg1", { scale: 1, duration: 0.85, ease: "power2.out" }, 0.05)
          .to("#circleCap1", { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }, 0.45)

          // Phase 2: Left Circle (#circlePortal2 — Upcoming) expands to full screen over Circle 1
          .to("#circleCap1", { opacity: 0, y: -24, duration: 0.28, ease: "power2.in" }, 1.05)
          .to(
            "#circlePortal2",
            { clipPath: "circle(120% at 50% 50%)", duration: 0.9, ease: "power2.inOut" },
            1.1
          )
          .to("#circleImg2", { scale: 1, duration: 0.9, ease: "power2.out" }, 1.1)
          .to("#circleCap2", { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }, 1.55)

          // Phase 3: Right Circle (#circlePortal3 — Handover) expands to full screen over Circle 2
          .to("#circleCap2", { opacity: 0, y: -24, duration: 0.28, ease: "power2.in" }, 2.15)
          .to(
            "#circlePortal3",
            { clipPath: "circle(120% at 50% 50%)", duration: 0.9, ease: "power2.inOut" },
            2.2
          )
          .to("#circleImg3", { scale: 1, duration: 0.9, ease: "power2.out" }, 2.2)
          .to("#circleCap3", { opacity: 1, y: 0, duration: 0.42, ease: "power2.out" }, 2.65)

          // Hold briefly on Circle 3 before releasing pin into Signature Projects
          .to({}, { duration: 0.25 });
      }

      // --- SECTION 4: Landmark Stats GSAP ScrollTrigger Count-Up ---
      const statsSection = document.querySelector(".landmark-stats-section, .metrics-strip");
      if (statsSection) {
        const counters = gsap.utils.toArray(".js-counter");
        if (counters.length) {
          ScrollTrigger.create({
            trigger: statsSection,
            start: "top 82%",
            once: true,
            onEnter: function () {
              counters.forEach((el, idx) => {
                const target = parseFloat(el.getAttribute("data-target")) || 0;
                const suffix = el.getAttribute("data-suffix") || "";
                const isInt = Number.isInteger(target);
                const obj = { val: 0 };
                gsap.to(obj, {
                  val: target,
                  duration: 1.8,
                  delay: idx * 0.1,
                  ease: "power2.out",
                  onUpdate: function () {
                    el.textContent =
                      (isInt ? Math.round(obj.val) : obj.val.toFixed(1)) + suffix;
                  },
                  onComplete: function () {
                    el.textContent = (isInt ? target : target.toFixed(1)) + suffix;
                  },
                });
              });
            },
          });
        }
      }

      // --- SECTION 6: Architectural Vision Rising Arc Scrub (Desktop) ---
      const visionSec = document.querySelector("#visionSection");
      const visionArc = document.querySelector("#visionArcPanel");
      if (visionSec && visionArc && isDesktop() && !prefersReducedMotion) {
        gsap.fromTo(
          visionArc,
          { borderTopLeftRadius: "180px", borderTopRightRadius: "180px" },
          {
            borderTopLeftRadius: "0px",
            borderTopRightRadius: "0px",
            ease: "none",
            scrollTrigger: {
              trigger: visionArc,
              start: "top 88%",
              end: "top 22%",
              scrub: 0.8,
              invalidateOnRefresh: true,
            },
          }
        );

        const visionBg = visionSec.querySelector(".vision-hero-bg");
        if (visionBg) {
          gsap.fromTo(
            visionBg,
            { scale: 1.08, yPercent: -5 },
            {
              scale: 1.02,
              yPercent: 5,
              ease: "none",
              scrollTrigger: {
                trigger: visionSec,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            }
          );
        }
      }

      // --- SECTION 9: Dhaka Landmarks — GSAP Horizontal Left-to-Right Scroll-Driven Gallery ---
      const landmarkSec = document.querySelector("#allProjectsPanels");
      const landmarkViewport = document.querySelector(".landmark-h-viewport");
      const landmarkTrack = document.querySelector("#landmarkHorizontalTrack");

      if (landmarkSec && landmarkViewport && landmarkTrack && !prefersReducedMotion) {
        const getMaxScroll = () =>
          Math.max(0, landmarkTrack.scrollWidth - landmarkViewport.clientWidth);

        if (getMaxScroll() > 20) {
          gsap.fromTo(
            landmarkTrack,
            { x: () => -getMaxScroll() },
            {
              x: 0,
              ease: "none",
              scrollTrigger: {
                trigger: landmarkSec,
                start: "top top",
                end: () =>
                  "+=" + Math.round(getMaxScroll() * (isDesktop() ? 1.15 : 1.05)),
                pin: true,
                pinSpacing: true,
                scrub: 0.7,
                anticipatePin: 1,
                invalidateOnRefresh: true,
              },
            }
          );
        }
      }

      // --- SECTION 13: 3D Floating Testimonial Deck Opacity Reveal (preserves Swiper & CSS sway transforms) ---
      const testimonialDeck = document.querySelector("#testimonialDeck");
      if (testimonialDeck && !prefersReducedMotion) {
        gsap.fromTo(
          testimonialDeck,
          { opacity: 0 },
          {
            opacity: 1,
            duration: 0.75,
            ease: "power2.out",
            clearProps: "opacity",
            scrollTrigger: {
              trigger: testimonialDeck,
              start: "top 86%",
              once: true,
            },
          }
        );
      }

      // --- GENERAL REVEALS: .js-reveal-up, .js-word-reveal, .js-footer-reveal ---
      if (!prefersReducedMotion) {
        gsap.utils.toArray(".js-reveal-up").forEach((el) => {
          gsap.fromTo(
            el,
            { y: 34, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.72,
              ease: "power3.out",
              clearProps: "transform,opacity",
              scrollTrigger: {
                trigger: el,
                start: "top 88%",
                once: true,
              },
            }
          );
        });

        gsap.utils.toArray(".js-word-reveal").forEach((heading) => {
          const rawText = (heading.textContent || "").trim();
          if (!rawText) return;
          const words = rawText.split(/\s+/);
          heading.innerHTML = words
            .map(
              (w) =>
                `<span class="d-inline-block overflow-hidden align-bottom me-2"><span class="d-inline-block js-word-inner">${w}</span></span>`
            )
            .join("");

          const innerWords = heading.querySelectorAll(".js-word-inner");
          gsap.fromTo(
            innerWords,
            { yPercent: 115, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.7,
              stagger: 0.08,
              ease: "power3.out",
              clearProps: "transform,opacity",
              scrollTrigger: {
                trigger: heading,
                start: "top 86%",
                once: true,
              },
            }
          );
        });

        const footerReveal = document.querySelector(".js-footer-reveal");
        if (footerReveal && footerReveal.children.length) {
          gsap.fromTo(
            footerReveal.children,
            { y: 32, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.7,
              stagger: 0.1,
              ease: "power3.out",
              clearProps: "transform,opacity",
              scrollTrigger: {
                trigger: footerReveal,
                start: "top 90%",
                once: true,
              },
            }
          );
        }
      }

      // Refresh ScrollTrigger once all images & fonts settle
      $(window).on("load", function () {
        ScrollTrigger.refresh();
      });
    } else {
      runCountersFallback();
    }

    // -----------------------------------------------------------------------
    // 14. Client Testimonials Horizontal Draggable Swiper Carousel
    // -----------------------------------------------------------------------
    if (typeof Swiper !== "undefined" && $(".testimonial-deck-swiper").length) {
      window.testimonialDeckSwiper = new Swiper(".testimonial-deck-swiper", {
        slidesPerView: 1.15,
        spaceBetween: 20,
        grabCursor: true,
        loop: true,
        speed: 900,
        autoplay: {
          delay: 2600,
          disableOnInteraction: false,
          pauseOnMouseEnter: true,
        },
        pagination: {
          el: ".testimonial-deck-swiper .swiper-pagination",
          clickable: true,
        },
        breakpoints: {
          576: { slidesPerView: 1.45, spaceBetween: 22 },
          768: { slidesPerView: 2.15, spaceBetween: 26 },
          1200: { slidesPerView: 3.15, spaceBetween: 30 },
        },
      });
    } else if (typeof Swiper !== "undefined" && $(".testimonial-swiper").length) {
      new Swiper(".testimonial-swiper", {
        slidesPerView: 1,
        spaceBetween: 24,
        grabCursor: true,
        loop: true,
        autoplay: { delay: 4500, disableOnInteraction: false },
        pagination: { el: ".testimonial-swiper .swiper-pagination", clickable: true },
        breakpoints: {
          768: { slidesPerView: 2 },
          1200: { slidesPerView: 3 },
        },
      });
    }

    // -----------------------------------------------------------------------
    // 15. Projects Directory Filtering & Grid/List View (projects.html)
    // -----------------------------------------------------------------------
    const $dirGrid = $("#directoryProjectsGrid");
    if ($dirGrid.length) {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get("zone")) $("#dirZone").val(urlParams.get("zone"));
      if (urlParams.get("category")) $("#dirCategory").val(urlParams.get("category"));
      if (urlParams.get("status")) $("#dirStatus").val(urlParams.get("status"));

      let currentView = "grid";

      function applyDirectoryFilters() {
        const keyword = ($("#dirSearch").val() || "").toLowerCase().trim();
        const zone = $("#dirZone").val();
        const category = $("#dirCategory").val();
        const status = $("#dirStatus").val();
        const maxPrice = parseFloat($("#dirMaxPrice").val()) || 15;

        $("#dirMaxPriceVal").text(`Up to BDT ${maxPrice.toFixed(1)} Cr`);

        const filtered = projects.filter((p) => {
          const matchKey =
            !keyword ||
            p.title.toLowerCase().includes(keyword) ||
            p.location.toLowerCase().includes(keyword);
          const matchZone = zone === "all" || p.zone === zone;
          const matchCat = category === "all" || p.category === category;
          const matchStatus = status === "all" || p.status === status;
          const matchPrice = p.priceCrore <= maxPrice;
          return matchKey && matchZone && matchCat && matchStatus && matchPrice;
        });

        $("#dirResultCount").text(`${filtered.length} Signature Properties Found`);
        const colClass =
          currentView === "list"
            ? "col-12 list-view-item"
            : "col-12 col-md-6 col-xl-4";

        const html = filtered.map((p) => buildProjectCard(p, colClass)).join("");
        $dirGrid.html(
          html ||
            `<div class="col-12 text-center py-5">
               <i class="fa-regular fa-building fa-3x text-gold mb-3"></i>
               <h5>No matching properties found</h5>
               <p class="text-muted">Try adjusting your location or budget filter.</p>
               <button type="button" class="btn btn-gold btn-sm" id="resetFiltersBtn">Reset All Filters</button>
             </div>`
        );
      }

      applyDirectoryFilters();
      $("#dirSearch, #dirZone, #dirCategory, #dirStatus, #dirMaxPrice").on(
        "input change",
        applyDirectoryFilters
      );

      $(document).on("click", "#resetFiltersBtn, #clearDirFilters", function () {
        $("#dirSearch").val("");
        $("#dirZone").val("all");
        $("#dirCategory").val("all");
        $("#dirStatus").val("all");
        $("#dirMaxPrice").val(12);
        applyDirectoryFilters();
      });

      $(".js-view-toggle").on("click", function () {
        $(".js-view-toggle").removeClass("active");
        $(this).addClass("active");
        currentView = $(this).data("view");
        applyDirectoryFilters();
      });
    }

    // -----------------------------------------------------------------------
    // 16. Project Details Dynamic Renderer (project-details.html)
    // -----------------------------------------------------------------------
    if ($("#projectDetailRoot").length) {
      const params = new URLSearchParams(window.location.search);
      const pid = params.get("id");
      const proj = projects.find((x) => x.id === pid) || projects[0];

      document.title = `${proj.title} | Tasfia Landmark Construction`;
      $("#pdTitle").text(proj.title);
      $("#pdBreadcrumbTitle").text(proj.title);
      $("#pdLocation").text(proj.location);
      $("#pdStatus").text(proj.statusLabel);
      $("#pdTier").text(proj.tier);
      $("#pdPrice").text(proj.priceDisplay);
      $("#pdSummary").text(proj.summary);

      $("#pdImgMain").attr("src", proj.gallery[0]).attr("alt", proj.title);
      $("#pdImgSub1").attr("src", proj.gallery[1] || proj.image);
      $("#pdImgSub2").attr("src", proj.gallery[2] || proj.image);

      $("#pdFactSize").text(`${proj.sizeSqft.toLocaleString()} Sq.Ft.`);
      $("#pdFactLand").text(proj.landArea);
      $("#pdFactFloors").text(proj.floors);
      $("#pdFactUnits").text(proj.unitsPerFloor);
      $("#pdFactHandover").text(proj.handover);
      $("#pdFactOrientation").text(proj.orientation);

      $("#pdAmenitiesList").html(
        proj.amenities
          .map(
            (a) =>
              `<div class="col-md-6"><div class="d-flex align-items-center gap-2 p-2 bg-white rounded border"><i class="fa-solid fa-circle-check text-gold"></i><span class="small fw-medium">${a}</span></div></div>`
          )
          .join("")
      );

      $("#pdSpecStructure").text(proj.specs.structure);
      $("#pdSpecConcrete").text(proj.specs.concrete);
      $("#pdSpecSteel").text(proj.specs.steel);
      $("#pdSpecElevators").text(proj.specs.elevators);
      $("#pdSpecWindows").text(proj.specs.windows);

      $("#sidebarProjectName").val(proj.title);

      $(".js-swap-gallery").on("click", function () {
        const clickedSrc = $(this).attr("src");
        const mainSrc = $("#pdImgMain").attr("src");
        $("#pdImgMain").attr("src", clickedSrc);
        $(this).attr("src", mainSrc);
      });
    }

    // -----------------------------------------------------------------------
    // 17. Modal Inquiry & Demo Form Submissions
    // -----------------------------------------------------------------------
    const modalEl = document.getElementById("siteVisitModal");
    if (modalEl) {
      modalEl.addEventListener("show.bs.modal", function () {
        if (lenisInstance) lenisInstance.stop();
      });
      modalEl.addEventListener("hidden.bs.modal", function () {
        if (lenisInstance && !$drawer.hasClass("open")) lenisInstance.start();
      });
    }

    $(document).on("click", ".js-open-inquiry", function () {
      const projectName = $(this).attr("data-project") || "General Property Inquiry";
      $("#modalProjectInput").val(projectName);
      if (modalEl && typeof bootstrap !== "undefined") {
        bootstrap.Modal.getOrCreateInstance(modalEl).show();
      }
    });

    $(".js-demo-form").on("submit", function (e) {
      e.preventDefault();
      const $form = $(this);
      const $btn = $form.find('button[type="submit"]');
      const originalHtml = $btn.html();
      $btn
        .prop("disabled", true)
        .html('<i class="fa-solid fa-spinner fa-spin me-2"></i> Submitting...');
      setTimeout(function () {
        $btn.prop("disabled", false).html(originalHtml);
        $form[0].reset();
        const $alert = $form.find(".js-form-feedback");
        if ($alert.length) {
          $alert
            .removeClass("d-none")
            .html(
              '<i class="fa-solid fa-circle-check me-2"></i> Thank you! Our Tasfia Landmark Concierge team will contact you shortly.'
            );
        }
      }, 550);
    });
  });
})(jQuery);
