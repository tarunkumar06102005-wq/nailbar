/* ==========================================================================
   NAIL BAR BY PAVITHRA MANJUNATH — Interactive UI Logic
   ========================================================================== */

(function () {
  const data = window.NAILBAR_DATA;
  if (!data) return;

  /* 1. Mobile Navigation Drawer */
  const menuBtn = document.getElementById("mobileMenuToggle");
  const drawer = document.getElementById("mobileDrawer");

  if (menuBtn && drawer) {
    const siteHeader = document.querySelector(".site-header");
    const syncDrawerTop = () => {
      if (siteHeader) {
        const bottom = Math.max(0, Math.round(siteHeader.getBoundingClientRect().bottom));
        drawer.style.top = `${bottom}px`;
      }
    };

    const toggleDrawer = (forceClose) => {
      const isOpen = typeof forceClose === "boolean" ? !forceClose : drawer.classList.contains("open");
      const next = !isOpen;
      if (next) syncDrawerTop();
      drawer.classList.toggle("open", next);
      drawer.setAttribute("aria-hidden", String(!next));
      menuBtn.setAttribute("aria-expanded", String(next));
      document.body.style.overflow = next ? "hidden" : "";
    };

    menuBtn.addEventListener("click", () => toggleDrawer());
    window.addEventListener("resize", () => {
      if (drawer.classList.contains("open")) syncDrawerTop();
    });
    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => toggleDrawer(true));
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && drawer.classList.contains("open")) {
        toggleDrawer(true);
      }
    });
  }

  /* 2. Render Core 6 Nail Services Cards (Home & Services Page) */
  function buildServiceCards(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = data.coreServices
      .map((service) => {
        const encodedService = encodeURIComponent(service.name);
        const waMsg = encodeURIComponent(
          `Hi Pavithra, I'd like to book ${service.name} at NAIL BAR Studio.`
        );
        return `
          <article class="service-menu-card">
            <div>
              <div class="service-card-top">
                <span class="service-num-badge">${service.num}</span>
                <span class="service-tag">${service.tag}</span>
              </div>
              <h3 style="margin-top: 1rem; margin-bottom: 0.45rem;">${service.name}</h3>
              <p style="margin: 0; font-size: 0.93rem; color: var(--ink-secondary);">${service.description}</p>
            </div>
            <div class="service-card-actions">
              <a href="connect.html?service=${encodedService}#book" class="btn btn-pink btn-sm">Book ${service.name} &rarr;</a>
              <a href="${data.brand.whatsappUrl}?text=${waMsg}" target="_blank" rel="noopener" class="btn btn-soft-pink btn-sm">WhatsApp</a>
            </div>
          </article>
        `;
      })
      .join("");
  }

  buildServiceCards("homeServicesGrid");
  buildServiceCards("fullServicesGrid");

  /* 3. Complementary Studio Treatments Chips */
  const addOnsList = document.getElementById("additionalTreatmentsList");
  if (addOnsList) {
    addOnsList.innerHTML = data.additionalTreatments
      .map(
        (item) =>
          `<li class="chip" style="background: rgba(255,255,255,0.08); border-color: rgba(255,133,184,0.35); color: #ffd3e6;">${item}</li>`
      )
      .join("");
  }

  /* 4. Academy Modules & Filterable Nail Art Syllabus (services.html) */
  const modulesGrid = document.getElementById("academyModulesGrid");
  if (modulesGrid) {
    modulesGrid.innerHTML = data.academyModules
      .map(
        (mod, idx) => `
          <div class="topic-pill">
            <span class="topic-cat"></span>
            <span><strong>${String(idx + 1).padStart(2, "0")}.</strong> ${mod}</span>
          </div>
        `
      )
      .join("");
  }

  const artGrid = document.getElementById("nailArtTopicsGrid");
  const artFilterBtns = document.querySelectorAll("[data-art-filter]");
  const artSearch = document.getElementById("artSearchInput");

  if (artGrid) {
    let activeCategory = "all";
    let searchTerm = "";

    const renderArtTopics = () => {
      const filtered = data.nailArtTopics.filter((item) => {
        const matchCat = activeCategory === "all" || item.category === activeCategory;
        const matchSearch = item.name.toLowerCase().includes(searchTerm.trim().toLowerCase());
        return matchCat && matchSearch;
      });

      if (!filtered.length) {
        artGrid.innerHTML = `<p style="grid-column: 1 / -1; color: var(--ink-muted);">No matching nail art style found. Try clearing your search filter.</p>`;
        return;
      }

      artGrid.innerHTML = filtered
        .map(
          (topic) => `
            <div class="topic-pill">
              <span class="topic-cat"></span>
              <span>${topic.name}</span>
            </div>
          `
        )
        .join("");
    };

    artFilterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        artFilterBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        activeCategory = btn.getAttribute("data-art-filter") || "all";
        renderArtTopics();
      });
    });

    if (artSearch) {
      artSearch.addEventListener("input", (event) => {
        searchTerm = event.target.value;
        renderArtTopics();
      });
    }

    renderArtTopics();
  }

  /* 5. Filterable Gallery & Lightbox Modal (gallery.html) */
  const galleryGrid = document.getElementById("galleryGrid");
  const galleryFilterBtns = document.querySelectorAll("[data-gallery-filter]");
  const lightbox = document.getElementById("galleryLightbox");
  const lightboxClose = document.getElementById("lightboxClose");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxBadge = document.getElementById("lightboxBadge");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxDesc = document.getElementById("lightboxDesc");
  const lightboxBookBtn = document.getElementById("lightboxBookBtn");
  const lightboxIgBtn = document.getElementById("lightboxIgBtn");

  if (galleryGrid) {
    let activeGalleryFilter = "all";

    const openLightbox = (item) => {
      if (!lightbox) return;
      lightboxImg.src = item.image;
      lightboxImg.alt = item.title;
      lightboxBadge.textContent = `${item.badge} · ${item.dateLabel || "@nail___bar_"}`;
      lightboxTitle.textContent = item.title;
      lightboxDesc.textContent = item.description;
      if (lightboxBookBtn) {
        const svc = encodeURIComponent(item.serviceMatch || "Gel Extensions");
        lightboxBookBtn.href = `connect.html?service=${svc}#book`;
      }
      if (lightboxIgBtn) {
        lightboxIgBtn.href = item.postUrl || data.brand.instagramUrl;
      }
      lightbox.classList.add("open");
      document.body.style.overflow = "hidden";
    };

    const closeLightbox = () => {
      if (!lightbox) return;
      lightbox.classList.remove("open");
      document.body.style.overflow = "";
    };

    if (lightboxClose && lightbox) {
      lightboxClose.addEventListener("click", closeLightbox);
      lightbox.addEventListener("click", (event) => {
        if (event.target === lightbox) closeLightbox();
      });
      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && lightbox.classList.contains("open")) {
          closeLightbox();
        }
      });
    }

    const renderGallery = () => {
      const items = data.galleryItems.filter(
        (item) => activeGalleryFilter === "all" || item.category === activeGalleryFilter
      );

      galleryGrid.innerHTML = items
        .map(
          (item) => `
            <article class="gallery-card" tabindex="0" data-gallery-id="${item.id}">
              <div class="gallery-thumb">
                <img src="${item.image}" alt="${item.title}" />
              </div>
              <div class="gallery-caption">
                <span class="badge">${item.badge}</span>
                <h3>${item.title}</h3>
                <p>${item.description}</p>
                <div style="margin-top: 0.75rem; display: flex; align-items: center; justify-content: space-between; font-size: 0.8rem; font-weight: 700; color: var(--pink-vivid);">
                  <span>${item.serviceMatch}</span>
                  <span>Tap to inspect &rarr;</span>
                </div>
              </div>
            </article>
          `
        )
        .join("");

      galleryGrid.querySelectorAll(".gallery-card").forEach((card) => {
        const id = card.getAttribute("data-gallery-id");
        const found = data.galleryItems.find((entry) => entry.id === id);
        if (!found) return;
        card.addEventListener("click", () => openLightbox(found));
        card.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openLightbox(found);
          }
        });
      });
    };

    galleryFilterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        galleryFilterBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        activeGalleryFilter = btn.getAttribute("data-gallery-filter") || "all";
        renderGallery();
      });
    });

    renderGallery();
  }

  /* 6. Booking & Enquiry Form + Query Param Pre-fill (connect.html) */
  const bookingForm = document.getElementById("bookingForm");
  if (bookingForm) {
    const params = new URLSearchParams(window.location.search);
    const serviceParam = params.get("service");
    const typeParam = params.get("type");

    const inquirySelect = document.getElementById("inquiryType");
    const serviceSelect = document.getElementById("serviceSelect");
    const feedback = document.getElementById("bookingFeedback");
    const copyBtn = document.getElementById("copyBookingBtn");

    if (typeParam && inquirySelect) {
      const option = Array.from(inquirySelect.options).find(
        (opt) => opt.value.toLowerCase() === typeParam.toLowerCase()
      );
      if (option) inquirySelect.value = option.value;
    }

    if (serviceParam && serviceSelect) {
      const option = Array.from(serviceSelect.options).find(
        (opt) => opt.value.toLowerCase() === serviceParam.toLowerCase()
      );
      if (option) serviceSelect.value = option.value;
    }

    if (inquirySelect && serviceSelect) {
      inquirySelect.addEventListener("change", () => {
        if (inquirySelect.value.includes("Academy")) {
          serviceSelect.value = "15-Day Basic to Advance Nail Technician Course";
        }
      });
    }

    const buildBookingText = () => {
      const type = inquirySelect ? inquirySelect.value : "Nail Service Appointment";
      const service = serviceSelect ? serviceSelect.value : "Gel Polish";
      const name = document.getElementById("clientName").value.trim() || "Guest";
      const phone = document.getElementById("clientPhone").value.trim() || "Not provided";
      const date = document.getElementById("preferredDate").value || "Flexible";
      const time = document.getElementById("preferredTime").value;
      const notes = document.getElementById("notes").value.trim();

      return [
        `Hello Pavithra (NAIL BAR Studio & Academy),`,
        `Type: ${type}`,
        `Selection: ${service}`,
        `Name: ${name}`,
        `Phone: ${phone}`,
        `Preferred Date: ${date}`,
        `Preferred Time: ${time}`,
        notes ? `Notes: ${notes}` : null
      ]
        .filter(Boolean)
        .join("\n");
    };

    bookingForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const messageText = buildBookingText();
      const waHref = `${data.brand.whatsappUrl}?text=${encodeURIComponent(messageText)}`;
      window.open(waHref, "_blank", "noopener");

      if (feedback) {
        feedback.innerHTML = `
          <strong>Booking summary prepared!</strong> Your WhatsApp message window has been opened for <strong>+91 76196 71758</strong>.
          If WhatsApp didn&rsquo;t open automatically, <a href="${waHref}" target="_blank" rel="noopener" style="text-decoration: underline; font-weight: 700;">click here to send on WhatsApp</a>.
        `;
        feedback.classList.add("visible");
      }
    });

    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        const messageText = buildBookingText();
        try {
          await navigator.clipboard.writeText(messageText);
          if (feedback) {
            feedback.textContent = "Booking details copied to clipboard! Paste into WhatsApp (+91 76196 71758) or Instagram DM (@nail___bar_).";
            feedback.classList.add("visible");
          }
        } catch {
          if (feedback) {
            feedback.textContent = messageText;
            feedback.classList.add("visible");
          }
        }
      });
    }
  }
})();
