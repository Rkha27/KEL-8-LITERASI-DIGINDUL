(() => {
  "use strict";

  const TWO_SAUCE_EXTRA = 0;
  const BASE_DELIVERY_FEE = 1000;
  const FLOOR_STEP_FEE = 500;
  const MAX_FLOOR = 8;
  const BUILDING_NAME = "Gedung Fakultas Sains dan Teknologi";
  const WARUNG_WA_NUMBER = "6281230951356";
  const STORAGE_CART_KEY = "titipdonk_cart_v1";
  const STORAGE_HISTORY_KEY = "titipdonk_orders_v1";

  // 9 Dressings matching Kantin Ambam sign (only for Nasi Chicken Celup)
  const SAUCES = [
    {
      id: "hot-lava",
      name: "Hot Lava",
      shortName: "Hot Lava",
      emoji: "🌋",
      heat: "Pedas Menyala",
      bg: "#fee2e2",
      desc: "Saus pedas kental berwarna merah pekat dengan sensasi panas gurih."
    },
    {
      id: "bbq",
      name: "BBQ",
      shortName: "BBQ",
      emoji: "🍖",
      heat: "Tidak Pedas",
      bg: "#f5e6d3",
      desc: "Dressing barbeku smokey manis gurih klasik favorit semua kalangan."
    },
    {
      id: "blackpapper",
      name: "Blackpapper",
      shortName: "Blackpapper",
      emoji: "🧄",
      heat: "Hangat Lada",
      bg: "#f3f4f6",
      desc: "Saus lada hitam gurih hangat dengan butiran merica hitam asli."
    },
    {
      id: "mentai",
      name: "Mentai",
      shortName: "Mentai",
      emoji: "🍣",
      heat: "Tidak Pedas",
      bg: "#ffe4e6",
      desc: "Dressing creamy coral khas mentai yang gurih lembut bikin nagih."
    },
    {
      id: "keju",
      name: "Keju",
      shortName: "Keju",
      emoji: "🧀",
      heat: "Tidak Pedas",
      bg: "#fef3c7",
      desc: "Saus keju creamy gurih lumer yang pas dipadukan dengan dressing pedas."
    },
    {
      id: "mayonaise",
      name: "Mayonaise",
      shortName: "Mayonaise",
      emoji: "🥣",
      heat: "Tidak Pedas",
      bg: "#fefce8",
      desc: "Dressing mayo lembut creamy untuk rasa gurih ringan klasik."
    },
    {
      id: "sambel-geprek",
      name: "Sambel Geprek",
      shortName: "Sambel Geprek",
      emoji: "🌶️",
      heat: "Pedas Nendang",
      bg: "#ffedd5",
      desc: "Sambal bawang rawit ulek pedas segar khas kantin kampus."
    },
    {
      id: "sambel-matah",
      name: "Sambel Matah",
      shortName: "Sambel Matah",
      emoji: "🧅",
      heat: "Pedas Segar",
      bg: "#fce7f3",
      desc: "Irisan bawang merah, cabai, dan serai wangi yang segar menggugah selera."
    },
    {
      id: "sambel-ijo",
      name: "Sambel Ijo",
      shortName: "Sambel Ijo",
      emoji: "🫑",
      heat: "Pedas Gurih",
      bg: "#dcfce7",
      desc: "Sambal cabai hijau gurih harum yang sedap disantap dengan nasi hangat."
    }
  ];

  // Exact menu list from Kantin Ambam board (only Nasi Chicken Celup has dressing!)
  const MENU_ITEMS = [
    {
      id: "celup-dada-paha",
      name: "Nasi Chicken Celup (Paha Bawah/Atas, Dada)",
      category: "celup",
      price: 13000,
      supportsSauce: true,
      hasDynamicPhotos: true,
      partOptions: ["Dada", "Paha Atas", "Paha Bawah"],
      badge: "Pakai Dressing • 1/2 Macam",
      image: "assets/dada-polos.jpg",
      desc: "Nasi putih hangat dengan ayam krispi pilihan (Paha Bawah, Paha Atas, atau Dada) + 1 atau 2 dressing."
    },
    {
      id: "celup-sayap",
      name: "Nasi Chicken Celup (Sayap)",
      category: "celup",
      price: 12000,
      supportsSauce: true,
      hasDynamicPhotos: true,
      fixedPartSlug: "sayap",
      badge: "Pakai Dressing • 1/2 Macam",
      image: "assets/sayap-polos.jpg",
      desc: "Nasi putih hangat dengan sayap ayam krispi renyah + 1 atau 2 macam dressing pilihan."
    },
    {
      id: "pok-pok",
      name: "Nasi Chicken Pok-Pok",
      category: "lainnya",
      price: 12000,
      supportsSauce: false,
      badge: "Tanpa Dressing",
      image: "assets/paket-mahasiswa.jpg",
      desc: "Nasi putih hangat dengan potongan ayam krispi pok-pok gurih sekali suap."
    },
    {
      id: "nasi-nugget",
      name: "Nasi Nugget",
      category: "lainnya",
      price: 12000,
      supportsSauce: false,
      badge: "Tanpa Dressing",
      image: "assets/nasi-nugget.jpg",
      desc: "Nasi putih hangat dengan nugget ayam goreng keemasan yang renyah."
    },
    {
      id: "nasi-gila",
      name: "Nasi Gila",
      category: "lainnya",
      price: 12000,
      supportsSauce: false,
      badge: "Tanpa Dressing",
      image: "assets/nasi-gila.jpg",
      desc: "Nasi putih dengan tumisan sosis, bakso, telur orak-arik, dan bumbu gurih pedas manis."
    }
  ];

  // Shared Helpers
  function formatRupiah(amount) {
    return "Rp " + Number(amount || 0).toLocaleString("id-ID");
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function loadStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors
    }
  }

  function getSauceById(id) {
    return SAUCES.find((s) => s.id === id) || null;
  }

  function getMenuById(id) {
    return MENU_ITEMS.find((m) => m.id === id) || null;
  }

  function calculateFloorFee(floor) {
    const safeFloor = Math.min(MAX_FLOOR, Math.max(1, Number(floor) || 1));
    return BASE_DELIVERY_FEE + (safeFloor - 1) * FLOOR_STEP_FEE;
  }

  // =========================================================================
  // PAGE 1: INTRO / SHOWCASE PAGE (NO PRICES)
  // =========================================================================
  function initIntroPage() {
    const introSauceGrid = document.getElementById("intro-sauce-grid");
    const introMenuGrid = document.getElementById("intro-menu-grid");
    const categoryTabs = document.querySelectorAll(".tab-btn");
    let activeCategory = "all";

    if (introSauceGrid) {
      introSauceGrid.innerHTML = SAUCES.map(
        (sauce) => `
          <article class="sauce-card">
            <div class="sauce-card-top">
              <div class="sauce-swatch" style="background:${sauce.bg}" aria-hidden="true">
                ${sauce.emoji}
              </div>
              <span class="sauce-heat">${escapeHtml(sauce.heat)}</span>
            </div>
            <h3>${escapeHtml(sauce.name)}</h3>
            <p>${escapeHtml(sauce.desc)}</p>
          </article>
        `
      ).join("");
    }

    function renderIntroMenu() {
      if (!introMenuGrid) return;
      const filtered = MENU_ITEMS.filter(
        (item) => activeCategory === "all" || item.category === activeCategory
      );

      introMenuGrid.innerHTML = filtered
        .map((item) => {
          const mediaHtml = item.image
            ? `<img src="${item.image}" alt="${escapeHtml(item.name)}" loading="lazy" />`
            : `<div class="menu-thumb-emoji" aria-hidden="true">${item.emoji || "🍗"}</div>`;

          const badgeHtml = item.badge
            ? `<span class="menu-badge ${item.supportsSauce ? "menu-badge-sauce" : ""}">${escapeHtml(item.badge)}</span>`
            : "";

          const typeLabel = item.supportsSauce
            ? "Bisa pilih 1 atau 2 dressing"
            : "Disajikan tanpa dressing";

          return `
            <article class="menu-card">
              <div class="menu-thumb">
                ${mediaHtml}
                ${badgeHtml}
              </div>
              <div class="menu-body">
                <h3>${escapeHtml(item.name)}</h3>
                <p>${escapeHtml(item.desc)}</p>
                <div class="menu-footer">
                  <span class="req-pill">${typeLabel}</span>
                </div>
              </div>
            </article>
          `;
        })
        .join("");
    }

    categoryTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        categoryTabs.forEach((t) => {
          t.classList.remove("active");
          t.setAttribute("aria-selected", "false");
        });
        tab.classList.add("active");
        tab.setAttribute("aria-selected", "true");
        activeCategory = tab.dataset.category;
        renderIntroMenu();
      });
    });

    renderIntroMenu();
  }

  // =========================================================================
  // PAGE 2: ORDER PAGE (WITH PRICES, REAL PHOTO SWITCHER, CART, FST 8F, QRIS)
  // =========================================================================
  function initOrderPage() {
    const state = {
      activeCategory: "all",
      searchQuery: "",
      selectedFloor: 1,
      cart: loadStorage(STORAGE_CART_KEY, []),
      history: loadStorage(STORAGE_HISTORY_KEY, []),
      customizer: {
        item: null,
        selectedPart: "",
        sauceCount: 1,
        sauce1: null,
        sauce2: null,
        activeSlot: 1,
        sauceStyle: "Siram Half-Half",
        note: "",
        qty: 1
      },
      lastReceipt: null
    };

    const el = {
      menuGrid: document.getElementById("menu-grid"),
      menuEmpty: document.getElementById("menu-empty"),
      menuSearch: document.getElementById("menu-search"),
      resetFilterBtn: document.getElementById("reset-filter-btn"),
      categoryTabs: document.querySelectorAll(".tab-btn"),

      navCartCount: document.getElementById("nav-cart-count"),
      mobileCartBar: document.getElementById("mobile-cart-bar"),
      mobileCartCount: document.getElementById("mobile-cart-count"),
      mobileCartTotal: document.getElementById("mobile-cart-total"),
      historyCount: document.getElementById("history-count"),

      backdrop: document.getElementById("backdrop"),
      cartDrawer: document.getElementById("cart-drawer"),
      openCartBtn: document.getElementById("open-cart-btn"),
      mobileOpenCart: document.getElementById("mobile-open-cart"),
      closeCartBtn: document.getElementById("close-cart-btn"),
      drawerSubtitle: document.getElementById("drawer-subtitle"),
      cartItemsContainer: document.getElementById("cart-items-container"),
      cartFooter: document.getElementById("cart-footer"),
      cartSubtotal: document.getElementById("cart-subtotal"),
      proceedCheckoutBtn: document.getElementById("proceed-checkout-btn"),

      sauceModal: document.getElementById("sauce-modal"),
      visualizerImg: document.getElementById("visualizer-img"),
      visualizerBadge: document.getElementById("visualizer-badge"),
      visualizerLegend: document.getElementById("visualizer-legend"),
      modalDishName: document.getElementById("modal-dish-name"),
      modalDishDesc: document.getElementById("modal-dish-desc"),
      modalDishBasePrice: document.getElementById("modal-dish-base-price"),
      partSelectorSection: document.getElementById("part-selector-section"),
      saucePickHeading: document.getElementById("sauce-pick-heading"),
      selectedSaucePreview: document.getElementById("selected-sauce-preview"),
      dualSlotBar: document.getElementById("dual-slot-bar"),
      slotBtn1: document.getElementById("slot-btn-1"),
      slotBtn2: document.getElementById("slot-btn-2"),
      slotVal1: document.getElementById("slot-val-1"),
      slotVal2: document.getElementById("slot-val-2"),
      saucePickerGrid: document.getElementById("sauce-picker-grid"),
      sauceStyleBox: document.getElementById("sauce-style-box"),
      itemNote: document.getElementById("item-note"),
      modalQtyMinus: document.getElementById("modal-qty-minus"),
      modalQtyPlus: document.getElementById("modal-qty-plus"),
      modalQtyValue: document.getElementById("modal-qty-value"),
      addCustomizedBtn: document.getElementById("add-customized-btn"),

      checkoutModal: document.getElementById("checkout-modal"),
      checkoutForm: document.getElementById("checkout-form"),
      custName: document.getElementById("cust-name"),
      custWa: document.getElementById("cust-wa"),
      floorGrid: document.getElementById("floor-grid"),
      selectedFloorPreview: document.getElementById("selected-floor-preview"),
      campusLocationDetail: document.getElementById("campus-location-detail"),
      paymentMethod: document.getElementById("payment-method"),
      checkoutItemsList: document.getElementById("checkout-items-list"),
      checkoutSubtotal: document.getElementById("checkout-subtotal"),
      checkoutDeliveryFee: document.getElementById("checkout-delivery-fee"),
      checkoutTotal: document.getElementById("checkout-total"),

      receiptModal: document.getElementById("receipt-modal"),
      receiptContent: document.getElementById("receipt-content"),
      copyReceiptBtn: document.getElementById("copy-receipt-btn"),
      sendWaBtn: document.getElementById("send-wa-btn"),

      historyModal: document.getElementById("history-modal"),
      openHistoryBtn: document.getElementById("open-history-btn"),
      historyList: document.getElementById("history-list"),

      toast: document.getElementById("toast")
    };

    let toastTimer = null;
    function showToast(message) {
      el.toast.textContent = message;
      el.toast.hidden = false;
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        el.toast.hidden = true;
      }, 2600);
    }

    // -----------------------------------------------------------------------
    // Real Photo Switcher for Nasi Chicken Celup (Part + 0, 1, or 2 Dressings!)
    // -----------------------------------------------------------------------
    function getPartSlug(c) {
      if (c.item?.fixedPartSlug) return c.item.fixedPartSlug;
      if (c.selectedPart === "Paha Atas") return "paha-atas";
      if (c.selectedPart === "Paha Bawah") return "paha-bawah";
      return "dada";
    }

    function resolveCelupPhoto(c) {
      if (!c.item || !c.item.hasDynamicPhotos) {
        return c.item?.image || "assets/sayap-polos.jpg";
      }

      const partSlug = getPartSlug(c);
      const s1 = c.sauce1;
      const s2 = c.sauce2;
      const isDual = c.sauceCount === 2;

      if (!isDual) {
        return s1
          ? `assets/celup/${partSlug}/${s1}.jpg`
          : `assets/celup/${partSlug}/polos.jpg`;
      }

      // If Pisah di Cup, keep crispy chicken plain photo for that part
      if (c.sauceStyle === "Pisah di Cup") {
        return `assets/celup/${partSlug}/polos.jpg`;
      }

      if (s1 && s2) {
        if (s1 === s2) {
          return `assets/celup/${partSlug}/${s1}.jpg`;
        }
        return `assets/celup/${partSlug}/mix-${s1}-${s2}.jpg`;
      }
      if (s1) {
        return `assets/celup/${partSlug}/${s1}.jpg`;
      }
      if (s2) {
        return `assets/celup/${partSlug}/${s2}.jpg`;
      }
      return `assets/celup/${partSlug}/polos.jpg`;
    }

    function updateDishPhotoStage() {
      const c = state.customizer;
      const s1 = c.sauce1 ? getSauceById(c.sauce1) : null;
      const s2 = c.sauce2 ? getSauceById(c.sauce2) : null;
      const isDual = c.sauceCount === 2;
      const partLabel = c.selectedPart || "Sayap";
      const targetSrc = resolveCelupPhoto(c);

      if (el.visualizerImg.getAttribute("src") !== targetSrc) {
        el.visualizerImg.setAttribute("src", targetSrc);
      }

      if (!isDual) {
        if (s1) {
          el.visualizerImg.alt = `${c.item.name} (${partLabel}) dengan dressing ${s1.name}`;
          el.visualizerBadge.textContent = `${s1.emoji} ${partLabel} • ${s1.name}`;
          el.visualizerLegend.textContent = `Foto menampilkan potongan ${partLabel} dengan dressing ${s1.name}. Ingin tambah 1 dressing lagi? Pilih "2 Macam Dressing (Mix)"!`;
        } else {
          el.visualizerImg.alt = `${c.item.name} (${partLabel}) polos tanpa dressing`;
          el.visualizerBadge.textContent = `🍚 ${partLabel} Polos — Belum ada dressing`;
          el.visualizerLegend.textContent = `Foto menampilkan potongan ${partLabel} & nasi polos. Klik dressing di bawah agar fotonya langsung berganti!`;
        }
      } else {
        if (s1 && s2) {
          el.visualizerImg.alt = `${c.item.name} (${partLabel}) mix ${s1.name} dan ${s2.name}`;
          el.visualizerBadge.textContent = `${partLabel}: ${s1.emoji} ${s1.shortName} + ${s2.emoji} ${s2.shortName}`;
          el.visualizerLegend.textContent =
            c.sauceStyle === "Pisah di Cup"
              ? `Ayam ${partLabel} disajikan polos renyah dengan 2 cup dressing terpisah: ${s1.shortName} & ${s2.shortName}.`
              : `Foto potongan ${partLabel}: sisi kiri ${s1.shortName} dan sisi kanan ${s2.shortName}!`;
        } else if (s1) {
          el.visualizerImg.alt = `${c.item.name} (${partLabel}) ${s1.name}`;
          el.visualizerBadge.textContent = `${partLabel}: ${s1.emoji} ${s1.shortName} + Pilih ke-2`;
          el.visualizerLegend.textContent = `Dressing pertama (${s1.shortName}) sudah terpasang pada potongan ${partLabel}. Klik 1 dressing lagi untuk melengkapi mix!`;
        } else {
          el.visualizerImg.alt = `${c.item.name} (${partLabel}) polos`;
          el.visualizerBadge.textContent = `🍚 ${partLabel} Polos — Pilih 2 Dressing`;
          el.visualizerLegend.textContent = `Pilih Dressing ke-1 dan Dressing ke-2 untuk potongan ${partLabel}!`;
        }
      }
    }

    // -----------------------------------------------------------------------
    // Menu Grid
    // -----------------------------------------------------------------------
    function renderMenu() {
      const query = state.searchQuery.trim().toLowerCase();
      const filtered = MENU_ITEMS.filter((item) => {
        const catMatch = state.activeCategory === "all" || item.category === state.activeCategory;
        const textMatch =
          !query ||
          item.name.toLowerCase().includes(query) ||
          item.desc.toLowerCase().includes(query);
        return catMatch && textMatch;
      });

      if (filtered.length === 0) {
        el.menuGrid.innerHTML = "";
        el.menuEmpty.hidden = false;
        return;
      }

      el.menuEmpty.hidden = true;
      el.menuGrid.innerHTML = filtered
        .map((item) => {
          const mediaHtml = item.image
            ? `<img src="${item.image}" alt="${escapeHtml(item.name)}" loading="lazy" />`
            : `<div class="menu-thumb-emoji" aria-hidden="true">${item.emoji || "🍗"}</div>`;

          const badgeHtml = item.badge
            ? `<span class="menu-badge ${item.supportsSauce ? "menu-badge-sauce" : ""}">${escapeHtml(item.badge)}</span>`
            : "";

          const actionBtn = item.supportsSauce
            ? `<button type="button" class="btn btn-primary btn-sm" data-open-sauce="${item.id}">
                 Pilih Dressing &amp; Pesan
               </button>`
            : `<button type="button" class="btn btn-outline btn-sm" data-quick-add="${item.id}">
                 + Tambah
               </button>`;

          return `
            <article class="menu-card">
              <div class="menu-thumb">
                ${mediaHtml}
                ${badgeHtml}
              </div>
              <div class="menu-body">
                <h3>${escapeHtml(item.name)}</h3>
                <p>${escapeHtml(item.desc)}</p>
                <div class="menu-footer">
                  <span class="menu-price">${formatRupiah(item.price)}</span>
                  ${actionBtn}
                </div>
              </div>
            </article>
          `;
        })
        .join("");
    }

    // -----------------------------------------------------------------------
    // Dressing Customizer Pop-up (Only for Nasi Chicken Celup)
    // -----------------------------------------------------------------------
    function openSauceModal(itemId, presetOptions = {}) {
      const item = getMenuById(itemId);
      if (!item || !item.supportsSauce) return;

      const defaultPart = item.partOptions ? item.partOptions[0] : "";

      state.customizer = {
        item,
        selectedPart: presetOptions.selectedPart || defaultPart,
        sauceCount: presetOptions.sauceCount || 1,
        sauce1: presetOptions.sauce1 || null,
        sauce2: presetOptions.sauce2 || null,
        activeSlot: presetOptions.activeSlot || 1,
        sauceStyle: presetOptions.sauceStyle || "Siram Half-Half",
        note: "",
        qty: 1
      };

      el.modalDishName.textContent = item.name;
      el.modalDishDesc.textContent = item.desc;
      el.modalDishBasePrice.textContent = formatRupiah(item.price);
      el.itemNote.value = "";

      // Show chicken part options if menu supports Paha Bawah / Paha Atas / Dada
      el.partSelectorSection.hidden = !item.partOptions;
      if (item.partOptions) {
        document.querySelectorAll('input[name="chicken-part"]').forEach((r) => {
          r.checked = r.value === state.customizer.selectedPart;
        });
      }

      document.querySelectorAll('input[name="sauce-count"]').forEach((r) => {
        r.checked = Number(r.value) === state.customizer.sauceCount;
      });
      document.querySelectorAll('input[name="sauce-style"]').forEach((r) => {
        r.checked = r.value === state.customizer.sauceStyle;
      });

      updateCustomizerUI();
      openModal(el.sauceModal);
    }

    function updateCustomizerUI() {
      const c = state.customizer;
      if (!c.item) return;

      const isDual = c.sauceCount === 2;
      el.dualSlotBar.hidden = !isDual;
      el.sauceStyleBox.hidden = !isDual;

      el.saucePickHeading.textContent = isDual
        ? `2. Pilih 2 Varian Dressing (Sedang memilih ke-${c.activeSlot})`
        : "2. Pilih 1 Varian Dressing";

      const s1 = c.sauce1 ? getSauceById(c.sauce1) : null;
      const s2 = c.sauce2 ? getSauceById(c.sauce2) : null;

      el.slotVal1.textContent = s1 ? `${s1.emoji} ${s1.shortName}` : "Belum dipilih";
      el.slotVal2.textContent = s2 ? `${s2.emoji} ${s2.shortName}` : "Belum dipilih";
      el.slotBtn1.classList.toggle("active", c.activeSlot === 1);
      el.slotBtn2.classList.toggle("active", c.activeSlot === 2);

      if (!isDual) {
        el.selectedSaucePreview.textContent = s1 ? s1.name : "Belum dipilih";
      } else if (s1 && s2) {
        el.selectedSaucePreview.textContent = `${s1.shortName} + ${s2.shortName}`;
      } else if (s1) {
        el.selectedSaucePreview.textContent = `${s1.shortName} + (Pilih ke-2)`;
      } else {
        el.selectedSaucePreview.textContent = "Pilih 2 dressing";
      }

      el.saucePickerGrid.innerHTML = SAUCES.map((sauce) => {
        const isSelected = isDual
          ? c.activeSlot === 1
            ? c.sauce1 === sauce.id
            : c.sauce2 === sauce.id
          : c.sauce1 === sauce.id;
        const isAlsoOtherSlot =
          isDual && (c.activeSlot === 1 ? c.sauce2 === sauce.id : c.sauce1 === sauce.id);

        return `
          <button
            type="button"
            class="sauce-pick-btn ${isSelected ? "selected" : ""}"
            data-pick-sauce="${sauce.id}"
          >
            <div class="sauce-pick-head">
              <span>${sauce.emoji}</span>
              ${isAlsoOtherSlot ? '<span class="req-pill">Slot lain</span>' : ""}
            </div>
            <span class="sauce-pick-name">${escapeHtml(sauce.shortName)}</span>
            <span class="sauce-pick-desc">${escapeHtml(sauce.heat)}</span>
          </button>
        `;
      }).join("");

      const unitPrice = c.item.price + (isDual ? TWO_SAUCE_EXTRA : 0);
      const totalPrice = unitPrice * c.qty;

      el.modalQtyValue.textContent = String(c.qty);
      const readyToAdd = isDual ? Boolean(s1 && s2) : Boolean(s1);
      el.addCustomizedBtn.textContent = readyToAdd
        ? `Tambah ke Keranjang — ${formatRupiah(totalPrice)}`
        : isDual && s1 && !s2
        ? "Pilih Dressing ke-2 Dulu"
        : "Pilih Dressing Dulu";

      updateDishPhotoStage();
    }

    function handlePickSauce(sauceId) {
      const c = state.customizer;
      if (c.sauceCount === 1) {
        c.sauce1 = sauceId;
      } else {
        if (c.activeSlot === 1) {
          c.sauce1 = sauceId;
          c.activeSlot = 2;
        } else {
          c.sauce2 = sauceId;
        }
      }
      updateCustomizerUI();
    }

    function addCustomizedToCart() {
      const c = state.customizer;
      if (!c.item) return;

      const isDual = c.sauceCount === 2;
      if (!c.sauce1) {
        showToast("Pilih dressing terlebih dahulu ya!");
        return;
      }
      if (isDual && !c.sauce2) {
        c.activeSlot = 2;
        updateCustomizerUI();
        showToast("Pilih dressing kedua dulu untuk mode 2 macam!");
        return;
      }

      const sauces = isDual ? [c.sauce1, c.sauce2] : [c.sauce1];
      const unitPrice = c.item.price + (isDual ? TWO_SAUCE_EXTRA : 0);
      const cleanNote = el.itemNote.value.trim();
      const displayName = c.selectedPart
        ? `Nasi Chicken Celup (${c.selectedPart})`
        : c.item.name;

      addToCart({
        itemId: c.item.id,
        name: displayName,
        supportsSauce: true,
        sauceCount: c.sauceCount,
        sauces,
        sauceStyle: isDual ? c.sauceStyle : "Siram Merata",
        note: cleanNote,
        unitPrice,
        qty: c.qty
      });

      closeAllOverlays();
      showToast(`${displayName} ditambahkan ke keranjang!`);
    }

    function quickAddSimpleItem(itemId) {
      const item = getMenuById(itemId);
      if (!item) return;

      addToCart({
        itemId: item.id,
        name: item.name,
        supportsSauce: false,
        sauceCount: 0,
        sauces: [],
        sauceStyle: "",
        note: "",
        unitPrice: item.price,
        qty: 1
      });

      showToast(`${item.name} ditambahkan!`);
    }

    function buildCartSignature(entry) {
      return [
        entry.itemId,
        entry.name,
        entry.sauceCount,
        entry.sauces.join(","),
        entry.sauceStyle,
        entry.note.toLowerCase()
      ].join("|");
    }

    function addToCart(newEntry) {
      const sig = buildCartSignature(newEntry);
      const existing = state.cart.find((c) => c.signature === sig);
      if (existing) {
        existing.qty += newEntry.qty;
      } else {
        state.cart.push({
          uid: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
          signature: sig,
          ...newEntry
        });
      }
      persistAndRenderCart();
    }

    function updateCartQty(uid, delta) {
      const idx = state.cart.findIndex((c) => c.uid === uid);
      if (idx === -1) return;
      state.cart[idx].qty += delta;
      if (state.cart[idx].qty <= 0) {
        state.cart.splice(idx, 1);
      }
      persistAndRenderCart();
    }

    function removeCartItem(uid) {
      state.cart = state.cart.filter((c) => c.uid !== uid);
      persistAndRenderCart();
    }

    function getCartTotals() {
      const totalQty = state.cart.reduce((sum, item) => sum + item.qty, 0);
      const subtotal = state.cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
      return { totalQty, subtotal };
    }

    function formatSauceText(cartItem) {
      if (!cartItem.supportsSauce || !cartItem.sauces.length) return "";
      const names = cartItem.sauces.map((id) => getSauceById(id)?.shortName || id);
      if (cartItem.sauceCount === 2) {
        return `2 Dressing: ${names[0]} + ${names[1]} (${cartItem.sauceStyle})`;
      }
      return `1 Dressing: ${names[0]}`;
    }

    function persistAndRenderCart() {
      saveStorage(STORAGE_CART_KEY, state.cart);
      renderCart();
    }

    function renderCart() {
      const { totalQty, subtotal } = getCartTotals();

      el.navCartCount.textContent = String(totalQty);
      el.mobileCartCount.textContent = `${totalQty} item`;
      el.mobileCartTotal.textContent = formatRupiah(subtotal);
      el.mobileCartBar.hidden = totalQty === 0;

      if (totalQty === 0) {
        el.drawerSubtitle.textContent = "Keranjang masih kosong";
        el.cartFooter.hidden = true;
        el.cartItemsContainer.innerHTML = `
          <div class="cart-empty">
            <div class="cart-empty-icon" aria-hidden="true">🐥</div>
            <h3>Belum ada pesanan</h3>
            <p>Yuk pesan Nasi Chicken Celup atau menu favorit Kantin Ambam lainnya!</p>
            <button type="button" class="btn btn-primary" id="empty-browse-btn">
              Lihat Daftar Menu
            </button>
          </div>
        `;
        return;
      }

      el.drawerSubtitle.textContent = `${totalQty} item siap dipesan`;
      el.cartFooter.hidden = false;
      el.cartSubtotal.textContent = formatRupiah(subtotal);

      el.cartItemsContainer.innerHTML = state.cart
        .map((item) => {
          const sauceText = formatSauceText(item);
          const metaChips = [];
          if (sauceText) {
            metaChips.push(`<span class="sauce-tag">${escapeHtml(sauceText)}</span>`);
          }
          const noteHtml = item.note
            ? `<div class="cart-item-note">Catatan: "${escapeHtml(item.note)}"</div>`
            : "";

          return `
            <div class="cart-item">
              <div class="cart-item-top">
                <h4>${escapeHtml(item.name)}</h4>
                <button
                  type="button"
                  class="remove-item-btn"
                  data-remove-uid="${item.uid}"
                  aria-label="Hapus ${escapeHtml(item.name)}"
                >
                  Hapus
                </button>
              </div>
              ${metaChips.length ? `<div class="cart-item-meta">${metaChips.join("")}</div>` : ""}
              ${noteHtml}
              <div class="cart-item-bottom">
                <div class="qty-control">
                  <button type="button" data-qty-uid="${item.uid}" data-delta="-1" aria-label="Kurangi">−</button>
                  <span>${item.qty}</span>
                  <button type="button" data-qty-uid="${item.uid}" data-delta="1" aria-label="Tambah">+</button>
                </div>
                <strong>${formatRupiah(item.unitPrice * item.qty)}</strong>
              </div>
            </div>
          `;
        })
        .join("");
    }

    // -----------------------------------------------------------------------
    // Checkout & 8-Floor FST Delivery
    // -----------------------------------------------------------------------
    function renderFloorGrid() {
      const floors = Array.from({ length: MAX_FLOOR }, (_, i) => i + 1);
      el.floorGrid.innerHTML = floors
        .map((floor) => {
          const fee = calculateFloorFee(floor);
          const isSelected = state.selectedFloor === floor;
          return `
            <button
              type="button"
              class="floor-btn ${isSelected ? "selected" : ""}"
              data-floor="${floor}"
              role="radio"
              aria-checked="${isSelected ? "true" : "false"}"
            >
              <strong>Lantai ${floor}</strong>
              <span>${formatRupiah(fee)}</span>
            </button>
          `;
        })
        .join("");
    }

    function openCheckoutModal() {
      if (state.cart.length === 0) return;
      closeCartDrawer();
      renderFloorGrid();
      updateCheckoutSummary();
      openModal(el.checkoutModal);
    }

    function updateCheckoutSummary() {
      const { subtotal } = getCartTotals();
      const floor = state.selectedFloor;
      const shippingFee = calculateFloorFee(floor);
      const grandTotal = subtotal + shippingFee;

      el.selectedFloorPreview.textContent = `Lantai ${floor} • Ongkir ${formatRupiah(shippingFee)}`;

      el.checkoutItemsList.innerHTML = state.cart
        .map((item) => {
          const sauceText = formatSauceText(item);
          return `
            <div class="checkout-line">
              <div>
                <strong>${item.qty}x ${escapeHtml(item.name)}</strong>
                ${sauceText ? `<small>${escapeHtml(sauceText)}</small>` : ""}
                ${item.note ? `<small>Catatan: ${escapeHtml(item.note)}</small>` : ""}
              </div>
              <span>${formatRupiah(item.unitPrice * item.qty)}</span>
            </div>
          `;
        })
        .join("");

      el.checkoutSubtotal.textContent = formatRupiah(subtotal);
      el.checkoutDeliveryFee.textContent = `${formatRupiah(shippingFee)} (Lt. ${floor})`;
      el.checkoutTotal.textContent = formatRupiah(grandTotal);
    }

    function handleCheckoutSubmit(event) {
      event.preventDefault();
      if (state.cart.length === 0) return;

      const name = el.custName.value.trim();
      const wa = el.custWa.value.trim();
      if (!name || !wa) {
        showToast("Mohon lengkapi nama dan nomor WhatsApp.");
        return;
      }

      const { subtotal } = getCartTotals();
      const floor = state.selectedFloor;
      const shippingFee = calculateFloorFee(floor);
      const grandTotal = subtotal + shippingFee;
      const detail = el.campusLocationDetail.value.trim();
      const locationText = `${BUILDING_NAME} — Lantai ${floor}${detail ? " (" + detail + ")" : ""}`;
      const orderNumber = "TD-" + String(Math.floor(100 + Math.random() * 900));

      const orderRecord = {
        orderNumber,
        createdAt: new Date().toLocaleString("id-ID", {
          day: "2-digit",
          month: "short",
          hour: "2-digit",
          minute: "2-digit"
        }),
        customerName: name,
        customerWa: wa,
        deliveryMethod: `Antar FST Lantai ${floor}`,
        floor,
        location: locationText,
        paymentMethod: el.paymentMethod.value,
        subtotal,
        shippingFee,
        total: grandTotal,
        items: state.cart.map((item) => ({ ...item }))
      };

      state.lastReceipt = orderRecord;
      state.history.unshift(orderRecord);
      state.history = state.history.slice(0, 10);
      saveStorage(STORAGE_HISTORY_KEY, state.history);
      updateHistoryCount();

      state.cart = [];
      persistAndRenderCart();

      renderReceipt(orderRecord);
      closeModal(el.checkoutModal);
      openModal(el.receiptModal);
    }

    function buildReceiptPlainText(order) {
      const lines = [
        `*PESANAN TITIPDONK (KANTIN AMBAM) — ${order.orderNumber}*`,
        `Waktu Pesan: ${order.createdAt}`,
        `Nama: ${order.customerName}`,
        `WhatsApp: ${order.customerWa}`,
        `Tujuan: ${order.location}`,
        `Pembayaran: ${order.paymentMethod}`,
        "",
        "*Detail Menu:*"
      ];

      order.items.forEach((item, index) => {
        const sauce = formatSauceText(item);
        lines.push(
          `${index + 1}. ${item.qty}x ${item.name} — ${formatRupiah(item.unitPrice * item.qty)}`
        );
        if (sauce) lines.push(`   [${sauce}]`);
        if (item.note) lines.push(`   Catatan: ${item.note}`);
      });

      lines.push("");
      lines.push(`Subtotal: ${formatRupiah(order.subtotal)}`);
      lines.push(`Ongkir: ${formatRupiah(order.shippingFee)}`);
      lines.push(`*Total Bayar: ${formatRupiah(order.total)}*`);
      return lines.join("\n");
    }

    function renderReceipt(order) {
      const itemsHtml = order.items
        .map((item) => {
          const sauce = formatSauceText(item);
          return `
            <div class="checkout-line">
              <div>
                <strong>${item.qty}x ${escapeHtml(item.name)}</strong>
                ${sauce ? `<small>${escapeHtml(sauce)}</small>` : ""}
                ${item.note ? `<small>Catatan: ${escapeHtml(item.note)}</small>` : ""}
              </div>
              <span>${formatRupiah(item.unitPrice * item.qty)}</span>
            </div>
          `;
        })
        .join("");

      const paymentBoxHtml =
        order.paymentMethod === "Transfer Bank / Dana"
          ? `
          <div class="transfer-info-box">
            <strong>🏦 Transfer Bank / DANA Kantin Ambam</strong>
            <span>DANA / Konfirmasi Transfer: <strong>0812-3095-1356 (a.n. TitipDonk / Kantin Ambam)</strong></span>
            <span>Nominal Transfer: <strong>${formatRupiah(order.total)}</strong></span>
          </div>
        `
          : `
          <div class="transfer-info-box">
            <strong>💵 Pembayaran Tunai (COD)</strong>
            <span>Siapkan uang tunai sebesar <strong>${formatRupiah(order.total)}</strong> saat kurir tiba di Lantai ${order.floor}.</span>
          </div>
        `;

      el.receiptContent.innerHTML = `
        <div class="receipt-queue-box">
          <span>NOMOR PESANAN DELIVERY</span>
          <strong>#${escapeHtml(order.orderNumber)}</strong>
          <span>Pesanan sedang disiapkan untuk diantar ke ${escapeHtml(order.location)}</span>
        </div>

        ${paymentBoxHtml}

        <div class="receipt-meta-grid">
          <div>
            <strong>Pemesan</strong>
            <span>${escapeHtml(order.customerName)}</span>
          </div>
          <div>
            <strong>Waktu Pesan</strong>
            <span>${escapeHtml(order.createdAt)}</span>
          </div>
          <div>
            <strong>Tujuan Antar</strong>
            <span>${escapeHtml(order.location)}</span>
          </div>
          <div>
            <strong>Pembayaran</strong>
            <span>${escapeHtml(order.paymentMethod)}</span>
          </div>
        </div>

        <div class="receipt-items">
          ${itemsHtml}
        </div>

        <div class="checkout-totals">
          <div class="summary-row">
            <span>Subtotal</span>
            <span>${formatRupiah(order.subtotal)}</span>
          </div>
          <div class="summary-row">
            <span>Ongkos Antar</span>
            <span>${formatRupiah(order.shippingFee)}</span>
          </div>
          <div class="summary-row total-row">
            <strong>Total Bayar</strong>
            <strong>${formatRupiah(order.total)}</strong>
          </div>
        </div>
      `;

      const waText = encodeURIComponent(buildReceiptPlainText(order));
      el.sendWaBtn.href = `https://wa.me/${WARUNG_WA_NUMBER}?text=${waText}`;
    }

    // -----------------------------------------------------------------------
    // Order History
    // -----------------------------------------------------------------------
    function updateHistoryCount() {
      const count = state.history.length;
      el.historyCount.textContent = String(count);
      el.historyCount.hidden = count === 0;
    }

    function renderHistoryModal() {
      if (state.history.length === 0) {
        el.historyList.innerHTML = `
          <div class="cart-empty">
            <div class="cart-empty-icon" aria-hidden="true">🧾</div>
            <p>Belum ada riwayat pesanan di browser ini.</p>
          </div>
        `;
        return;
      }

      el.historyList.innerHTML = state.history
        .map((order, index) => {
          const summaryText = order.items
            .map((it) => {
              const s = formatSauceText(it);
              return `${it.qty}x ${it.name}${s ? " (" + s + ")" : ""}`;
            })
            .join(", ");

          return `
            <article class="history-card">
              <div class="history-card-top">
                <strong>#${escapeHtml(order.orderNumber)} • ${escapeHtml(order.createdAt)}</strong>
                <strong>${formatRupiah(order.total)}</strong>
              </div>
              <div class="history-card-items">${escapeHtml(summaryText)}</div>
              <div class="history-card-top">
                <small>${escapeHtml(order.deliveryMethod)} • ${escapeHtml(order.paymentMethod)}</small>
                <button type="button" class="btn btn-outline btn-sm" data-reorder-idx="${index}">
                  Pesan Lagi
                </button>
              </div>
            </article>
          `;
        })
        .join("");
    }

    function reorderFromHistory(idx) {
      const order = state.history[idx];
      if (!order) return;

      order.items.forEach((item) => {
        addToCart({
          itemId: item.itemId,
          name: item.name,
          supportsSauce: item.supportsSauce,
          sauceCount: item.sauceCount,
          sauces: [...(item.sauces || [])],
          sauceStyle: item.sauceStyle || "",
          note: item.note || "",
          unitPrice: item.unitPrice,
          qty: item.qty
        });
      });

      closeModal(el.historyModal);
      openCartDrawer();
      showToast("Item dari riwayat dimasukkan ke keranjang!");
    }

    // -----------------------------------------------------------------------
    // Modal & Drawer Helpers
    // -----------------------------------------------------------------------
    function openCartDrawer() {
      closeAllModals();
      el.backdrop.hidden = false;
      el.cartDrawer.classList.add("open");
      el.cartDrawer.setAttribute("aria-hidden", "false");
    }

    function closeCartDrawer() {
      el.cartDrawer.classList.remove("open");
      el.cartDrawer.setAttribute("aria-hidden", "true");
      if (!hasOpenModal()) {
        el.backdrop.hidden = true;
      }
    }

    function openModal(modalEl) {
      closeCartDrawer();
      closeAllModals();
      el.backdrop.hidden = false;
      modalEl.hidden = false;
    }

    function closeModal(modalEl) {
      modalEl.hidden = true;
      if (!hasOpenModal() && !el.cartDrawer.classList.contains("open")) {
        el.backdrop.hidden = true;
      }
    }

    function closeAllModals() {
      [el.sauceModal, el.checkoutModal, el.receiptModal, el.historyModal].forEach((m) => {
        m.hidden = true;
      });
    }

    function hasOpenModal() {
      return [el.sauceModal, el.checkoutModal, el.receiptModal, el.historyModal].some(
        (m) => !m.hidden
      );
    }

    function closeAllOverlays() {
      closeAllModals();
      closeCartDrawer();
      el.backdrop.hidden = true;
    }

    // -----------------------------------------------------------------------
    // Event Listeners
    // -----------------------------------------------------------------------
    function bindEvents() {
      el.categoryTabs.forEach((tab) => {
        tab.addEventListener("click", () => {
          el.categoryTabs.forEach((t) => {
            t.classList.remove("active");
            t.setAttribute("aria-selected", "false");
          });
          tab.classList.add("active");
          tab.setAttribute("aria-selected", "true");
          state.activeCategory = tab.dataset.category;
          renderMenu();
        });
      });

      el.menuSearch.addEventListener("input", (e) => {
        state.searchQuery = e.target.value;
        renderMenu();
      });

      el.resetFilterBtn.addEventListener("click", () => {
        state.activeCategory = "all";
        state.searchQuery = "";
        el.menuSearch.value = "";
        el.categoryTabs.forEach((t) => {
          const isAll = t.dataset.category === "all";
          t.classList.toggle("active", isAll);
          t.setAttribute("aria-selected", isAll ? "true" : "false");
        });
        renderMenu();
      });

      el.menuGrid.addEventListener("click", (e) => {
        const sauceBtn = e.target.closest("[data-open-sauce]");
        if (sauceBtn) {
          openSauceModal(sauceBtn.dataset.openSauce);
          return;
        }
        const addBtn = e.target.closest("[data-quick-add]");
        if (addBtn) {
          quickAddSimpleItem(addBtn.dataset.quickAdd);
        }
      });

      document.querySelectorAll('input[name="chicken-part"]').forEach((radio) => {
        radio.addEventListener("change", (e) => {
          state.customizer.selectedPart = e.target.value;
          updateDishPhotoStage();
        });
      });

      document.querySelectorAll('input[name="sauce-count"]').forEach((radio) => {
        radio.addEventListener("change", (e) => {
          const nextCount = Number(e.target.value);
          state.customizer.sauceCount = nextCount;
          if (nextCount === 2) {
            state.customizer.activeSlot = state.customizer.sauce1 && !state.customizer.sauce2 ? 2 : 1;
          } else {
            state.customizer.activeSlot = 1;
          }
          updateCustomizerUI();
        });
      });

      document.querySelectorAll('input[name="sauce-style"]').forEach((radio) => {
        radio.addEventListener("change", (e) => {
          state.customizer.sauceStyle = e.target.value;
          updateDishPhotoStage();
        });
      });

      el.slotBtn1.addEventListener("click", () => {
        state.customizer.activeSlot = 1;
        updateCustomizerUI();
      });

      el.slotBtn2.addEventListener("click", () => {
        state.customizer.activeSlot = 2;
        updateCustomizerUI();
      });

      el.saucePickerGrid.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-pick-sauce]");
        if (!btn) return;
        handlePickSauce(btn.dataset.pickSauce);
      });

      el.modalQtyMinus.addEventListener("click", () => {
        if (state.customizer.qty > 1) {
          state.customizer.qty -= 1;
          updateCustomizerUI();
        }
      });

      el.modalQtyPlus.addEventListener("click", () => {
        state.customizer.qty += 1;
        updateCustomizerUI();
      });

      el.addCustomizedBtn.addEventListener("click", addCustomizedToCart);

      el.openCartBtn.addEventListener("click", openCartDrawer);
      el.mobileOpenCart.addEventListener("click", openCartDrawer);
      el.closeCartBtn.addEventListener("click", closeCartDrawer);

      el.cartItemsContainer.addEventListener("click", (e) => {
        if (e.target.id === "empty-browse-btn") {
          closeCartDrawer();
          document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" });
          return;
        }

        const qtyBtn = e.target.closest("[data-qty-uid]");
        if (qtyBtn) {
          updateCartQty(qtyBtn.dataset.qtyUid, Number(qtyBtn.dataset.delta));
          return;
        }

        const removeBtn = e.target.closest("[data-remove-uid]");
        if (removeBtn) {
          removeCartItem(removeBtn.dataset.removeUid);
        }
      });

      el.proceedCheckoutBtn.addEventListener("click", openCheckoutModal);

      el.floorGrid.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-floor]");
        if (!btn) return;
        state.selectedFloor = Number(btn.dataset.floor);
        renderFloorGrid();
        updateCheckoutSummary();
      });
      el.checkoutForm.addEventListener("submit", handleCheckoutSubmit);

      el.copyReceiptBtn.addEventListener("click", async () => {
        if (!state.lastReceipt) return;
        const text = buildReceiptPlainText(state.lastReceipt);
        try {
          await navigator.clipboard.writeText(text);
          showToast("Struk pesanan disalin ke clipboard!");
        } catch {
          showToast("Gagal menyalin otomatis. Gunakan tombol WhatsApp ya!");
        }
      });

      el.openHistoryBtn.addEventListener("click", () => {
        renderHistoryModal();
        openModal(el.historyModal);
      });

      el.historyList.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-reorder-idx]");
        if (!btn) return;
        reorderFromHistory(Number(btn.dataset.reorderIdx));
      });

      document.querySelectorAll("[data-close-modal]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const target = document.getElementById(btn.dataset.closeModal);
          if (target) closeModal(target);
        });
      });

      el.backdrop.addEventListener("click", closeAllOverlays);

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          closeAllOverlays();
        }
      });
    }

    renderMenu();
    renderCart();
    updateHistoryCount();
    bindEvents();
  }

  // Bootstrap based on active page
  const pageType = document.body?.dataset?.page;
  if (pageType === "intro") {
    initIntroPage();
  } else if (pageType === "order") {
    initOrderPage();
  }
})();
