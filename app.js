/* ==========================================================================
   Ваша Гармония — Интерактивная логика всех 8 страниц
   Квиз, фильтры, Подолог (33), Косметолог (12), калькулятор, БВИ ГОСТ, ИИ-бот
   ========================================================================== */

(function () {
  const DATA = window.HARMONY_DATA;

  // 1. Demo concept ribbon dismiss
  const ribbon = document.getElementById("demoRibbon");
  const ribbonClose = document.getElementById("demoRibbonClose");
  if (ribbon && sessionStorage.getItem("vg_ribbon_closed") === "1") {
    ribbon.style.display = "none";
  }
  if (ribbonClose && ribbon) {
    ribbonClose.addEventListener("click", () => {
      ribbon.style.display = "none";
      sessionStorage.setItem("vg_ribbon_closed", "1");
    });
  }

  // 2. BVI Accessibility Toggle (persisted across pages)
  const bviBtn = document.getElementById("bviToggle");
  function applyBvi(on) {
    document.body.classList.toggle("is-bvi", on);
    if (bviBtn) {
      bviBtn.setAttribute("aria-pressed", on ? "true" : "false");
      bviBtn.textContent = on ? "Обычная версия" : "Для слабовидящих";
    }
  }
  applyBvi(localStorage.getItem("vg_bvi") === "1");
  if (bviBtn) {
    bviBtn.addEventListener("click", () => {
      const next = !document.body.classList.contains("is-bvi");
      localStorage.setItem("vg_bvi", next ? "1" : "0");
      applyBvi(next);
    });
  }

  // 3. Mobile Navigation Drawer
  const burger = document.getElementById("burgerBtn");
  const mobileNav = document.getElementById("mobileNav");
  const mobileClose = document.getElementById("mobileNavClose");
  if (burger && mobileNav) {
    burger.addEventListener("click", () => mobileNav.classList.add("is-open"));
    mobileNav.addEventListener("click", (e) => {
      if (e.target === mobileNav) mobileNav.classList.remove("is-open");
    });
  }
  if (mobileClose && mobileNav) {
    mobileClose.addEventListener("click", () => mobileNav.classList.remove("is-open"));
  }

  // 4. Universal Booking Modal
  const modal = document.getElementById("bookingModal");
  const modalClose = document.getElementById("bookingModalClose");
  const bookingForm = document.getElementById("bookingForm");
  const bookingSuccess = document.getElementById("bookingSuccess");
  const bookingServiceInput = document.getElementById("bookingService");

  function openBooking(serviceName) {
    if (!modal) return;
    if (bookingServiceInput && serviceName) {
      let matched = false;
      for (const opt of bookingServiceInput.options) {
        if (opt.value === serviceName || opt.text.includes(serviceName)) {
          bookingServiceInput.value = opt.value;
          matched = true;
          break;
        }
      }
      if (!matched) {
        const customOpt = document.createElement("option");
        customOpt.value = serviceName;
        customOpt.textContent = serviceName;
        bookingServiceInput.appendChild(customOpt);
        bookingServiceInput.value = serviceName;
      }
    }
    if (bookingForm) bookingForm.style.display = "block";
    if (bookingSuccess) bookingSuccess.style.display = "none";
    modal.classList.add("is-open");
  }

  window.openBookingModal = openBooking;

  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-book]");
    if (trigger) {
      e.preventDefault();
      openBooking(trigger.getAttribute("data-book"));
    }
  });

  if (modalClose && modal) {
    modalClose.addEventListener("click", () => modal.classList.remove("is-open"));
  }
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.classList.remove("is-open");
    });
  }

  function wireForm(formEl, successEl) {
    if (!formEl) return;
    formEl.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(formEl);
      const name = fd.get("name") || "гость";
      const service = fd.get("service") || "Знакомство с Гармонией";
      const channel = fd.get("channel") || "WhatsApp";
      if (successEl) {
        const details = successEl.querySelector("[data-confirm-details]");
        if (details) {
          details.textContent = `${name}, заявка на «${service}» принята (демо-режим). В боевой версии администратор или ИИ-бот мгновенно подтвердит слот через ${channel}.`;
        }
        formEl.style.display = "none";
        successEl.style.display = "block";
      }
    });
  }
  wireForm(bookingForm, bookingSuccess);
  wireForm(document.getElementById("contactsBookingForm"), document.getElementById("contactsBookingSuccess"));

  // 5. Render Program Cards (Home featured + Programs catalog)
  function renderProgramCard(p) {
    const badgeCls = p.badgeStyle === "gold" ? "card__badge card__badge--gold" : "card__badge";
    return `
      <article class="card" data-cat="${p.category}">
        <div class="card__img">
          <img src="${p.image}" alt="${p.title}" loading="lazy">
          <span class="${badgeCls}">${p.badge}</span>
        </div>
        <div class="card__body">
          <h3 class="card__title">${p.title}</h3>
          <p class="card__desc">${p.subtitle}</p>
          <ul class="card__list">
            ${p.includes.map((i) => `<li>${i}</li>`).join("")}
          </ul>
          <div class="card__footer">
            <div class="price-box">
              <span class="price-box__old">${p.priceOld.toLocaleString("ru-RU")} ₽</span>
              <span class="price-box__now">${p.priceNow.toLocaleString("ru-RU")} ₽</span>
              <span class="price-box__sub">${p.duration} · ${p.courseNote}</span>
            </div>
            <button class="btn btn--primary btn--sm" data-book="${p.title} (${p.priceNow.toLocaleString("ru-RU")} ₽)">Записаться</button>
          </div>
        </div>
      </article>
    `;
  }

  const homeProgramsEl = document.getElementById("homeProgramsGrid");
  if (homeProgramsEl && DATA) {
    homeProgramsEl.innerHTML = DATA.programs.slice(0, 3).map(renderProgramCard).join("");
  }

  const allProgramsEl = document.getElementById("allProgramsGrid");
  if (allProgramsEl && DATA) {
    allProgramsEl.innerHTML = DATA.programs.map(renderProgramCard).join("");
    const filterBtns = document.querySelectorAll("[data-program-filter]");
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        filterBtns.forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        const cat = btn.getAttribute("data-program-filter");
        allProgramsEl.querySelectorAll(".card").forEach((card) => {
          card.style.display = cat === "all" || card.getAttribute("data-cat") === cat ? "flex" : "none";
        });
      });
    });
  }

  // 6. Universal Service Catalog Renderer (Cosmetology 12 + Podology 33)
  function renderServiceRow(item) {
    return `
      <div class="service-row">
        <div class="service-row__main">
          <div class="service-row__tags">
            <span class="code-pill">Код ${item.code}</span>
            <span class="cat-pill">${item.catLabel}</span>
            ${item.duration ? `<span class="dur-pill">⏱ ${item.duration}</span>` : ""}
          </div>
          <h3 class="service-row__title">${item.title}</h3>
          <p class="service-row__desc">${item.desc}</p>
        </div>
        <div class="service-row__side">
          <div class="service-row__price">${item.price.toLocaleString("ru-RU")} ₽</div>
          ${item.unitNote ? `<div class="service-row__unit">${item.unitNote}</div>` : ""}
          <button type="button" class="btn btn--primary btn--sm" data-book="[${item.code}] ${item.title} (${item.price.toLocaleString("ru-RU")} ₽)">Записаться</button>
        </div>
      </div>
    `;
  }

  function initServiceCatalog(listElId, items, filterAttr, searchInputId, countId) {
    const listEl = document.getElementById(listElId);
    if (!listEl || !items) return;
    let activeCat = "all";
    let query = "";

    function draw() {
      const q = query.trim().toLowerCase();
      const filtered = items.filter((item) => {
        const catOk = activeCat === "all" || item.cat === activeCat;
        const textOk = !q || item.title.toLowerCase().includes(q) || item.desc.toLowerCase().includes(q) || item.code.includes(q) || item.catLabel.toLowerCase().includes(q);
        return catOk && textOk;
      });
      if (countId) {
        const cEl = document.getElementById(countId);
        if (cEl) cEl.textContent = `Показано услуг: ${filtered.length} из ${items.length}`;
      }
      listEl.innerHTML = filtered.length
        ? filtered.map(renderServiceRow).join("")
        : `<div class="pillar-card" style="text-align:center;">По вашему запросу ничего не найдено. Попробуйте сбросить фильтр или написать в ИИ-консультант.</div>`;
    }

    document.querySelectorAll(`[${filterAttr}]`).forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(`[${filterAttr}]`).forEach((x) => x.classList.remove("is-active"));
        btn.classList.add("is-active");
        activeCat = btn.getAttribute(filterAttr);
        draw();
      });
    });

    if (searchInputId) {
      const inp = document.getElementById(searchInputId);
      if (inp) {
        inp.addEventListener("input", () => {
          query = inp.value;
          draw();
        });
      }
    }

    // Support quick problem-card jump filtering
    document.querySelectorAll(`[data-jump-${filterAttr}]`).forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetCat = btn.getAttribute(`data-jump-${filterAttr}`);
        const matchBtn = document.querySelector(`[${filterAttr}="${targetCat}"]`);
        if (matchBtn) matchBtn.click();
        listEl.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    draw();
  }

  if (DATA) {
    initServiceCatalog("cosmetologyList", DATA.cosmetology, "data-cosmo-filter", "cosmoSearch", "cosmoCount");
    initServiceCatalog("podologyList", DATA.podology, "data-podo-filter", "podoSearch", "podoCount");
  }

  // 6b. Biorevitalization Volume Estimator on cosmetology.html
  const biorevPrepSel = document.getElementById("biorevPrep");
  const biorevVolSel = document.getElementById("biorevVol");
  const biorevTotalEl = document.getElementById("biorevTotal");
  const biorevBookBtn = document.getElementById("biorevBookBtn");
  if (biorevPrepSel && biorevVolSel && biorevTotalEl) {
    function calcBiorev() {
      const rate01 = Number(biorevPrepSel.value);
      const prepName = biorevPrepSel.options[biorevPrepSel.selectedIndex].text.split(" —")[0];
      const ml = Number(biorevVolSel.value);
      const total = Math.round(rate01 * (ml * 10));
      biorevTotalEl.textContent = `${total.toLocaleString("ru-RU")} ₽`;
      if (biorevBookBtn) {
        biorevBookBtn.setAttribute("data-book", `Биоревитализация: ${prepName}, ${ml} мл (~${total.toLocaleString("ru-RU")} ₽)`);
      }
    }
    biorevPrepSel.addEventListener("change", calcBiorev);
    biorevVolSel.addEventListener("change", calcBiorev);
    calcBiorev();
  }

  // 7. Interactive 3-Step Quiz (Home Page — now includes Body, Cosmetology & Podology!)
  const quizRoot = document.getElementById("harmonyQuiz");
  if (quizRoot && DATA) {
    const state = { step: 0, goal: null, pace: null, extra: null };
    const steps = [
      {
        title: "Шаг 1 из 3 · Какое направление сейчас актуально?",
        key: "goal",
        options: [
          { value: "slim", title: "Коррекция фигуры (живот, бока, отёки)", sub: "LPG B-Flexy, прессотерапия, вибромассаж, обёртывания" },
          { value: "face", title: "Косметолог: уход, чистка или биоревитализация", sub: "Сияние кожи, лифтинг, УЗ-чистка, пилинг, массаж" },
          { value: "podo", title: "Подолог: вросший ноготь, стопы, мозоли", sub: "Титановая нить, UniBrace, медицинский педикюр, грибок" },
          { value: "recovery", title: "Бережное восстановление и релакс", sub: "После родов, снятие усталости или подарочный сертификат" }
        ]
      },
      {
        title: "Шаг 2 из 3 · Как комфортно начать?",
        key: "pace",
        options: [
          { value: "intro", title: "С первичного визита или консультации", sub: "Оценить специалиста, методику и получить точный план" },
          { value: "fast", title: "Сразу курс / комплекс с выгодой до 25%", sub: "Для максимально быстрого и стойкого эффекта" },
          { value: "steady", title: "Разовая процедура под конкретную задачу", sub: "Например, чистка лица, обработка ногтя или обёртывание" },
          { value: "evening", title: "Нужна запись на вечер после 17:00 или выходные", sub: "Подберём удобные окна без очередей" }
        ]
      },
      {
        title: "Шаг 3 из 3 · Нужна ли медицинская диагностика в МЦ «Ваш Доктор»?",
        key: "extra",
        options: [
          { value: "med", title: "Да, удобно сдать анализы / пройти врача рядом", sub: "Анализы на грибок, гормоны, УЗИ в том же здании" },
          { value: "spa", title: "Нужны только профильные процедуры", sub: "Комфорт, стерильность и чёткий результат" },
          { value: "gift", title: "Подбираю в подарок (сертификат)", sub: "Оформим бумажный или электронный сертификат от 2 000 ₽" },
          { value: "consult", title: "Решим со специалистом на месте", sub: "Без давления и навязывания лишних услуг" }
        ]
      }
    ];

    function renderQuiz() {
      if (state.step < steps.length) {
        const cur = steps[state.step];
        quizRoot.innerHTML = `
          <div class="quiz-progress">
            ${steps.map((_, idx) => `<div class="quiz-progress__bar ${idx <= state.step ? "is-done" : ""}"></div>`).join("")}
          </div>
          <h3>${cur.title}</h3>
          <div class="quiz-options">
            ${cur.options.map((o) => `
              <button type="button" class="quiz-option" data-qval="${o.value}">
                <div class="quiz-option__title">${o.title}</div>
                <div class="quiz-option__sub">${o.sub}</div>
              </button>
            `).join("")}
          </div>
          ${state.step > 0 ? `<button type="button" class="btn btn--soft btn--sm" id="quizBack">← Назад</button>` : ""}
        `;
        quizRoot.querySelectorAll("[data-qval]").forEach((btn) => {
          btn.addEventListener("click", () => {
            state[cur.key] = btn.getAttribute("data-qval");
            state.step += 1;
            renderQuiz();
          });
        });
        const backBtn = document.getElementById("quizBack");
        if (backBtn) {
          backBtn.addEventListener("click", () => {
            state.step -= 1;
            renderQuiz();
          });
        }
      } else {
        let title, desc, price, linkHref, linkText;
        if (state.goal === "podo") {
          title = "Приём подолога с обработкой (или гигиенический педикюр)";
          desc = "Консультация подолога с выполнением манипуляций — 500 ₽, комплексная обработка стопы — 2 500 ₽, безболезненная помощь при вросшем ногте — от 1 000 ₽.";
          price = "от 500 ₽";
          linkHref = "podology.html";
          linkText = "Открыть все 33 услуги подолога →";
        } else if (state.goal === "face") {
          title = "Уход косметолога: «Интенсивный лифтинг» или УЗ-чистка лица";
          desc = "60-минутная терапия «Интенсивный лифтинг» (2 500 ₽), «Сияние кожи» (2 000 ₽) или ультразвуковая чистка (1 800 ₽). Также доступна биоревитализация лица.";
          price = "от 1 800 ₽";
          linkHref = "cosmetology.html";
          linkText = "Смотреть страницу косметолога →";
        } else if (state.goal === "recovery") {
          title = "Восстановление и релакс («Знакомство» или Шоколадное обёртывание)";
          desc = "Мягкий старт: первый визит «Знакомство с Гармонией» (1 490 ₽) или шоколадное обёртывание 70 мин (2 100 ₽) для глубокого отдыха и тонуса кожи.";
          price = "от 1 490 ₽";
          linkHref = "programs.html";
          linkText = "Все программы коррекции →";
        } else {
          title = state.pace === "intro" ? "Знакомство с Гармонией (1-й визит)" : "Лёгкость и плоский силуэт (3-в-1)";
          desc = "LPG-массаж B-Flexy + вибромассаж Metlix/G5 + прессотерапия WR08 (+ бандажное обёртывание по показаниям). При курсе 10–15 визитов скидка до 25%.";
          price = state.pace === "intro" ? "1 490 ₽" : "2 490 ₽";
          linkHref = "prices.html";
          linkText = "Рассчитать курс в калькуляторе →";
        }

        quizRoot.innerHTML = `
          <div class="quiz-result">
            <span class="eyebrow">Персональная рекомендация готова</span>
            <h3>Вам идеально подойдёт: «${title}»</h3>
            <p style="margin:10px 0 18px;">${desc}</p>
            <div style="font-family:var(--font-serif); font-size:2rem; font-weight:700; color:#8F631C; margin-bottom:20px;">${price}</div>
            <div style="display:flex; gap:12px; flex-wrap:wrap;">
              <button type="button" class="btn btn--gold" data-book="${title} (${price})">Записаться на удобное время</button>
              <a href="${linkHref}" class="btn btn--outline">${linkText}</a>
              <button type="button" class="btn btn--soft btn--sm" id="quizRestart">Пройти заново</button>
            </div>
          </div>
        `;
        document.getElementById("quizRestart").addEventListener("click", () => {
          state.step = 0;
          renderQuiz();
        });
      }
    }
    renderQuiz();
  }

  // 8. Equipment Page Matrix
  const eqGrid = document.getElementById("equipmentGrid");
  if (eqGrid && DATA) {
    function renderEq(zone) {
      const list = zone === "all"
        ? DATA.equipment
        : DATA.equipment.filter((e) => e.zones.includes(zone));
      eqGrid.innerHTML = list.map((eq) => `
        <article class="card">
          ${eq.image ? `<div class="card__img"><img src="${eq.image}" alt="${eq.name}" loading="lazy"><span class="card__badge">${eq.tag}</span></div>` : ""}
          <div class="card__body">
            ${eq.image ? "" : `<span class="eyebrow">${eq.tag}</span>`}
            <h3 class="card__title">${eq.name}</h3>
            <p class="card__desc">${eq.summary}</p>
            <ul class="card__list">
              ${eq.benefits.map((b) => `<li>${b}</li>`).join("")}
            </ul>
            <p style="font-size:0.84rem; color:var(--muted); background:var(--bg); padding:12px 14px; border-radius:10px; margin-bottom:18px;">
              <strong>Ощущения:</strong> ${eq.feel}
            </p>
            <div class="card__footer">
              <div class="price-box">
                <span class="price-box__sub">Ориентир стоимости</span>
                <span class="price-box__now" style="font-size:1rem;">${eq.singlePrice}</span>
              </div>
              <button class="btn btn--outline btn--sm" data-book="Консультация по ${eq.name}">Подобрать курс</button>
            </div>
          </div>
        </article>
      `).join("");
    }
    renderEq("all");
    const eqBtns = document.querySelectorAll("[data-eq-filter]");
    eqBtns.forEach((b) => {
      b.addEventListener("click", () => {
        eqBtns.forEach((x) => x.classList.remove("is-active"));
        b.classList.add("is-active");
        renderEq(b.getAttribute("data-eq-filter"));
      });
    });
  }

  // 9. Prices Page: 3-tab full price view + Interactive Course Calculator
  const singlePricesEl = document.getElementById("singlePricesList");
  if (singlePricesEl && DATA) {
    singlePricesEl.innerHTML = DATA.singlePrices.map((item) => `
      <div class="price-row">
        <div>
          <div class="price-row__title">${item.title}</div>
          <div class="price-row__meta">${item.category} · ${item.meta}</div>
        </div>
        <div class="price-row__right">
          <div class="price-row__val">${item.price.toLocaleString("ru-RU")} ₽</div>
          <button class="btn btn--soft btn--sm" data-book="${item.title} (${item.price} ₽)">Записаться</button>
        </div>
      </div>
    `).join("");
  }

  const pricesCosmoEl = document.getElementById("pricesCosmoList");
  if (pricesCosmoEl && DATA) {
    pricesCosmoEl.innerHTML = DATA.cosmetology.map(renderServiceRow).join("");
  }

  const pricesPodoEl = document.getElementById("pricesPodoList");
  if (pricesPodoEl && DATA) {
    pricesPodoEl.innerHTML = DATA.podology.map(renderServiceRow).join("");
  }

  document.querySelectorAll("[data-price-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-price-tab]").forEach((x) => x.classList.remove("is-active"));
      btn.classList.add("is-active");
      const target = btn.getAttribute("data-price-tab");
      document.querySelectorAll("[data-price-panel]").forEach((panel) => {
        panel.style.display = panel.getAttribute("data-price-panel") === target ? "block" : "none";
      });
    });
  });

  const calcItemsEl = document.getElementById("calcItems");
  if (calcItemsEl && DATA) {
    const selectedIds = new Set(["lpg-45", "presso-30"]);
    let sessions = 10;
    const discountMap = { 1: 0, 5: 0.10, 10: 0.18, 15: 0.25 };

    function renderCalc() {
      calcItemsEl.innerHTML = DATA.singlePrices.map((item) => {
        const on = selectedIds.has(item.id);
        return `
          <div class="calc-item ${on ? "is-selected" : ""}" data-calc-id="${item.id}">
            <div>
              <div style="font-weight:700; color:var(--primary); font-size:0.94rem;">${item.title}</div>
              <div style="font-size:0.8rem; color:var(--muted);">${item.meta}</div>
            </div>
            <div style="font-weight:700; color:var(--primary); white-space:nowrap;">${item.price.toLocaleString("ru-RU")} ₽</div>
          </div>
        `;
      }).join("");

      calcItemsEl.querySelectorAll("[data-calc-id]").forEach((row) => {
        row.addEventListener("click", () => {
          const id = row.getAttribute("data-calc-id");
          if (selectedIds.has(id)) {
            if (selectedIds.size > 1) selectedIds.delete(id);
          } else {
            selectedIds.add(id);
          }
          renderCalc();
        });
      });

      const chosen = DATA.singlePrices.filter((x) => selectedIds.has(x.id));
      const perVisitBase = chosen.reduce((sum, x) => sum + x.price, 0);
      const disc = discountMap[sessions] || 0;
      const gross = perVisitBase * sessions;
      const savings = Math.round(gross * disc);
      const total = gross - savings;
      const perVisitFinal = Math.round(total / sessions);

      const summaryNames = chosen.map((x) => x.title.split(" (")[0]).join(" + ");
      document.getElementById("calcChosenNames").textContent = summaryNames;
      document.getElementById("calcBaseTotal").textContent = `${gross.toLocaleString("ru-RU")} ₽`;
      document.getElementById("calcSavings").textContent = savings > 0 ? `−${savings.toLocaleString("ru-RU")} ₽ (${Math.round(disc * 100)}%)` : "0 ₽";
      document.getElementById("calcPerVisit").textContent = `${perVisitFinal.toLocaleString("ru-RU")} ₽ / визит`;
      document.getElementById("calcFinalTotal").textContent = `${total.toLocaleString("ru-RU")} ₽`;

      const bookBtn = document.getElementById("calcBookBtn");
      if (bookBtn) {
        bookBtn.setAttribute("data-book", `Курс ${sessions} виз.: ${summaryNames} (${total.toLocaleString("ru-RU")} ₽)`);
      }
    }

    document.querySelectorAll("[data-calc-sess]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-calc-sess]").forEach((x) => x.classList.remove("is-active"));
        btn.classList.add("is-active");
        sessions = Number(btn.getAttribute("data-calc-sess"));
        renderCalc();
      });
    });

    renderCalc();
  }

  // 10. FAQ Accordion
  const faqRoot = document.getElementById("faqList");
  if (faqRoot && DATA) {
    faqRoot.innerHTML = DATA.faqs.map((f, idx) => `
      <div class="faq-item ${idx === 0 ? "is-open" : ""}">
        <button type="button" class="faq-q">
          <span>${f.q}</span>
          <span class="faq-icon">+</span>
        </button>
        <div class="faq-a">${f.a}</div>
      </div>
    `).join("");

    faqRoot.querySelectorAll(".faq-q").forEach((btn) => {
      btn.addEventListener("click", () => {
        btn.parentElement.classList.toggle("is-open");
      });
    });
  }

  // 11. Floating AI Consultant Widget («Гармония AI» — Body + Cosmetology + Podology!)
  const aiFab = document.getElementById("aiFab");
  const aiDrawer = document.getElementById("aiDrawer");
  const aiClose = document.getElementById("aiClose");
  const aiMessages = document.getElementById("aiMessages");
  const aiInput = document.getElementById("aiInput");
  const aiSend = document.getElementById("aiSend");

  function appendMsg(text, who) {
    if (!aiMessages) return;
    const div = document.createElement("div");
    div.className = `ai-msg ai-msg--${who}`;
    div.innerHTML = text;
    aiMessages.appendChild(div);
    aiMessages.scrollTop = aiMessages.scrollHeight;
  }

  function aiReply(q) {
    const t = q.toLowerCase();
    if (t.includes("подолог") || t.includes("ногот") || t.includes("врос") || t.includes("стоп") || t.includes("педикюр") || t.includes("грибок") || t.includes("мозол") || t.includes("трещин") || t.includes("нити") || t.includes("титан") || t.includes("скоб") || t.includes("бородавк")) {
      return `У нас ведёт приём профильный <strong>подолог</strong> (33 услуги по официальному прайсу):<br>• Консультация с манипуляциями — <strong>500 ₽</strong> (отдельно — 1 000 ₽)<br>• Вросший ноготь — от <strong>1 000 ₽</strong>, титановая нить — <strong>3 000 ₽</strong>, скоба UniBrace — <strong>4 000 ₽</strong><br>• Гигиенический педикюр / комплексная стопа — <strong>2 500 ₽</strong>, диабетическая стопа — <strong>4 000 ₽</strong><br>• Стержневая мозоль — <strong>1 000 ₽</strong>, грибок / онихомикоз — от <strong>2 000 ₽</strong>.<br><br><a href="podology.html" style="color:#8F631C; font-weight:700; text-decoration:underline;">Открыть все услуги подолога →</a>`;
    }
    if (t.includes("косметол") || t.includes("биоревитал") || t.includes("чистк") || t.includes("пилинг") || t.includes("лиц") || t.includes("морщин") || t.includes("альгинат") || t.includes("скино") || t.includes("тетраскил")) {
      return `На странице <strong>косметолога</strong> доступны реальные процедуры и цены:<br>• УЗ-чистка лица (60 мин) — <strong>1 800 ₽</strong><br>• Терапия «Сияние кожи» / «Возрождение» — <strong>2 000 ₽</strong>, «Интенсивный лифтинг» — <strong>2 500 ₽</strong><br>• Массаж лица + альгинатная маска — <strong>2 000 ₽</strong>, химический пилинг — <strong>2 000 ₽</strong><br>• Биоревитализация (Скино Про / Тетраскил) — от <strong>245 ₽ за 0,1 мл</strong> (~2 450–2 600 ₽/мл).<br><br><a href="cosmetology.html" style="color:#8F631C; font-weight:700; text-decoration:underline;">Открыть страницу косметолога →</a>`;
    }
    if (t.includes("обертыв") || t.includes("обёртыв") || t.includes("шоколад") || t.includes("бандаж")) {
      return `Делаем профессиональные обёртывания тела:<br>• <strong>Бандажное обёртывание</strong> (лимфодренаж и минус объёмы) — <strong>1 600 ₽</strong> (код 1090)<br>• <strong>Шоколадное обёртывание</strong> проблемных зон (70 мин) — <strong>2 100 ₽</strong> (код 1089).<br><br><a href="#" data-book="Обёртывание тела (бандажное / шоколадное)" style="color:#8F631C; font-weight:700; text-decoration:underline;">Записаться на обёртывание →</a>`;
    }
    if (t.includes("живот") || t.includes("похуд") || t.includes("объём") || t.includes("объем") || t.includes("бок") || t.includes("отёк") || t.includes("отек") || t.includes("целлюл") || t.includes("lpg")) {
      return `Для коррекции фигуры идеально работает комплекс <strong>«Лёгкость и плоский силуэт»</strong> (LPG B-Flexy + Metlix/G5 + прессотерапия WR08) за <strong>2 490 ₽</strong> или пробный визит <strong>«Знакомство с Гармонией» за 1 490 ₽</strong>.<br><br><a href="programs.html" style="color:#8F631C; font-weight:700; text-decoration:underline;">Смотреть программы коррекции →</a>`;
    }
    if (t.includes("цен") || t.includes("стоит") || t.includes("прайс") || t.includes("абонемент")) {
      return `Все официальные прайсы собраны на странице <strong>«Цены»</strong> (3 вкладки: Коррекция фигуры + калькулятор курса до −25%, Косметолог 1082–1093 и Подолог 1500–1532).<br><br><a href="prices.html" style="color:#8F631C; font-weight:700; text-decoration:underline;">Открыть все цены и калькулятор →</a>`;
    }
    if (t.includes("сертификат") || t.includes("подар")) {
      return `Мы оформляем бумажные и электронные <strong>подарочные сертификаты</strong> на любую программу (коррекция фигуры, косметолог, обёртывания, подолог) или на сумму от 2 000 ₽.<br><br><a href="#" data-book="Подарочный сертификат Ваша Гармония" style="color:#8F631C; font-weight:700; text-decoration:underline;">Оформить сертификат →</a>`;
    }
    return `С радостью помогу! Выберите направление: <strong>Коррекция фигуры</strong> (от 1 490 ₽), <strong>Косметолог</strong> (чистка, уходы, биоревитализация, обёртывания — от 1 000 ₽) или <strong>Подолог</strong> (33 услуги — от 500 ₽).<br><br><a href="#" data-book="Консультация специалиста Ваша Гармония" style="color:#8F631C; font-weight:700; text-decoration:underline;">Записаться онлайн →</a>`;
  }

  if (aiFab && aiDrawer) {
    aiFab.addEventListener("click", () => aiDrawer.classList.toggle("is-open"));
    if (aiClose) aiClose.addEventListener("click", () => aiDrawer.classList.remove("is-open"));
    document.querySelectorAll(".ai-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const q = chip.textContent;
        appendMsg(q, "user");
        setTimeout(() => appendMsg(aiReply(q), "bot"), 240);
      });
    });
    function sendCustom() {
      const val = (aiInput.value || "").trim();
      if (!val) return;
      appendMsg(val, "user");
      aiInput.value = "";
      setTimeout(() => appendMsg(aiReply(val), "bot"), 260);
    }
    if (aiSend) aiSend.addEventListener("click", sendCustom);
    if (aiInput) aiInput.addEventListener("keydown", (e) => { if (e.key === "Enter") sendCustom(); });
  }
})();
