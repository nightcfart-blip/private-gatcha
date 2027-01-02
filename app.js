
(() => {

    "use strict";

    // =====================================================
    // DATA / STATE
    // =====================================================

    const DATA = window.ARCHIVE_DATA;

    const {
        CONFIG,
        RARITIES,
        FINISHES,
        DEFAULT_CARD,
        DEFAULT_EFFECT,
        DEFAULT_SETTINGS,
        DEFAULT_STATS,
        SORT_OPTIONS
    } = DATA;

    const $ = id => document.getElementById(id);

    const clone = value => JSON.parse(JSON.stringify(value));

    const state = {

        db: null,

        cards: [],
        collection: new Map(),

        artwork: new Map(),
        artworkURLs: new Map(),

        stats: clone(DEFAULT_STATS),
        settings: clone(DEFAULT_SETTINGS),

        page: "roll",

        busy: false,
        rolling: false,

        lastRoll: null,

        editor: {

            id: null,
            familyId: null,

            artworkId: null,

            pendingArtwork: null,
            pendingURL: null,

            effect: clone(DEFAULT_EFFECT)

        },

        filters: {

            collection: {
                search: "",
                rarity: "all",
                finish: "all",
                series: "all",
                sort: "newest"
            },

            index: {
                search: "",
                rarity: "all",
                finish: "all",
                series: "all",
                sort: "rarity-desc"
            }

        }

    };


    // =====================================================
    // GENERAL UTILITIES
    // =====================================================

    function uid() {

        if (crypto.randomUUID) {
            return crypto.randomUUID();
        }

        return Array.from(
            crypto.getRandomValues(new Uint8Array(16)),
            n => n.toString(16).padStart(2, "0")
        ).join("");

    }

    function escapeHTML(value = "") {

        return String(value ?? "").replace(
            /[&<>"']/g,
            char => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            })[char]
        );

    }

    function clamp(value, min, max, fallback) {

        const number = Number(value);

        if (!Number.isFinite(number)) {
            return fallback;
        }

        return Math.min(max, Math.max(min, number));

    }

    function rarityOf(id) {

        return RARITIES.find(r => r.id === id)
            || RARITIES[0];

    }

    function finishOf(id) {

        return FINISHES.find(f => f.id === id)
            || FINISHES[0];

    }

    function formatNumber(number) {

        return Number(number || 0).toLocaleString();

    }

    function formatChance(number) {

        if (!Number.isFinite(number) || number <= 0) {
            return "0%";
        }

        return Number(number.toPrecision(6)) + "%";

    }

    function formatOdds(chance) {

        if (!chance || chance <= 0) {
            return "Unavailable";
        }

        return "1 in " + formatNumber(
            Math.max(1, Math.round(100 / chance))
        );

    }

    function formatDate(value) {

        if (!value) return "—";

        const date = new Date(value);

        return Number.isNaN(date.getTime())
            ? "—"
            : date.toLocaleDateString();

    }

    function formatBytes(bytes) {

        if (!bytes) return "0 KB";

        if (bytes < 1024 * 1024) {
            return (bytes / 1024).toFixed(1) + " KB";
        }

        return (bytes / 1024 / 1024).toFixed(2) + " MB";

    }

    function random() {

        const value = new Uint32Array(1);

        crypto.getRandomValues(value);

        return value[0] / 4294967296;

    }

    function wait(ms) {

        return new Promise(resolve => setTimeout(resolve, ms));

    }

    function emptyState(title, description) {

        return `
            <div class="empty-state">
                <strong>${escapeHTML(title)}</strong>
                <span>${escapeHTML(description)}</span>
            </div>
        `;

    }

    function toast(message, type = "success") {

        const element = document.createElement("div");

        element.className = `toast ${type}`;
        element.textContent = message;

        $("toastContainer").append(element);

        setTimeout(() => element.remove(), 4000);

    }

    function reportError(error) {

        console.error(error);

        toast(
            error?.message || "An unexpected error occurred.",
            "error"
        );

    }

    async function runExclusive(task) {

        if (state.busy || state.rolling) return;

        state.busy = true;
        updateActionState();

        try {

            await task();

        } catch (error) {

            reportError(error);

        } finally {

            state.busy = false;
            updateActionState();

        }

    }

    function updateActionState() {

        const locked = state.busy || state.rolling;

        document.querySelectorAll(
            "#cardForm input, #cardForm select, #cardForm textarea"
        ).forEach(element => {

            element.disabled = locked;

        });

        document.querySelectorAll(
            ".editor-actions button, " +
            "#newCardButton, #removeArtworkButton, " +
            "#exportButton, #importButton, " +
            "#resetProgressButton, #resetArchiveButton"
        ).forEach(element => {

            element.disabled = locked;

        });

        $("rollButton").disabled =
            locked || buildPool().groups.length === 0;

    }


    // =====================================================
    // DATA NORMALIZATION / BACKWARD COMPATIBILITY
    // =====================================================

    function normalizeEffect(effect) {

        const source =
            effect && typeof effect === "object"
                ? effect
                : {};

        return {

            id:
                typeof source.id === "string"
                    ? source.id
                    : "none",

            settings: {

                ...clone(DEFAULT_EFFECT.settings),

                ...(
                    source.settings &&
                    typeof source.settings === "object"
                        ? source.settings
                        : {}
                )

            }

        };

    }

    function normalizeCard(card) {

        const position = card.artworkPosition || {};

        return {

            ...clone(DEFAULT_CARD),
            ...card,

            id: String(card.id || uid()),

            familyId: String(
                card.familyId || card.id || uid()
            ),

            name: String(card.name || ""),
            title: String(card.title || ""),
            series: String(card.series || ""),
            form: String(card.form || ""),
            description: String(card.description || ""),

            rarity: rarityOf(card.rarity).id,
            finish: finishOf(card.finish).id,

            artworkPosition: {

                zoom: clamp(position.zoom, 100, 300, 100),
                x: clamp(position.x, 0, 100, 50),
                y: clamp(position.y, 0, 100, 50)

            },

            effect: normalizeEffect(card.effect),

            enabled: card.enabled !== false

        };

    }

    function normalizeSettings(settings) {

        const result = {

            ...clone(DEFAULT_SETTINGS),
            ...settings

        };

        result.animations = result.animations !== false;
        result.revealAnimation = result.revealAnimation !== false;
        result.hideUndiscovered = result.hideUndiscovered !== false;

        if (!["small", "medium", "large"].includes(result.cardSize)) {
            result.cardSize = "medium";
        }

        return result;

    }


    // =====================================================
    // INDEXEDDB
    // =====================================================

    function openDatabase() {

        return new Promise((resolve, reject) => {

            const request = indexedDB.open(
                CONFIG.DB_NAME,
                CONFIG.DB_VERSION
            );

            request.onupgradeneeded = () => {

                const db = request.result;

                if (!db.objectStoreNames.contains("cards")) {

                    db.createObjectStore("cards", {
                        keyPath: "id"
                    });

                }

                if (!db.objectStoreNames.contains("artwork")) {

                    db.createObjectStore("artwork", {
                        keyPath: "id"
                    });

                }

                if (!db.objectStoreNames.contains("collection")) {

                    db.createObjectStore("collection", {
                        keyPath: "cardId"
                    });

                }

                if (!db.objectStoreNames.contains("meta")) {

                    db.createObjectStore("meta", {
                        keyPath: "key"
                    });

                }

            };

            request.onsuccess = () => resolve(request.result);

            request.onerror = () => reject(request.error);

            request.onblocked = () => reject(
                new Error("Close other Anime Archive tabs and reload.")
            );

        });

    }

    function dbReadAll(storeName) {

        return new Promise((resolve, reject) => {

            const transaction = state.db.transaction(
                storeName,
                "readonly"
            );

            const request = transaction
                .objectStore(storeName)
                .getAll();

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);

        });

    }

    function dbWrite(storeNames, callback) {

        return new Promise((resolve, reject) => {

            const transaction = state.db.transaction(
                storeNames,
                "readwrite"
            );

            const stores = {};

            for (const name of storeNames) {
                stores[name] = transaction.objectStore(name);
            }

            transaction.oncomplete = () => resolve();

            transaction.onerror = () => reject(
                transaction.error || new Error("Database write failed.")
            );

            transaction.onabort = () => reject(
                transaction.error || new Error("Database transaction aborted.")
            );

            try {

                callback(stores);

            } catch (error) {

                transaction.abort();
                reject(error);

            }

        });

    }

    async function loadDatabase() {

        const [cards, artwork, collection, meta] =
            await Promise.all([

                dbReadAll("cards"),
                dbReadAll("artwork"),
                dbReadAll("collection"),
                dbReadAll("meta")

            ]);

        state.cards = cards.map(normalizeCard);

        state.artwork = new Map(
            artwork.map(item => [item.id, item])
        );

        state.collection = new Map(
            collection.map(item => [item.cardId, item])
        );

        const statsRecord = meta.find(
            item => item.key === "stats"
        );

        state.stats = {

            ...clone(DEFAULT_STATS),
            ...(statsRecord?.value || {})

        };

        if (!Array.isArray(state.stats.history)) {
            state.stats.history = [];
        }

        state.stats.totalRolls = Math.max(
            0,
            Number(state.stats.totalRolls) || 0
        );

        if (!state.stats.createdAt) {
            state.stats.createdAt = new Date().toISOString();
        }

        refreshArtworkURLs();

    }

    function refreshArtworkURLs() {

        for (const url of state.artworkURLs.values()) {
            URL.revokeObjectURL(url);
        }

        state.artworkURLs.clear();

        for (const item of state.artwork.values()) {

            if (item.blob instanceof Blob) {

                state.artworkURLs.set(
                    item.id,
                    URL.createObjectURL(item.blob)
                );

            }

        }

    }

    async function cleanUnusedArtwork() {

        const used = new Set(
            state.cards
                .map(card => card.artworkId)
                .filter(Boolean)
        );

        const unused = [...state.artwork.keys()]
            .filter(id => !used.has(id));

        if (!unused.length) return;

        await dbWrite(["artwork"], stores => {

            for (const id of unused) {
                stores.artwork.delete(id);
            }

        });

        for (const id of unused) {

            const url = state.artworkURLs.get(id);

            if (url) URL.revokeObjectURL(url);

            state.artworkURLs.delete(id);
            state.artwork.delete(id);

        }

    }


    // =====================================================
    // SETTINGS
    // =====================================================

    function loadSettings() {

        try {

            const stored = JSON.parse(
                localStorage.getItem(CONFIG.SETTINGS_KEY) || "{}"
            );

            state.settings = normalizeSettings(stored);

        } catch {

            state.settings = clone(DEFAULT_SETTINGS);

        }

    }

    function saveSettings() {

        try {

            localStorage.setItem(
                CONFIG.SETTINGS_KEY,
                JSON.stringify(state.settings)
            );

        } catch (error) {

            reportError(error);

        }

    }

    function applySettings() {

        document.body.dataset.cardSize =
            state.settings.cardSize;

        document.body.dataset.animations =
            String(state.settings.animations);

        $("settingAnimations").checked =
            state.settings.animations;

        $("settingReveal").checked =
            state.settings.revealAnimation;

        $("settingHide").checked =
            state.settings.hideUndiscovered;

        $("settingCardSize").value =
            state.settings.cardSize;

    }


    // =====================================================
    // PROBABILITY ENGINE
    // =====================================================

    function baseChance(card) {

        return (
            rarityOf(card.rarity).chance *
            finishOf(card.finish).chance
        ) / 100;

    }

    function buildPool(cards = state.cards) {

        const groupMap = new Map();

        for (const card of cards) {

            if (!card.enabled || !card.artworkId) continue;

            if (!state.artworkURLs.has(card.artworkId)) continue;

            const key = `${card.rarity}:${card.finish}`;

            if (!groupMap.has(key)) {

                groupMap.set(key, {

                    key,

                    rarity: card.rarity,
                    finish: card.finish,

                    weight: baseChance(card),

                    cards: []

                });

            }

            groupMap.get(key).cards.push(card);

        }

        const groups = [...groupMap.values()];

        const totalWeight = groups.reduce(
            (sum, group) => sum + group.weight,
            0
        );

        const probabilities = new Map();

        for (const group of groups) {

            group.probability =
                group.weight / totalWeight * 100;

            group.cardProbability =
                group.probability / group.cards.length;

            for (const card of group.cards) {

                probabilities.set(
                    card.id,
                    group.cardProbability
                );

            }

        }

        return {

            groups,
            totalWeight,
            probabilities,

            cardCount: groups.reduce(
                (sum, group) => sum + group.cards.length,
                0
            )

        };

    }

    function selectCard(pool) {

        if (!pool.groups.length) return null;

        let target = random() * pool.totalWeight;

        let selectedGroup =
            pool.groups[pool.groups.length - 1];

        for (const group of pool.groups) {

            target -= group.weight;

            if (target < 0) {

                selectedGroup = group;
                break;

            }

        }

        const card = selectedGroup.cards[
            Math.floor(random() * selectedGroup.cards.length)
        ];

        return {

            card,
            probability: selectedGroup.cardProbability

        };

    }


    // =====================================================
    // FUTURE EFFECTS MODULE BRIDGE
    // =====================================================
    //
    // Expected future API:
    //
    // window.ARCHIVE_EFFECTS = {
    //
    //     getDefinitions() {
    //         return [ ... ];
    //     },
    //
    //     mount({
    //         element,
    //         frontLayer,
    //         backLayer,
    //         artwork,
    //         card,
    //         effect,
    //         context
    //     }) {
    //
    //         return function cleanup() {};
    //
    //     }
    //
    // };
    //
    // =====================================================

    const effectInstances = new Map();

    function effectDefinitions() {

        const definitions = [...DATA.EFFECTS];

        try {

            const external =
                window.ARCHIVE_EFFECTS?.getDefinitions?.();

            if (Array.isArray(external)) {

                for (const definition of external) {

                    if (
                        definition?.id &&
                        !definitions.some(d => d.id === definition.id)
                    ) {

                        definitions.push(definition);

                    }

                }

            }

        } catch (error) {

            console.error("Effect definitions:", error);

        }

        return definitions;

    }

    function unmountEffects(root) {

        for (const [element, cleanup] of effectInstances) {

            if (
                root === element ||
                root.contains(element) ||
                !element.isConnected
            ) {

                try {

                    if (typeof cleanup === "function") {
                        cleanup();
                    }

                } catch (error) {

                    console.error("Effect cleanup:", error);

                }

                effectInstances.delete(element);

            }

        }

    }

    function mountEffects(root, context = "collection", previewCard = null) {

        if (!state.settings.animations) return;

        if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
            return;
        }

        const engine = window.ARCHIVE_EFFECTS;

        if (!engine || typeof engine.mount !== "function") return;

        const elements = root.querySelectorAll(".anime-card");

        for (const element of elements) {

            if (element.classList.contains("undiscovered")) continue;

            if (effectInstances.has(element)) continue;

            const card = previewCard || state.cards.find(
                item => item.id === element.dataset.cardId
            );

            if (!card || card.effect?.id === "none") continue;

            try {

                const cleanup = engine.mount({

                    element,

                    frontLayer: element.querySelector(
                        ".card-effects-front"
                    ),

                    backLayer: element.querySelector(
                        ".card-effects-back"
                    ),

                    artwork: element.querySelector(
                        ".card-artwork"
                    ),

                    card: clone(card),
                    effect: clone(card.effect),

                    context

                });

                effectInstances.set(element, cleanup);

            } catch (error) {

                console.error("Card effect:", error);

            }

        }

    }

    function renderHTML(
        root,
        html,
        context = "collection",
        previewCard = null
    ) {

        unmountEffects(root);

        root.innerHTML = html;

        mountEffects(root, context, previewCard);

    }


    // =====================================================
    // ORNAMENTAL CARD RENDERER
    // =====================================================

    function cornerSVG(detail = 1) {

        const extra = detail >= 4
            ? `
                <path d="M13 35 Q26 29 29 13
                         Q34 24 24 34 Q16 43 13 35Z"
                      fill="currentColor"
                      opacity=".4"/>

                <circle cx="35" cy="9" r="2"
                        fill="currentColor"/>

                <circle cx="9" cy="35" r="2"
                        fill="currentColor"/>
            `
            : "";

        const elaborate = detail >= 6
            ? `
                <path d="M18 6 Q45 3 49 18
                         Q42 11 32 16
                         Q40 5 18 6Z"
                      fill="currentColor"
                      opacity=".7"/>

                <path d="M6 18 Q3 45 18 49
                         Q11 42 16 32
                         Q5 40 6 18Z"
                      fill="currentColor"
                      opacity=".7"/>
            `
            : "";

        return `
            <svg viewBox="0 0 100 100"
                 aria-hidden="true">

                <path d="M5 80 V5 H80"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"/>

                <path d="M10 60 V10 H60"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1"
                      opacity=".7"/>

                <path d="M9 29
                         Q29 29 29 9
                         Q40 23 23 40
                         Q9 40 9 29Z"
                      fill="currentColor"
                      opacity=".65"/>

                <path d="M14 55
                         Q15 32 35 35
                         Q49 35 43 20
                         Q55 32 45 43
                         Q25 48 14 55Z"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.7"/>

                <path d="M55 14
                         Q32 15 35 35
                         Q35 49 20 43
                         Q32 55 43 45
                         Q48 25 55 14Z"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.7"/>

                <path d="M17 17 L24 10 L31 17 L24 24Z"
                      fill="currentColor"/>

                ${extra}
                ${elaborate}

            </svg>
        `;

    }

    function cardHTML(rawCard, options = {}) {

        const card = normalizeCard(rawCard);

        const rarity = rarityOf(card.rarity);
        const finish = finishOf(card.finish);

        const hidden = Boolean(options.hidden);

        const artworkURL = hidden
            ? null
            : options.artworkURL ??
              state.artworkURLs.get(card.artworkId);

        const name = hidden
            ? "Undiscovered"
            : card.name || "Character Name";

        const title = hidden ? "" : card.title;
        const series = hidden ? "" : card.series;
        const form = hidden ? "" : card.form;

        const position = card.artworkPosition;

        const serial = hidden
            ? "????????"
            : card.id.slice(0, 8).toUpperCase();

        const cornerDetail =
            rarity.ornaments +
            (finish.rank >= 4 ? 2 : 0);

        const corner = cornerSVG(cornerDetail);

        const artwork = artworkURL
            ? `
                <img
                    src="${escapeHTML(artworkURL)}"
                    alt=""
                    draggable="false"
                    style="
                        object-position:
                            ${position.x}% ${position.y}%;

                        transform:
                            scale(${position.zoom / 100});

                        transform-origin:
                            ${position.x}% ${position.y}%;
                    "
                >
            `
            : `
                <div class="artwork-placeholder">
                    <strong>${hidden ? "?" : "✧"}</strong>
                    <span>
                        ${hidden ? "Unknown card" : "Character artwork"}
                    </span>
                </div>
            `;

        return `
            <div
                class="
                    anime-card
                    finish-${finish.id}
                    rarity-${rarity.id}
                    ${hidden ? "undiscovered" : ""}
                "

                data-card-id="${escapeHTML(card.id)}"

                data-effect-id="${
                    hidden ? "none" : escapeHTML(card.effect.id)
                }"

                style="
                    --rarity-color: ${rarity.color};
                    --rarity-dark: ${rarity.dark};
                    --rarity-light: ${rarity.light};
                    --rarity-glow: ${rarity.glow};
                    --finish-color: ${finish.color};
                "
            >

                <div class="card-effect-layer card-effects-back"></div>

                <div class="card-body">

                    <div class="card-frame-texture"></div>

                    <div class="card-outer-line"></div>

                    <div class="card-artwork">

                        ${artwork}

                        <div class="card-vignette"></div>

                        <div class="card-finish-surface"></div>

                        <div class="card-finish-pattern"></div>

                    </div>

                    <div class="card-inner-line"></div>

                    <div class="card-corner corner-tl">${corner}</div>
                    <div class="card-corner corner-tr">${corner}</div>
                    <div class="card-corner corner-bl">${corner}</div>
                    <div class="card-corner corner-br">${corner}</div>

                    <div class="card-side-ornament side-left"></div>
                    <div class="card-side-ornament side-right"></div>

                    <div class="card-topline">

                        <div class="card-rarity-crest">

                            <span class="crest-symbol">
                                ${rarity.symbol}
                            </span>

                            <span class="crest-rank">
                                ${rarity.roman}
                            </span>

                        </div>

                        ${
                            series
                                ? `
                                    <div class="card-series-plaque">
                                        ${escapeHTML(series)}
                                    </div>
                                `
                                : ""
                        }

                    </div>

                    <div class="card-nameplate">

                        ${
                            title
                                ? `
                                    <div class="card-title-ribbon">
                                        ${escapeHTML(title)}
                                    </div>
                                `
                                : ""
                        }

                        <div class="
                            card-character-name
                            ${name.length > 19 ? "long-name" : ""}
                        ">
                            ${escapeHTML(name)}
                        </div>

                        ${
                            form
                                ? `
                                    <div class="card-character-form">
                                        ${escapeHTML(form)}
                                    </div>
                                `
                                : ""
                        }

                      <div class="card-ornamental-divider">

    <svg
        class="card-divider-engraving"
        viewBox="0 0 80 24"
        aria-hidden="true"
    >

        <!-- Left ornamental flourish -->

        <path
            d="
                M0 12
                C10 12 14 3 24 5
                C30 6 32 12 40 12
                C30 12 26 20 18 18
                C12 17 10 12 0 12
            "
            fill="none"
            stroke="currentColor"
            stroke-width="1.2"
        />

        <!-- Right ornamental flourish -->

        <path
            d="
                M80 12
                C70 12 66 3 56 5
                C50 6 48 12 40 12
                C50 12 54 20 62 18
                C68 17 70 12 80 12
            "
            fill="none"
            stroke="currentColor"
            stroke-width="1.2"
        />

        <!-- Central engraved diamond -->

        <path
            d="M40 4 L46 12 L40 20 L34 12 Z"
            fill="currentColor"
        />

        <!-- Inner diamond -->

        <path
            d="M40 8 L43 12 L40 16 L37 12 Z"
            fill="#141218"
        />

        <!-- Small decorative accents -->

        <circle
            cx="27"
            cy="12"
            r="1.3"
            fill="currentColor"
        />

        <circle
            cx="53"
            cy="12"
            r="1.3"
            fill="currentColor"
        />

    </svg>

</div>

                        <div class="card-edition">

                            <span class="card-rarity-text">
                                ${rarity.name}
                            </span>

                            <span class="card-edition-separator">•</span>

                            <span class="card-finish-text">
                                ${finish.name}
                            </span>

                        </div>

                    </div>

                    <div class="card-serial">

                        <span>ANIME ARCHIVE</span>

                        <span>${escapeHTML(serial)}</span>

                    </div>

                </div>

                <div class="card-effect-layer card-effects-front"></div>

            </div>
        `;

    }

    function cardBackHTML() {

        return `
            <div class="card-back">
                <div class="back-border"></div>
                <div class="back-inner-border"></div>
                <div class="back-emblem">✦</div>
                <span>ANIME ARCHIVE</span>
                <small>THE UNKNOWN AWAITS</small>
            </div>
        `;

    }


    // =====================================================
    // ROLLING
    // =====================================================

    async function rollCard() {

        if (state.rolling || state.busy) return;

        const pool = buildPool();

        const selection = selectCard(pool);

        if (!selection) {

            toast("Create an enabled card with artwork first.", "error");
            return;

        }

        state.rolling = true;
        updateActionState();

        try {

            const { card, probability } = selection;

            const previous = state.collection.get(card.id);

            const now = new Date().toISOString();

            const owned = {

                cardId: card.id,

                count: (Number(previous?.count) || 0) + 1,

                firstAcquired: previous?.firstAcquired || now,
                lastAcquired: now,

                firstProbability:
                    previous?.firstProbability ?? probability,

                lastProbability: probability

            };

            const historyEntry = {

                cardId: card.id,

                name: card.name,
                title: card.title,

                rarity: card.rarity,
                finish: card.finish,

                probability,

                count: owned.count,

                isNew: !previous,

                timestamp: now

            };

            const stats = {

                ...state.stats,

                totalRolls: state.stats.totalRolls + 1,

                history: [

                    historyEntry,
                    ...state.stats.history

                ].slice(0, CONFIG.HISTORY_LIMIT)

            };

            await dbWrite(
                ["collection", "meta"],
                stores => {

                    stores.collection.put(owned);

                    stores.meta.put({
                        key: "stats",
                        value: stats
                    });

                }
            );

            state.collection.set(card.id, owned);
            state.stats = stats;

            state.lastRoll = historyEntry;

            if (
                state.settings.revealAnimation &&
                !matchMedia("(prefers-reduced-motion: reduce)").matches
            ) {

                renderHTML(
                    $("rollCardDisplay"),
                    cardBackHTML(),
                    "roll"
                );

                $("rollResult").innerHTML =
                    "<strong>Discovering...</strong>";

                await wait(CONFIG.REVEAL_DURATION);

            }

            renderAll();

            if (
                state.page === "roll" &&
                state.settings.revealAnimation
            ) {

                $("rollCardDisplay")
                    .firstElementChild
                    ?.classList.add("revealing");

            }

        } catch (error) {

            reportError(error);

        } finally {

            state.rolling = false;
            updateActionState();

        }

    }

    function renderRollPage() {

        const pool = buildPool();

        $("poolStatus").textContent =
            `${pool.cardCount} available`;

        $("rollButton").disabled =
            state.rolling ||
            state.busy ||
            !pool.cardCount;

        const card = state.lastRoll
            ? state.cards.find(
                item => item.id === state.lastRoll.cardId
            )
            : null;

        if (card) {

            renderHTML(
                $("rollCardDisplay"),
                cardHTML(card),
                "roll"
            );

            const result = state.lastRoll;

            $("rollResult").innerHTML = `

                <strong style="color:${rarityOf(card.rarity).color}">

                    ${escapeHTML(card.name)}

                    ${result.isNew ? " · New discovery!" : ""}

                </strong>

                <span>

                    ${rarityOf(card.rarity).name}
                    ·
                    ${finishOf(card.finish).name}
                    ·
                    ${formatOdds(result.probability)}
                    ·
                    Owned ×${result.count}

                </span>

            `;

        } else {

            renderHTML(
                $("rollCardDisplay"),
                cardBackHTML(),
                "roll"
            );

            $("rollResult").innerHTML = `

                <strong>Your next discovery awaits.</strong>

                <span>
                    ${
                        pool.cardCount
                            ? "Roll to discover a card."
                            : "Add cards in the Card Studio to begin."
                    }
                </span>

            `;

        }

        renderRecentRolls();
        renderDistribution(pool);

    }

    function renderRecentRolls() {

        const history = state.stats.history.slice(
            0,
            CONFIG.RECENT_LIMIT
        );

        $("recentRolls").innerHTML = history.length

            ? history.map(entry => {

                const rarity = rarityOf(entry.rarity);
                const finish = finishOf(entry.finish);

                return `
                    <div class="recent-row">

                        <div class="recent-icon"
                             style="color:${rarity.color}">
                            ${rarity.symbol}
                        </div>

                        <div class="recent-info">

                            <strong>${escapeHTML(entry.name)}</strong>

                            <small>
                                ${rarity.name}
                                ·
                                ${finish.name}
                                ·
                                ${formatOdds(entry.probability)}
                            </small>

                        </div>

                        ${
                            entry.isNew
                                ? '<span class="new-tag">NEW</span>'
                                : `<small>×${Number(entry.count) || 1}</small>`
                        }

                    </div>
                `;

            }).join("")

            : emptyState(
                "No discoveries yet",
                "Your recent rolls will appear here."
            );

    }

    function renderDistribution(pool) {

        const totals = new Map();

        for (const group of pool.groups) {

            totals.set(

                group.rarity,

                (totals.get(group.rarity) || 0)
                    + group.probability

            );

        }

        $("rarityDistribution").innerHTML = RARITIES.map(
            rarity => {

                const chance = totals.get(rarity.id) || 0;

                return `
                    <div class="distribution-row">

                        <div class="distribution-label">

                            <span style="color:${rarity.color}">
                                ${rarity.name}
                            </span>

                            <span>${formatChance(chance)}</span>

                        </div>

                        <div class="distribution-track">

                            <div class="distribution-fill"
                                 style="
                                    width:${chance}%;
                                    background:${rarity.color};
                                 ">
                            </div>

                        </div>

                    </div>
                `;

            }
        ).join("");

    }


    // =====================================================
    // GLOBAL STATISTICS
    // =====================================================

    function renderStatistics() {

        const owned = [...state.collection.values()]
            .filter(item =>
                item.count > 0 &&
                state.cards.some(card => card.id === item.cardId)
            );

        const unique = owned.length;

        const total = owned.reduce(
            (sum, item) => sum + Number(item.count || 0),
            0
        );

        const completion = state.cards.length
            ? unique / state.cards.length * 100
            : 0;

        $("statRolls").textContent =
            formatNumber(state.stats.totalRolls);

        $("statUnique").textContent = formatNumber(unique);

        $("statOwned").textContent = formatNumber(total);

        $("statCompletion").textContent =
            Number(completion.toFixed(1)) + "%";

        $("navCollectionCount").textContent =
            formatNumber(unique);

    }


    // =====================================================
    // FILTERS / SORTING
    // =====================================================

    function optionHTML(value, label) {

        return `
            <option value="${escapeHTML(value)}">
                ${escapeHTML(label)}
            </option>
        `;

    }

    function buildFilterBar(type) {

        const root = $(`${type}Filters`);

        root.innerHTML = `

            <input
                data-filter="search"
                placeholder="Search characters..."
            >

            <select data-filter="rarity">

                ${optionHTML("all", "All rarities")}

                ${RARITIES.map(r =>
                    optionHTML(r.id, r.name)
                ).join("")}

            </select>

            <select data-filter="finish">

                ${optionHTML("all", "All finishes")}

                ${FINISHES.map(f =>
                    optionHTML(f.id, f.name)
                ).join("")}

            </select>

            <select data-filter="series">
                ${optionHTML("all", "All series")}
            </select>

            <select data-filter="sort">

                ${SORT_OPTIONS.map(s =>
                    optionHTML(s.id, s.name)
                ).join("")}

            </select>

        `;

        for (const element of root.querySelectorAll("[data-filter]")) {

            const key = element.dataset.filter;

            element.value = state.filters[type][key];

            const event = key === "search" ? "input" : "change";

            element.addEventListener(event, () => {

                state.filters[type][key] = element.value;

                renderLibrary(type);

            });

        }

    }

    function refreshSeriesOptions() {

        for (const type of ["collection", "index"]) {

            const source = state.cards.filter(card => {

                if (type === "collection") {

                    return (
                        state.collection.get(card.id)?.count || 0
                    ) > 0;

                }

                if (state.settings.hideUndiscovered) {

                    return (
                        state.collection.get(card.id)?.count || 0
                    ) > 0;

                }

                return true;

            });

            const series = [...new Set(

                source.map(card => card.series).filter(Boolean)

            )].sort((a, b) => a.localeCompare(b));

            const select = $(`${type}Filters`)
                .querySelector('[data-filter="series"]');

            if (!select) continue;

            select.innerHTML =

                optionHTML("all", "All series") +

                series.map(value =>
                    optionHTML(value, value)
                ).join("");

            if (!series.includes(state.filters[type].series)) {
                state.filters[type].series = "all";
            }

            select.value = state.filters[type].series;

        }

    }

    function filteredCards(type) {

        const filter = state.filters[type];

        const pool = buildPool();

        const query = filter.search.trim().toLowerCase();

        const cards = state.cards.filter(card => {

            const owned =
                (state.collection.get(card.id)?.count || 0) > 0;

            if (type === "collection" && !owned) {
                return false;
            }

            const hidden =
                type === "index" &&
                state.settings.hideUndiscovered &&
                !owned;

            const searchable = hidden

                ? "undiscovered"

                : [
                    card.name,
                    card.title,
                    card.series,
                    card.form
                ].join(" ").toLowerCase();

            if (query && !searchable.includes(query)) {
                return false;
            }

            if (
                filter.rarity !== "all" &&
                card.rarity !== filter.rarity
            ) return false;

            if (
                filter.finish !== "all" &&
                card.finish !== filter.finish
            ) return false;

            if (
                filter.series !== "all" &&
                (hidden || card.series !== filter.series)
            ) return false;

            return true;

        });

        const dateValue = card => {

            const owned = state.collection.get(card.id);

            return new Date(
                type === "collection"
                    ? owned?.firstAcquired || 0
                    : card.createdAt || 0
            ).getTime() || 0;

        };

        const visibleName = card => {

            if (
                type === "index" &&
                state.settings.hideUndiscovered &&
                !(state.collection.get(card.id)?.count > 0)
            ) return "Undiscovered";

            return card.name;

        };

        cards.sort((a, b) => {

            switch (filter.sort) {

                case "oldest":
                    return dateValue(a) - dateValue(b);

                case "name":
                    return visibleName(a).localeCompare(
                        visibleName(b)
                    );

                case "rarity-desc":
                    return rarityOf(b.rarity).rank -
                           rarityOf(a.rarity).rank;

                case "rarity-asc":
                    return rarityOf(a.rarity).rank -
                           rarityOf(b.rarity).rank;

                case "finish-desc":
                    return finishOf(b.finish).rank -
                           finishOf(a.finish).rank;

                case "finish-asc":
                    return finishOf(a.finish).rank -
                           finishOf(b.finish).rank;

                case "quantity":
                    return (
                        state.collection.get(b.id)?.count || 0
                    ) - (
                        state.collection.get(a.id)?.count || 0
                    );

                case "chance":
                    return (
                        pool.probabilities.get(a.id) ?? Infinity
                    ) - (
                        pool.probabilities.get(b.id) ?? Infinity
                    );

                default:
                    return dateValue(b) - dateValue(a);

            }

        });

        return cards;

    }


    // =====================================================
    // COLLECTION / INDEX
    // =====================================================

    function collectionTile(card, type, pool) {

        const owned = state.collection.get(card.id);

        const hidden =
            type === "index" &&
            state.settings.hideUndiscovered &&
            !owned?.count;

        const probability = pool.probabilities.get(card.id);

        return `

            <button
                class="card-tile"
                data-open-card="${escapeHTML(card.id)}"
                aria-label="${escapeHTML(
                    hidden ? "Undiscovered card" : card.name
                )}"
            >

                ${cardHTML(card, { hidden })}

                <div class="tile-information">

                    <span class="tile-chance">
                        ${formatOdds(probability)}
                    </span>

                    <strong>

                        ${
                            owned?.count
                                ? `×${formatNumber(owned.count)}`
                                : "Not owned"
                        }

                    </strong>

                </div>

            </button>

        `;

    }

    function renderLibrary(type) {

        const cards = filteredCards(type);

        const pool = buildPool();

        $(`${type}Count`).textContent =
            `${cards.length} cards`;

        renderHTML(

            $(`${type}Grid`),

            cards.length

                ? cards.map(card =>
                    collectionTile(card, type, pool)
                ).join("")

                : emptyState(

                    type === "collection"
                        ? "No cards found"
                        : "The archive is empty",

                    type === "collection"
                        ? "Roll cards or adjust your filters."
                        : "Create cards in the Card Studio."

                ),

            type

        );

    }


    // =====================================================
    // CARD DETAILS
    // =====================================================

    function detailRow(label, value) {

        return `
            <div class="detail-row">

                <span>${escapeHTML(label)}</span>

                <strong>${escapeHTML(value)}</strong>

            </div>
        `;

    }

    function openCardDetails(id) {

        const card = state.cards.find(item => item.id === id);

        if (!card) return;

        const owned = state.collection.get(id);

        const hidden =
            state.page === "index" &&
            state.settings.hideUndiscovered &&
            !owned?.count;

        const probability = buildPool().probabilities.get(id);

        const effect = effectDefinitions().find(
            item => item.id === card.effect.id
        );

        renderHTML(

            $("dialogContent"),

            `
                <div class="dialog-card">

                    ${cardHTML(card, { hidden })}

                </div>

                <div class="dialog-info">

                    <h2>
                        ${escapeHTML(
                            hidden ? "Undiscovered" : card.name
                        )}
                    </h2>

                    ${
                        !hidden && card.title

                            ? `
                                <div class="dialog-title">
                                    ${escapeHTML(card.title)}
                                </div>
                            `

                            : ""
                    }

                    <div class="dialog-subtitle">

                        ${
                            hidden
                                ? "Discover this card to reveal its identity."
                                : escapeHTML(
                                    [card.series, card.form]
                                        .filter(Boolean)
                                        .join(" · ")
                                )
                        }

                    </div>

                    ${detailRow("Rarity", rarityOf(card.rarity).name)}

                    ${detailRow("Finish", finishOf(card.finish).name)}

                    ${detailRow(
                        "Base combination",
                        formatChance(baseChance(card))
                    )}

                    ${detailRow(
                        "Current roll chance",
                        formatChance(probability)
                    )}

                    ${detailRow(
                        "Current odds",
                        formatOdds(probability)
                    )}

                    ${detailRow(
                        "Owned",
                        formatNumber(owned?.count || 0)
                    )}

                    ${detailRow(
                        "First acquired",
                        formatDate(owned?.firstAcquired)
                    )}

                    ${detailRow(
                        "Last acquired",
                        formatDate(owned?.lastAcquired)
                    )}

                    ${
                        !hidden

                            ? detailRow(
                                "Effect",
                                effect?.name || card.effect.id
                            )

                            : ""
                    }

                    ${
                        !hidden && card.description

                            ? `
                                <div class="dialog-description">
                                    ${escapeHTML(card.description)}
                                </div>
                            `

                            : ""
                    }

                </div>
            `,

            "details"

        );

        if (!$("cardDialog").open) {
            $("cardDialog").showModal();
        }

    }


    // =====================================================
    // STUDIO — SELECTS / EFFECT CONTROLS
    // =====================================================

    function populateEditorSelects() {

        $("cardRarity").innerHTML = RARITIES.map(
            rarity => optionHTML(rarity.id, rarity.name)
        ).join("");

        $("cardFinish").innerHTML = FINISHES.map(
            finish => optionHTML(finish.id, finish.name)
        ).join("");

        populateEffectSelect();

    }

    function populateEffectSelect() {

        const selected = state.editor.effect.id || "none";

        const definitions = effectDefinitions();

        $("cardEffect").innerHTML = definitions.map(
            definition => optionHTML(
                definition.id,
                definition.name
            )
        ).join("");

        if (!definitions.some(item => item.id === selected)) {

            $("cardEffect").insertAdjacentHTML(
                "beforeend",
                optionHTML(
                    selected,
                    `${selected} (module unavailable)`
                )
            );

        }

        $("cardEffect").value = selected;

        $("effectNote").textContent = window.ARCHIVE_EFFECTS

            ? "Effects are configured individually for each card."

            : "Additional effects will become available when the effects module is installed.";

    }

    function renderEffectControls() {

        const definition = effectDefinitions().find(
            item => item.id === state.editor.effect.id
        );

        const root = $("effectSettings");

        root.innerHTML = "";

        if (!definition?.controls) return;

        for (const control of definition.controls) {

            const label = document.createElement("label");
            label.className = "field";

            const caption = document.createElement("span");
            caption.textContent = control.label || control.key;

            let input;

            const value =
                state.editor.effect.settings[control.key]
                ?? control.default;

            if (control.type === "select") {

                input = document.createElement("select");

                input.innerHTML = (control.options || []).map(
                    option => optionHTML(
                        option.value,
                        option.label
                    )
                ).join("");

                input.value = value ?? "";

            } else {

                input = document.createElement("input");

                input.type =
                    control.type === "color"
                        ? "color"
                        : "range";

                if (input.type === "range") {

                    input.min = control.min ?? 0;
                    input.max = control.max ?? 2;
                    input.step = control.step ?? .1;

                }

                input.value =
                    value ??
                    (input.type === "color" ? "#ffffff" : 1);

            }

            input.addEventListener("input", () => {

                state.editor.effect.settings[control.key] =

                    input.type === "range"
                        ? Number(input.value)
                        : input.value;

                updatePreview();

            });

            label.append(caption, input);
            root.append(label);

        }

    }


    // =====================================================
    // STUDIO — EDITOR STATE
    // =====================================================

    function clearPendingArtwork() {

        if (state.editor.pendingURL) {

            URL.revokeObjectURL(state.editor.pendingURL);

        }

        state.editor.pendingURL = null;
        state.editor.pendingArtwork = null;

        $("artworkInput").value = "";

    }

    function resetEditor() {

        clearPendingArtwork();

        state.editor.id = null;
        state.editor.familyId = null;

        state.editor.artworkId = null;

        state.editor.effect = clone(DEFAULT_EFFECT);

        $("cardForm").reset();

        $("cardName").value = "";
        $("cardTitle").value = "";
        $("cardSeries").value = "";
        $("cardFormName").value = "";
        $("cardDescription").value = "";

        $("cardRarity").value = "common";
        $("cardFinish").value = "normal";

        $("artworkZoom").value = 100;
        $("artworkX").value = 50;
        $("artworkY").value = 50;

        $("cardEnabled").checked = true;

        $("editorHeading").textContent = "New Card";

        $("artworkLabel").textContent = "Choose artwork";

        $("deleteCardButton").hidden = true;

        populateEffectSelect();
        renderEffectControls();

        updatePreview();
        renderBlueprints();

    }

    function readEditor() {

        const existing = state.cards.find(
            card => card.id === state.editor.id
        );

        return normalizeCard({

            ...clone(DEFAULT_CARD),
            ...(existing || {}),

            id: state.editor.id || "preview",

            familyId: state.editor.familyId || "preview",

            name: $("cardName").value.trim(),
            title: $("cardTitle").value.trim(),

            series: $("cardSeries").value.trim(),
            form: $("cardFormName").value.trim(),

            description: $("cardDescription").value.trim(),

            rarity: $("cardRarity").value,
            finish: $("cardFinish").value,

            artworkId: state.editor.artworkId,

            artworkPosition: {

                zoom: Number($("artworkZoom").value),
                x: Number($("artworkX").value),
                y: Number($("artworkY").value)

            },

            effect: clone(state.editor.effect),

            enabled: $("cardEnabled").checked

        });

    }

    function updatePreview() {

        const card = readEditor();

        const artworkURL =
            state.editor.pendingURL ||
            state.artworkURLs.get(state.editor.artworkId);

        $("zoomValue").textContent =
            card.artworkPosition.zoom + "%";

        $("xValue").textContent =
            card.artworkPosition.x + "%";

        $("yValue").textContent =
            card.artworkPosition.y + "%";

        renderHTML(

            $("studioPreview"),

            cardHTML(card, { artworkURL }),

            "preview",

            card

        );

        const rarity = rarityOf(card.rarity);
        const finish = finishOf(card.finish);

        const chance = baseChance(card);

        $("editorProbability").innerHTML = `

            Base combination probability<br>

            <strong>${formatChance(chance)}</strong>

            · ${formatOdds(chance)}

            <br>

            Actual roll odds depend on the available card pool.

        `;

        $("previewInformation").innerHTML = `

            <strong style="color:${rarity.color}">

                ${rarity.name} · ${finish.name}

            </strong>

            <span>${escapeHTML(finish.description)}</span>

        `;

    }

    function editCard(id, duplicate = false) {

        if (state.busy || state.rolling) return;

        const card = state.cards.find(item => item.id === id);

        if (!card) return;

        clearPendingArtwork();

        state.editor.id = duplicate ? null : card.id;

        state.editor.familyId =
            duplicate ? null : card.familyId;

        state.editor.artworkId = card.artworkId;

        state.editor.effect = normalizeEffect(card.effect);

        $("cardName").value = card.name;
        $("cardTitle").value = card.title;

        $("cardSeries").value = card.series;
        $("cardFormName").value = card.form;

        $("cardDescription").value = card.description;

        $("cardRarity").value = card.rarity;
        $("cardFinish").value = card.finish;

        $("artworkZoom").value = card.artworkPosition.zoom;
        $("artworkX").value = card.artworkPosition.x;
        $("artworkY").value = card.artworkPosition.y;

        $("cardEnabled").checked = card.enabled;

        $("artworkLabel").textContent = card.artworkId
            ? state.artwork.get(card.artworkId)?.name || "Saved artwork"
            : "Choose artwork";

        $("editorHeading").textContent =
            duplicate ? "Duplicate Card" : "Edit Card";

        $("deleteCardButton").hidden = duplicate;

        populateEffectSelect();
        renderEffectControls();

        updatePreview();
        renderBlueprints();

    }


    // =====================================================
    // STUDIO — ARTWORK
    // =====================================================

    async function validateImage(file) {

        if (!file) {
            throw new Error("No artwork selected.");
        }

        if (!CONFIG.ALLOWED_IMAGE_TYPES.includes(file.type)) {

            throw new Error(
                "Unsupported image type. Use PNG, JPG, WEBP, GIF or AVIF."
            );

        }

        if (file.size > CONFIG.MAX_IMAGE_SIZE) {

            throw new Error("Artwork exceeds the 25 MB limit.");

        }

        const url = URL.createObjectURL(file);

        try {

            await new Promise((resolve, reject) => {

                const image = new Image();

                image.onload = resolve;

                image.onerror = () => reject(
                    new Error("The selected image could not be opened.")
                );

                image.src = url;

            });

        } finally {

            URL.revokeObjectURL(url);

        }

    }

    async function handleArtwork(file) {

        if (!file) return;

        await runExclusive(async () => {

            await validateImage(file);

            clearPendingArtwork();

            state.editor.pendingArtwork = file;

            state.editor.pendingURL =
                URL.createObjectURL(file);

            $("artworkLabel").textContent = file.name;

            updatePreview();

        });

    }

    function removeArtwork() {

        if (state.busy || state.rolling) return;

        clearPendingArtwork();

        state.editor.artworkId = null;

        $("artworkLabel").textContent = "Choose artwork";

        updatePreview();

    }


    // =====================================================
    // STUDIO — SAVE / GENERATE FINISHES
    // =====================================================

    async function saveCard(generateVariants = false) {

        await runExclusive(async () => {

            const draft = readEditor();

            if (!draft.name) {

                throw new Error("Enter a character name.");

            }

            if (
                !state.editor.pendingArtwork &&
                !state.artworkURLs.has(state.editor.artworkId)
            ) {

                throw new Error("Choose artwork for the card.");

            }

            const existing = state.cards.find(
                card => card.id === state.editor.id
            );

            const now = new Date().toISOString();

            const id = existing?.id || uid();

            const familyId =
                state.editor.familyId ||
                existing?.familyId ||
                uid();

            let artworkRecord = null;

            let artworkId = state.editor.artworkId;

            if (state.editor.pendingArtwork) {

                artworkId = uid();

                artworkRecord = {

                    id: artworkId,

                    name: state.editor.pendingArtwork.name,

                    type: state.editor.pendingArtwork.type,

                    blob: state.editor.pendingArtwork,

                    createdAt: now

                };

            }

            const savedCard = normalizeCard({

                ...draft,

                id,
                familyId,
                artworkId,

                createdAt: existing?.createdAt || now,

                updatedAt: now

            });

            const cardsToSave = [savedCard];

            if (generateVariants) {

                for (const finish of FINISHES) {

                    if (finish.id === savedCard.finish) continue;

                    const alreadyExists = state.cards.some(card =>

                        card.id !== savedCard.id &&
                        card.familyId === familyId &&
                        card.rarity === savedCard.rarity &&
                        card.finish === finish.id

                    );

                    if (alreadyExists) continue;

                    cardsToSave.push(

                        normalizeCard({

                            ...savedCard,

                            id: uid(),

                            finish: finish.id,

                            effect:

                                finish.id === "animated"

                                    ? clone(savedCard.effect)

                                    : clone(DEFAULT_EFFECT),

                            createdAt: now,
                            updatedAt: now

                        })

                    );

                }

            }

            await dbWrite(
                ["cards", "artwork"],
                stores => {

                    if (artworkRecord) {

                        stores.artwork.put(artworkRecord);

                    }

                    for (const card of cardsToSave) {

                        stores.cards.put(card);

                    }

                }
            );

            if (artworkRecord) {

                state.artwork.set(
                    artworkRecord.id,
                    artworkRecord
                );

                state.artworkURLs.set(
                    artworkRecord.id,
                    URL.createObjectURL(artworkRecord.blob)
                );

            }

            for (const card of cardsToSave) {

                const index = state.cards.findIndex(
                    item => item.id === card.id
                );

                if (index === -1) {

                    state.cards.push(card);

                } else {

                    state.cards[index] = card;

                }

            }

            clearPendingArtwork();

            state.editor.id = savedCard.id;
            state.editor.familyId = savedCard.familyId;
            state.editor.artworkId = savedCard.artworkId;
            state.editor.effect = normalizeEffect(savedCard.effect);

            $("editorHeading").textContent = "Edit Card";

            $("deleteCardButton").hidden = false;

            $("artworkLabel").textContent =
                state.artwork.get(savedCard.artworkId)?.name
                || "Saved artwork";

            try {

                await cleanUnusedArtwork();

            } catch (error) {

                console.warn("Artwork cleanup failed:", error);

            }

            renderAll();

            toast(

                generateVariants

                    ? `${cardsToSave.length} cards saved. Existing variants preserved.`

                    : "Card saved successfully."

            );

        });

    }


    // =====================================================
    // STUDIO — DELETE
    // =====================================================

    async function deleteCard() {

        const id = state.editor.id;

        const card = state.cards.find(item => item.id === id);

        if (!card) return;

        if (!confirm(
            `Delete "${card.name}" (${finishOf(card.finish).name})?\n\n` +
            "Owned copies and its roll history will also be removed."
        )) return;

        await runExclusive(async () => {

            const stats = {

                ...state.stats,

                history: state.stats.history.filter(
                    entry => entry.cardId !== id
                )

            };

            await dbWrite(

                ["cards", "collection", "meta"],

                stores => {

                    stores.cards.delete(id);
                    stores.collection.delete(id);

                    stores.meta.put({
                        key: "stats",
                        value: stats
                    });

                }

            );

            state.cards = state.cards.filter(
                item => item.id !== id
            );

            state.collection.delete(id);
            state.stats = stats;

            if (state.lastRoll?.cardId === id) {

                state.lastRoll = null;

            }

            try {

                await cleanUnusedArtwork();

            } catch (error) {

                console.warn(error);

            }

            resetEditor();
            renderAll();

            toast("Card deleted.");

        });

    }


    // =====================================================
    // STUDIO — BLUEPRINT LIST
    // =====================================================

    function renderBlueprints() {

        const query = $("blueprintSearch")
            .value.trim().toLowerCase();

        const cards = [...state.cards]

            .filter(card => [

                card.name,
                card.title,
                card.series,
                card.form,
                rarityOf(card.rarity).name,
                finishOf(card.finish).name

            ].join(" ").toLowerCase().includes(query))

            .sort((a, b) =>

                (b.updatedAt || "").localeCompare(
                    a.updatedAt || ""
                )

            );

        $("blueprintCount").textContent =
            `${cards.length}/${state.cards.length}`;

        $("blueprintList").innerHTML = cards.length

            ? cards.map(card => {

                const rarity = rarityOf(card.rarity);

                const url = state.artworkURLs.get(card.artworkId);

                return `

                    <div
                        class="
                            blueprint-item
                            ${state.editor.id === card.id ? "selected" : ""}
                        "

                        data-edit-card="${escapeHTML(card.id)}"

                        role="button"
                        tabindex="0"
                    >

                        ${
                            url

                                ? `
                                    <img
                                        class="blueprint-thumbnail"
                                        src="${escapeHTML(url)}"
                                        alt=""
                                        loading="lazy"
                                    >
                                `

                                : `
                                    <div class="
                                        blueprint-thumbnail
                                        blueprint-placeholder
                                    ">✧</div>
                                `
                        }

                        <div class="blueprint-info">

                            <strong>
                                ${escapeHTML(card.name)}
                            </strong>

                            ${
                                card.title

                                    ? `
                                        <small>
                                            ${escapeHTML(card.title)}
                                        </small>
                                    `

                                    : ""
                            }

                            <small style="color:${rarity.color}">

                                ${rarity.name}
                                ·
                                ${finishOf(card.finish).name}

                                ${card.enabled ? "" : " · Disabled"}

                            </small>

                        </div>

                        <button
                            class="duplicate-button"
                            data-duplicate-card="${escapeHTML(card.id)}"
                            title="Duplicate card"
                            aria-label="Duplicate card"
                        >▣</button>

                    </div>

                `;

            }).join("")

            : emptyState(
                "No saved cards",
                "Create your first card using the editor."
            );

    }


    // =====================================================
    // BACKUP UTILITIES
    // =====================================================

    function blobToDataURL(blob) {

        return new Promise((resolve, reject) => {

            const reader = new FileReader();

            reader.onload = () => resolve(reader.result);

            reader.onerror = () => reject(reader.error);

            reader.readAsDataURL(blob);

        });

    }

    async function dataURLToBlob(dataURL) {

        if (
            typeof dataURL !== "string" ||
            !dataURL.startsWith("data:image/")
        ) {

            throw new Error("Invalid artwork in backup.");

        }

        const response = await fetch(dataURL);

        const blob = await response.blob();

        if (
            !CONFIG.ALLOWED_IMAGE_TYPES.includes(blob.type) ||
            blob.size > CONFIG.MAX_IMAGE_SIZE
        ) {

            throw new Error("Invalid or oversized backup artwork.");

        }

        return blob;

    }


    // =====================================================
    // EXPORT
    // =====================================================

    async function exportArchive() {

        await runExclusive(async () => {

            const artwork = [];

            for (const item of state.artwork.values()) {

                artwork.push({

                    id: item.id,

                    name: item.name,

                    type: item.type || item.blob.type,

                    createdAt: item.createdAt,

                    data: await blobToDataURL(item.blob)

                });

            }

            const backup = {

                format: CONFIG.BACKUP_FORMAT,

                version: CONFIG.BACKUP_VERSION,

                appVersion: CONFIG.VERSION,

                exportedAt: new Date().toISOString(),

                cards: state.cards,

                artwork,

                collection: [...state.collection.values()],

                stats: state.stats,

                settings: state.settings

            };

            const blob = new Blob(

                [JSON.stringify(backup)],

                { type: "application/json" }

            );

            const url = URL.createObjectURL(blob);

            const link = document.createElement("a");

            link.href = url;

            link.download =

                "anime-archive-" +

                new Date().toISOString().slice(0, 10) +

                ".json";

            document.body.append(link);

            link.click();
            link.remove();

            setTimeout(() => URL.revokeObjectURL(url), 3000);

            toast("Archive exported.");

        });

    }


    // =====================================================
    // IMPORT
    // =====================================================

    async function importArchive(file) {

        if (!file) return;

        if (!confirm(
            "Importing this backup will replace the current archive.\n\n" +
            "Continue?"
        )) return;

        await runExclusive(async () => {

            const backup = JSON.parse(await file.text());

            if (
                backup.format !== CONFIG.BACKUP_FORMAT ||
                backup.version !== CONFIG.BACKUP_VERSION ||
                !Array.isArray(backup.cards) ||
                !Array.isArray(backup.artwork) ||
                !Array.isArray(backup.collection)
            ) {

                throw new Error("Invalid or unsupported archive backup.");

            }

            const cards = backup.cards.map(normalizeCard);

            const cardIds = new Set(cards.map(card => card.id));

            if (cardIds.size !== cards.length) {

                throw new Error("Backup contains duplicate card IDs.");

            }

            const artwork = [];

            for (const item of backup.artwork) {

                const blob = await dataURLToBlob(
                    item.data || item.dataURL || item.base64
                );

                artwork.push({

                    id: String(item.id),

                    name: String(item.name || "Artwork"),

                    type: blob.type,

                    createdAt: item.createdAt,

                    blob

                });

            }

            const artworkIds = new Set(
                artwork.map(item => item.id)
            );

            if (artworkIds.size !== artwork.length) {

                throw new Error("Backup contains duplicate artwork IDs.");

            }

            for (const card of cards) {

                if (
                    card.artworkId &&
                    !artworkIds.has(card.artworkId)
                ) {

                    throw new Error(
                        `Missing artwork for ${card.name}.`
                    );

                }

            }

            const collection = backup.collection

                .filter(item =>
                    cardIds.has(item.cardId) &&
                    Number.isSafeInteger(item.count) &&
                    item.count > 0
                )

                .map(item => ({ ...item }));

            const stats = {

                ...clone(DEFAULT_STATS),
                ...(backup.stats || {})

            };

            stats.totalRolls = Math.max(
                0,
                Number(stats.totalRolls) || 0
            );

            stats.history = Array.isArray(stats.history)

                ? stats.history
                    .filter(item => cardIds.has(item.cardId))
                    .slice(0, CONFIG.HISTORY_LIMIT)

                : [];

            await dbWrite(

                ["cards", "artwork", "collection", "meta"],

                stores => {

                    for (const store of Object.values(stores)) {
                        store.clear();
                    }

                    for (const card of cards) {
                        stores.cards.put(card);
                    }

                    for (const item of artwork) {
                        stores.artwork.put(item);
                    }

                    for (const item of collection) {
                        stores.collection.put(item);
                    }

                    stores.meta.put({
                        key: "stats",
                        value: stats
                    });

                }

            );

            state.settings = normalizeSettings(
                backup.settings || {}
            );

            saveSettings();
            applySettings();

            state.lastRoll = null;

            await loadDatabase();

            resetEditor();
            renderAll();

            toast("Archive imported successfully.");

        });

    }


    // =====================================================
    // RESET
    // =====================================================

    async function resetProgress() {

        if (!confirm(
            "Reset all collection progress and roll history?\n\n" +
            "Created cards and artwork will be preserved."
        )) return;

        await runExclusive(async () => {

            const stats = {

                ...clone(DEFAULT_STATS),

                createdAt: new Date().toISOString()

            };

            await dbWrite(

                ["collection", "meta"],

                stores => {

                    stores.collection.clear();

                    stores.meta.put({
                        key: "stats",
                        value: stats
                    });

                }

            );

            state.collection.clear();

            state.stats = stats;
            state.lastRoll = null;

            renderAll();

            toast("Collection progress reset.");

        });

    }

    async function resetArchive() {

        const confirmation = prompt(
            "This permanently deletes all cards, artwork and progress.\n\n" +
            'Type DELETE to confirm.'
        );

        if (confirmation !== "DELETE") return;

        await runExclusive(async () => {

            await dbWrite(

                ["cards", "artwork", "collection", "meta"],

                stores => {

                    for (const store of Object.values(stores)) {
                        store.clear();
                    }

                }

            );

            state.lastRoll = null;

            await loadDatabase();

            resetEditor();
            renderAll();

            toast("Archive deleted.");

        });

    }


    // =====================================================
    // SETTINGS PAGE
    // =====================================================

    function renderProbabilityReferences() {

        $("rarityReference").innerHTML = RARITIES.map(

            rarity => `

                <div class="reference-row">

                    <span style="color:${rarity.color}">

                        ${rarity.symbol} ${rarity.name}

                    </span>

                    <strong>${formatChance(rarity.chance)}</strong>

                </div>

            `

        ).join("");

        $("finishReference").innerHTML = FINISHES.map(

            finish => `

                <div class="reference-row">

                    <span style="color:${finish.color}">

                        ${finish.symbol} ${finish.name}

                    </span>

                    <strong>${formatChance(finish.chance)}</strong>

                </div>

            `

        ).join("");

    }

    function updateStorageInformation() {

        const size = [...state.artwork.values()].reduce(

            (sum, item) => sum + (item.blob?.size || 0),

            0

        );

        $("storageInformation").innerHTML = `

            Saved cards: ${formatNumber(state.cards.length)}<br>

            Artwork files: ${formatNumber(state.artwork.size)}<br>

            Artwork size: ${formatBytes(size)}<br>

            Storage: IndexedDB / Local browser

        `;

    }


    // =====================================================
    // NAVIGATION / RENDERING
    // =====================================================

    const PAGE_NAMES = {

        roll: "Roll",
        collection: "Collection",
        index: "Card Index",
        studio: "Card Studio",
        settings: "Settings"

    };

    function navigate(page) {

        if (!PAGE_NAMES[page]) return;

        const oldPage = $(`page-${state.page}`);

        if (oldPage) {
            unmountEffects(oldPage);
        }

        state.page = page;

        document.querySelectorAll(".page").forEach(element => {

            element.classList.toggle(

                "active",

                element.id === `page-${page}`

            );

        });

        document.querySelectorAll(".nav-button").forEach(button => {

            button.classList.toggle(

                "active",

                button.dataset.page === page

            );

        });

        $("pageTitle").textContent = PAGE_NAMES[page];

        renderCurrentPage();

    }

    function renderCurrentPage() {

        switch (state.page) {

            case "roll":

                renderRollPage();
                break;

            case "collection":

                renderLibrary("collection");
                break;

            case "index":

                renderLibrary("index");
                break;

            case "studio":

                updatePreview();
                renderBlueprints();
                break;

            case "settings":

                applySettings();
                updateStorageInformation();
                break;

        }

    }

    function renderAll() {

        renderStatistics();

        refreshSeriesOptions();

        renderCurrentPage();

        updateActionState();

    }


    // =====================================================
    // EVENT BINDINGS
    // =====================================================

    function bindEvents() {

        document.querySelectorAll(".nav-button").forEach(button => {

            button.addEventListener("click", () => {

                navigate(button.dataset.page);

            });

        });

        $("rollButton").addEventListener("click", rollCard);

        $("cardForm").addEventListener("submit", event => {

            event.preventDefault();

            saveCard(false);

        });

        $("cardForm").addEventListener("input", event => {

            if (
                event.target.id === "artworkInput" ||
                event.target.id === "cardEffect" ||
                event.target.closest("#effectSettings")
            ) return;

            updatePreview();

        });

        $("cardEffect").addEventListener("change", () => {

            state.editor.effect = {

                ...clone(DEFAULT_EFFECT),

                id: $("cardEffect").value

            };

            renderEffectControls();
            updatePreview();

        });

        $("artworkInput").addEventListener("change", event => {

            handleArtwork(event.target.files[0]);

        });

        $("removeArtworkButton").addEventListener(
            "click",
            removeArtwork
        );

        $("newCardButton").addEventListener("click", () => {

            if (!state.busy && !state.rolling) {
                resetEditor();
            }

        });

        $("generateVariantsButton").addEventListener("click", () => {

            saveCard(true);

        });

        $("deleteCardButton").addEventListener(
            "click",
            deleteCard
        );

        $("blueprintSearch").addEventListener(
            "input",
            renderBlueprints
        );

        $("blueprintList").addEventListener("click", event => {

            const duplicate = event.target.closest(
                "[data-duplicate-card]"
            );

            if (duplicate) {

                editCard(duplicate.dataset.duplicateCard, true);
                return;

            }

            const item = event.target.closest("[data-edit-card]");

            if (item) {

                editCard(item.dataset.editCard);

            }

        });

        $("blueprintList").addEventListener("keydown", event => {

            if (
                event.target.matches("[data-edit-card]") &&
                ["Enter", " "].includes(event.key)
            ) {

                event.preventDefault();

                editCard(event.target.dataset.editCard);

            }

        });

        for (const type of ["collection", "index"]) {

            $(`${type}Grid`).addEventListener("click", event => {

                const tile = event.target.closest(
                    "[data-open-card]"
                );

                if (tile) {

                    openCardDetails(tile.dataset.openCard);

                }

            });

        }

        $("rollCardDisplay").addEventListener("click", () => {

            if (state.lastRoll && !state.rolling) {

                openCardDetails(state.lastRoll.cardId);

            }

        });

        $("closeDialogButton").addEventListener("click", () => {

            $("cardDialog").close();

        });

        $("cardDialog").addEventListener("click", event => {

            if (event.target === $("cardDialog")) {

                const rect = $("cardDialog").getBoundingClientRect();

                if (
                    event.clientX < rect.left ||
                    event.clientX > rect.right ||
                    event.clientY < rect.top ||
                    event.clientY > rect.bottom
                ) {

                    $("cardDialog").close();

                }

            }

        });

        $("cardDialog").addEventListener("close", () => {

            unmountEffects($("dialogContent"));

            $("dialogContent").innerHTML = "";

        });

        const settingBindings = {

            settingAnimations: "animations",
            settingReveal: "revealAnimation",
            settingHide: "hideUndiscovered",
            settingCardSize: "cardSize"

        };

        for (const [id, key] of Object.entries(settingBindings)) {

            $(id).addEventListener("change", event => {

                state.settings[key] =

                    event.target.type === "checkbox"

                        ? event.target.checked

                        : event.target.value;

                if (!state.settings.animations) {

                    unmountEffects(document.body);

                }

                saveSettings();
                applySettings();
                renderAll();

            });

        }

        $("exportButton").addEventListener(
            "click",
            exportArchive
        );

        $("importButton").addEventListener("click", () => {

            $("importInput").click();

        });

        $("importInput").addEventListener("change", event => {

            const file = event.target.files[0];

            event.target.value = "";

            importArchive(file);

        });

        $("resetProgressButton").addEventListener(
            "click",
            resetProgress
        );

        $("resetArchiveButton").addEventListener(
            "click",
            resetArchive
        );

        window.addEventListener("archive-effects-ready", () => {

            populateEffectSelect();
            renderEffectControls();

            renderCurrentPage();

        });

        window.addEventListener("beforeunload", () => {

            unmountEffects(document.body);

            for (const url of state.artworkURLs.values()) {

                URL.revokeObjectURL(url);

            }

            if (state.editor.pendingURL) {

                URL.revokeObjectURL(state.editor.pendingURL);

            }

        });

    }


    // =====================================================
    // INITIALIZATION
    // =====================================================

    async function initialize() {

        try {

            loadSettings();

            state.db = await openDatabase();

            await loadDatabase();

            populateEditorSelects();

            buildFilterBar("collection");
            buildFilterBar("index");

            bindEvents();

            applySettings();

            renderProbabilityReferences();

            resetEditor();

            navigate("roll");

            renderAll();

        } catch (error) {

            console.error(error);

            $("rollButton").disabled = true;

            $("rollResult").innerHTML = `

                <strong>Archive could not be loaded.</strong>

                <span>${escapeHTML(error.message)}</span>

            `;

            toast(
                "Unable to initialize the local archive.",
                "error"
            );

        }

    }

    initialize();

})();
