/* ==========================================================================
   Ваша Гармония — Интерактивная логика всех 6 страниц
   Квиз, фильтры, матрица аппаратов, калькулятор курса, БВИ ГОСТ, модал, ИИ-бот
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

  // 6. Interactive 3-Step Quiz (Home Page)
  const quizRoot = document.getElementById("harmonyQuiz");
  if (quizRoot && DATA) {
    const state = { step: 0, goal: null, pace: null, extra: null };
    const steps = [
      {
        title: "Шаг 1 из 3 · Какая задача сейчас главная?",
        key: "goal",
        options: [
          { value: "slim", title: "Убрать объёмы (живот, бока, бёдра)", sub: "Снизить объёмы и подтянуть силуэт к сезону" },
          { value: "cellulite", title: "Снять отёчность и выровнять кожу", sub: "Лёгкость в ногах, лимфодренаж и антицеллюлит" },
          { value: "face", title: "Освежить и подтянуть лицо", sub: "Чёткий овал, сияние и уход без уколов" },
          { value: "recovery", title: "Бережное восстановление и тонус", sub: "После родов, нагрузок или для мягкого старта" }
        ]
      },
      {
        title: "Шаг 2 из 3 · Как комфортно посещать студию?",
        key: "pace",
        options: [
          { value: "intro", title: "Сначала попробовать 1 визит «Знакомство»", sub: "Оценить аппараты, атмосферу и мастера" },
          { value: "fast", title: "Интенсив: 2–3 раза в неделю (курс 10 визитов)", sub: "Максимально быстрый заметный результат, скидка 18%" },
          { value: "steady", title: "Спокойный ритм: 1–2 раза в неделю (5 визитов)", sub: "Мягкое преображение без спешки, скидка 10%" },
          { value: "evening", title: "Только вечером после 18:00 или в выходные", sub: "Подберём удобные окна без очередей" }
        ]
      },
      {
        title: "Шаг 3 из 3 · Интересен ли врачебный подход «Вашего Доктора»?",
        key: "extra",
        options: [
          { value: "med", title: "Да, хочу проверить причины отёков/веса", sub: "Удобно: анализы и врачи рядом в одном здании" },
          { value: "spa", title: "Нужны только аппаратные процедуры и уход", sub: "Чистая эстетика, комфорт и расслабление" },
          { value: "gift", title: "Подбираю в подарок (сертификат)", sub: "Оформим красивый сертификат в день обращения" },
          { value: "consult", title: "Посоветуюсь со специалистом на месте", sub: "Решим после бесплатной оценки на первом визите" }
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
        const map = {
          slim: DATA.programs.find((p) => p.id === "flat-belly"),
          cellulite: DATA.programs.find((p) => p.id === "anti-edema"),
          face: DATA.programs.find((p) => p.id === "face-glow"),
          recovery: DATA.programs.find((p) => p.id === "postpartum")
        };
        const match = state.pace === "intro" ? DATA.programs[0] : (map[state.goal] || DATA.programs[0]);
        const bonus = state.extra === "med"
          ? "Дополнительно подготовим короткий чек-лист обследований в МЦ «Ваш Доктор» (щитовидная железа, ферритин, витамин D)."
          : state.extra === "gift"
            ? "Оформим программу в виде именного подарочного сертификата с открытой датой."
            : "На первом визите зафиксируем стартовые замеры и составим комфортный график без навязывания.";

        quizRoot.innerHTML = `
          <div class="quiz-result">
            <span class="eyebrow" style="color:#F2D1A0;">Персональная рекомендация готова</span>
            <h3>Вам идеально подойдёт: «${match.title}»</h3>
            <p style="margin:10px 0 14px;">${match.subtitle}</p>
            <p style="font-size:0.9rem; margin-bottom:20px;">${bonus}</p>
            <div style="display:flex; align-items:center; gap:20px; flex-wrap:wrap; margin-bottom:22px;">
              <div>
                <div style="font-size:0.78rem; opacity:0.75;">Спеццена первого визита</div>
                <div style="font-family:var(--font-serif); font-size:2rem; font-weight:600;">${match.priceNow.toLocaleString("ru-RU")} ₽ <span style="font-size:1rem; text-decoration:line-through; opacity:0.6;">${match.priceOld.toLocaleString("ru-RU")} ₽</span></div>
              </div>
              <div>
                <div style="font-size:0.78rem; opacity:0.75;">Выгода при курсе 10 визитов</div>
                <div style="font-weight:700; color:#F2D1A0;">до 25% экономии</div>
              </div>
            </div>
            <div style="display:flex; gap:12px; flex-wrap:wrap;">
              <button type="button" class="btn btn--accent" data-book="${match.title} (из квиза — ${match.priceNow.toLocaleString("ru-RU")} ₽)">Зафиксировать цену и записаться</button>
              <button type="button" class="btn btn--soft" id="quizRestart">Пройти заново</button>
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

  // 7. Equipment Page Matrix
  const eqGrid = document.getElementById("equipmentGrid");
  if (eqGrid && DATA) {
    function renderEq(zone) {
      const list = zone === "all"
        ? DATA.equipment
        : DATA.equipment.filter((e) => e.zones.includes(zone));
      eqGrid.innerHTML = list.map((eq) => `
        <article class="card">
          <div class="card__body">
            <span class="eyebrow">${eq.tag}</span>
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

  // 8. Prices Page: Single Price List + Interactive Course Calculator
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

  // 9. FAQ Accordion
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

  // 10. Floating AI Consultant Widget («Гармония AI»)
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
    if (t.includes("живот") || t.includes("похуд") || t.includes("объём") || t.includes("объем") || t.includes("бок")) {
      return `Для уменьшения объёмов лучше всего работает комплекс <strong>«Лёгкость и плоский силуэт»</strong>: LPG B-Flexy + вибромассаж Metlix + прессотерапия WR08 (<strong>2 490 ₽</strong> вместо 3 550 ₽). <br><br><a href="#" data-book="Лёгкость и плоский силуэт (2 490 ₽)" style="color:#1D3C34; font-weight:700; text-decoration:underline;">Записаться на первый визит →</a>`;
    }
    if (t.includes("отёк") || t.includes("отек") || t.includes("целлюл") || t.includes("ног")) {
      return `При отёчности и целлюлите рекомендую программу <strong>«Детокс и гладкая кожа»</strong> (прессотерапия WR08 + Turbo G10) за <strong>2 190 ₽</strong> — лёгкость чувствуется уже после первого сеанса. <br><br><a href="#" data-book="Детокс и гладкая кожа (2 190 ₽)" style="color:#1D3C34; font-weight:700; text-decoration:underline;">Выбрать удобное время →</a>`;
    }
    if (t.includes("лиц") || t.includes("морщин") || t.includes("овал") || t.includes("кожа")) {
      return `Для лица без уколов и реабилитации идеально подходит <strong>«Сияние и лифтинг лица»</strong>: LPG лица B-Flexy (20 мин) + уход на греческой косметике Juliette Armand (<strong>2 600 ₽</strong>). <br><br><a href="#" data-book="Сияние и лифтинг лица (2 600 ₽)" style="color:#1D3C34; font-weight:700; text-decoration:underline;">Записаться на уход →</a>`;
    }
    if (t.includes("цен") || t.includes("стоит") || t.includes("прайс") || t.includes("абонемент")) {
      return `Первый визит <strong>«Знакомство с Гармонией»</strong> стоит <strong>1 490 ₽</strong> (диагностика + процедура). Разовый LPG тела — от 1 150 ₽, прессотерапия — 1 050 ₽. На курсы 5–15 сеансов действует выгода до <strong>25%</strong>. <br><br><a href="prices.html" style="color:#1D3C34; font-weight:700; text-decoration:underline;">Открыть калькулятор курса →</a>`;
    }
    if (t.includes("сертификат") || t.includes("подар")) {
      return `Мы оформляем бумажные и электронные <strong>подарочные сертификаты</strong> на любую программу или сумму от 2 000 ₽ — отличный подарок к праздникам! <br><br><a href="#" data-book="Подарочный сертификат Ваша Гармония" style="color:#1D3C34; font-weight:700; text-decoration:underline;">Оформить сертификат →</a>`;
    }
    if (t.includes("противопоказ") || t.includes("врач") || t.includes("лиценз")) {
      return `Мы работаем в экосистеме МЦ «Ваш Доктор» (медлицензия, рейтинг ★ 4,9). Перед стартом оцениваем противопоказания (острые воспаления, тромбофлебит, беременность и др.), а при желании можно сдать анализы или пройти врача в том же здании.`;
    }
    return `С радостью помогу! Самый комфортный первый шаг — программа <strong>«Знакомство с Гармонией» за 1 490 ₽</strong> (консультация + аппаратная процедура + персональный план без навязывания). <br><br><a href="#" data-book="Знакомство с Гармонией (1 490 ₽)" style="color:#1D3C34; font-weight:700; text-decoration:underline;">Записаться онлайн →</a>`;
  }

  if (aiFab && aiDrawer) {
    aiFab.addEventListener("click", () => aiDrawer.classList.toggle("is-open"));
    if (aiClose) aiClose.addEventListener("click", () => aiDrawer.classList.remove("is-open"));
    document.querySelectorAll(".ai-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const q = chip.textContent;
        appendMsg(q, "user");
        setTimeout(() => appendMsg(aiReply(q), "bot"), 260);
      });
    });
    function sendCustom() {
      const val = (aiInput.value || "").trim();
      if (!val) return;
      appendMsg(val, "user");
      aiInput.value = "";
      setTimeout(() => appendMsg(aiReply(val), "bot"), 280);
    }
    if (aiSend) aiSend.addEventListener("click", sendCustom);
    if (aiInput) aiInput.addEventListener("keydown", (e) => { if (e.key === "Enter") sendCustom(); });
  }
})();
