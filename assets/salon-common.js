/**
 * 共通インタラクション・ライブ編集反映・仮予約モーダルスクリプト
 */
(function () {
  const STORAGE_KEY = "salon_demo_custom_brand_v1";

  function getMergedData() {
    const base = window.SALON_DEFAULT_DATA || {};
    let overrides = {};
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) overrides = JSON.parse(raw);
    } catch (_) {}
    return {
      ...base,
      ...overrides,
      salon: {
        ...(base.salon || {}),
        ...(overrides.salon || {})
      }
    };
  }

  function applyBrandText(data) {
    document.querySelectorAll("[data-bind]").forEach((el) => {
      const key = el.getAttribute("data-bind");
      let val = "";
      if (key === "brandName") val = data.brandName;
      else if (key === "brandKana") val = data.brandKana;
      else if (key === "locationTag") val = data.locationTag;
      else if (key === "address") val = data.salon && data.salon.address;
      else if (key === "access") val = data.salon && data.salon.access;
      else if (key === "hours") val = data.salon && data.salon.hours;
      else if (key === "phone") val = data.salon && data.salon.phone;
      else if (key === "medical") val = data.salon && data.salon.medical;
      else if (key === "instagram") val = data.salon && data.salon.instagram;
      else if (key === "philosophyBody") val = data.philosophyBody;

      if (val) {
        el.textContent = val;
      }
    });

    // Update page title with custom brand name
    const themeTitle = document.body.getAttribute("data-theme-label") || "Beauty Salon";
    document.title = `${data.brandName} | ${themeTitle}`;
  }

  function initReveal() {
    const els = document.querySelectorAll("[data-reveal]");
    if (!els.length) return;
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    els.forEach((el) => io.observe(el));

    // Ensure elements already in viewport or near top show immediately
    setTimeout(() => {
      els.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 1.05) {
          el.classList.add("is-visible");
        }
      });
    }, 120);
  }

  function initFaq() {
    document.querySelectorAll("[data-faq-btn]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = btn.closest("[data-faq-item]");
        if (!item) return;
        const isOpen = item.classList.contains("is-open");
        item.parentElement
          .querySelectorAll("[data-faq-item].is-open")
          .forEach((openItem) => openItem.classList.remove("is-open"));
        if (!isOpen) item.classList.add("is-open");
      });
    });
  }

  function initBookingModal(data) {
    const isDark = document.body.getAttribute("data-modal-tone") === "dark";
    const style = document.createElement("style");
    style.textContent = `
      .sl-modal-backdrop {
        position: fixed; inset: 0; z-index: 9999;
        background: rgba(12, 12, 14, 0.68);
        backdrop-filter: blur(8px);
        display: none; align-items: center; justify-content: center;
        padding: 20px;
        opacity: 0; transition: opacity 0.25s ease;
      }
      .sl-modal-backdrop.is-open { display: flex; opacity: 1; }
      .sl-modal-card {
        width: 100%; max-width: 480px;
        max-height: 90dvh; overflow-y: auto;
        background: ${isDark ? "#151518" : "#ffffff"};
        color: ${isDark ? "#f4f2ed" : "#181818"};
        border: 1px solid ${isDark ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.1)"};
        border-radius: 16px;
        padding: 28px 26px;
        box-shadow: 0 24px 60px rgba(0,0,0,0.28);
        font-family: "Noto Sans JP", "Hiragino Sans", sans-serif;
        position: relative;
      }
      @media (max-width: 540px) {
        .sl-modal-backdrop { padding: 12px; align-items: flex-end; }
        .sl-modal-card { padding: 24px 18px 26px; border-radius: 18px; }
        .sl-form-grid { grid-template-columns: 1fr !important; }
        .sl-form-input, .sl-form-select { font-size: 16px !important; }
      }
      .sl-modal-close {
        position: absolute; top: 16px; right: 16px;
        width: 34px; height: 34px; border-radius: 999px;
        border: 1px solid ${isDark ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.12)"};
        background: transparent; color: inherit; font-size: 18px;
        cursor: pointer; display: grid; place-items: center;
      }
      .sl-modal-eyebrow {
        font-size: 11px; letter-spacing: 0.18em; text-transform: uppercase;
        opacity: 0.65; margin: 0 0 6px;
      }
      .sl-modal-title {
        font-size: 20px; font-weight: 600; margin: 0 0 18px; letter-spacing: 0.04em;
      }
      .sl-form-row { margin-bottom: 14px; }
      .sl-form-label {
        display: block; font-size: 12px; font-weight: 500;
        margin-bottom: 6px; opacity: 0.8;
      }
      .sl-form-input, .sl-form-select {
        width: 100%; box-sizing: border-box;
        padding: 11px 13px; border-radius: 8px;
        border: 1px solid ${isDark ? "rgba(255,255,255,0.18)" : "rgba(0,0,0,0.16)"};
        background: ${isDark ? "#1e1e22" : "#faf9f7"};
        color: inherit; font-size: 14px; outline: none;
      }
      .sl-form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
      .sl-form-submit {
        width: 100%; margin-top: 8px; padding: 13px 18px;
        border: none; border-radius: 999px;
        background: ${isDark ? "#d6c5a3" : "#181818"};
        color: ${isDark ? "#121214" : "#ffffff"};
        font-size: 13px; font-weight: 600; letter-spacing: 0.12em;
        cursor: pointer; transition: opacity 0.2s;
      }
      .sl-form-submit:hover { opacity: 0.88; }
      .sl-modal-note {
        font-size: 11px; opacity: 0.6; margin-top: 12px; text-align: center; line-height: 1.5;
      }
      .sl-modal-done { text-align: center; padding: 16px 0 6px; }
      .sl-modal-done h4 { font-size: 18px; margin: 0 0 10px; }
      .sl-modal-done p { font-size: 13px; opacity: 0.78; line-height: 1.7; margin: 0 0 18px; }
    `;
    document.head.appendChild(style);

    const modal = document.createElement("div");
    modal.className = "sl-modal-backdrop";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.innerHTML = `
      <div class="sl-modal-card">
        <button class="sl-modal-close" type="button" aria-label="閉じる">×</button>
        <div class="sl-modal-form-wrap">
          <p class="sl-modal-eyebrow">RESERVATION (DEMO)</p>
          <h3 class="sl-modal-title"><span data-bind="brandName">${data.brandName}</span> ご予約リクエスト</h3>
          <form class="sl-booking-form">
            <div class="sl-form-row">
              <label class="sl-form-label">ご希望メニュー</label>
              <select class="sl-form-select" name="menu">
                <option value="LED｜CLEAR LED 脱毛（¥4,400〜）">LED｜CLEAR LED 脱毛（¥4,400〜）</option>
                <option value="FACIAL｜毛穴洗浄 & 水光フェイシャル（¥8,800）">FACIAL｜毛穴洗浄 & 水光フェイシャル（¥8,800）</option>
                <option value="AROMA｜南国アロマボディケア（¥9,500）">AROMA｜南国アロマボディケア（¥9,500）</option>
                <option value="HEADSPA｜ドライヘッドスパ（¥6,800）">HEADSPA｜ドライヘッドスパ（¥6,800）</option>
                <option value="EYE｜眉毛デザイン・HBL（¥5,800）">EYE｜眉毛デザイン・HBL（¥5,800）</option>
                <option value="BODY｜巡りボディケア（¥9,500）">BODY｜巡りボディケア（¥9,500）</option>
              </select>
            </div>
            <div class="sl-form-grid">
              <div class="sl-form-row">
                <label class="sl-form-label">ご希望日</label>
                <input class="sl-form-input" type="date" name="date" required />
              </div>
              <div class="sl-form-row">
                <label class="sl-form-label">時間帯</label>
                <select class="sl-form-select" name="time">
                  <option>10:00〜12:00</option>
                  <option>13:00〜15:00</option>
                  <option>16:00〜18:00</option>
                  <option>18:30〜20:00</option>
                </select>
              </div>
            </div>
            <div class="sl-form-row">
              <label class="sl-form-label">お名前（仮入力でOK）</label>
              <input class="sl-form-input" type="text" name="name" placeholder="例：山田 花子" required />
            </div>
            <button class="sl-form-submit" type="submit">この内容で仮予約を確認する</button>
            <p class="sl-modal-note">※こちらはデザイン確認用の仮フォームです。実際の送信は行われません。</p>
          </form>
        </div>
        <div class="sl-modal-done" style="display:none;">
          <h4>仮予約リクエストを受け付けました</h4>
          <p class="sl-done-summary"></p>
          <button class="sl-form-submit sl-done-close" type="button">サイトに戻る</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const dateInput = modal.querySelector('input[type="date"]');
    if (dateInput) {
      const tomorrow = new Date(Date.now() + 86400000);
      dateInput.value = tomorrow.toISOString().split("T")[0];
    }

    const formWrap = modal.querySelector(".sl-modal-form-wrap");
    const doneWrap = modal.querySelector(".sl-modal-done");
    const doneSummary = modal.querySelector(".sl-done-summary");
    const menuSelect = modal.querySelector('select[name="menu"]');

    function openModal(preselectMenu) {
      formWrap.style.display = "block";
      doneWrap.style.display = "none";
      if (preselectMenu && menuSelect) {
        for (const opt of menuSelect.options) {
          if (opt.value.includes(preselectMenu)) {
            opt.selected = true;
            break;
          }
        }
      }
      modal.classList.add("is-open");
    }

    function closeModal() {
      modal.classList.remove("is-open");
    }

    modal.querySelector(".sl-modal-close").addEventListener("click", closeModal);
    modal.querySelector(".sl-done-close").addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });

    modal.querySelector(".sl-booking-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      doneSummary.innerHTML = `${fd.get("name")} 様<br><strong>${fd.get("menu")}</strong><br>${fd.get("date")} ${fd.get("time")} にて確認画面のイメージを表示しました。`;
      formWrap.style.display = "none";
      doneWrap.style.display = "block";
    });

    document.querySelectorAll("[data-open-reserve]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        openModal(btn.getAttribute("data-open-reserve"));
      });
    });

    document.querySelectorAll("[data-open-line]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        formWrap.style.display = "none";
        doneWrap.style.display = "block";
        doneSummary.innerHTML = `<strong>LINE公式アカウント予約（デモ）</strong><br>友だち追加後、トーク画面の「予約メニュー」から24時間いつでも空き状況のご確認・ご予約が可能です。`;
        modal.classList.add("is-open");
      });
    });
  }

  function initMessageSync() {
    window.addEventListener("message", (event) => {
      if (!event.data || event.data.type !== "SALON_UPDATE_DATA") return;
      const merged = {
        ...(window.SALON_DEFAULT_DATA || {}),
        ...(event.data.payload || {}),
        salon: {
          ...((window.SALON_DEFAULT_DATA || {}).salon || {}),
          ...((event.data.payload || {}).salon || {})
        }
      };
      applyBrandText(merged);
    });
  }

  function initMobileNav() {
    const btn = document.querySelector("[data-mob-menu-btn]");
    const drawer = document.querySelector("[data-mob-drawer]");
    if (!btn || !drawer) return;

    function setOpen(open) {
      drawer.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.style.overflow = open ? "hidden" : "";
    }

    btn.addEventListener("click", () => {
      setOpen(!drawer.classList.contains("is-open"));
    });

    drawer.querySelectorAll("a, button").forEach((el) => {
      el.addEventListener("click", () => setOpen(false));
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const data = getMergedData();
    applyBrandText(data);
    initReveal();
    initFaq();
    initMobileNav();
    initBookingModal(data);
    initMessageSync();
  });
})();
