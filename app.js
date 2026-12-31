"use strict";

(() => {

    const {

        CONFIG,
        RARITIES,
        FINISHES,
        DEFAULT_SETTINGS,
        DEFAULT_STATS,
        DEFAULT_CARD,
        SORT_OPTIONS

    } = window.ARCHIVE_DATA;


    /* =====================================================
       UTILITIES
    ===================================================== */

    const $ = id => document.getElementById(id);

    const $$ = selector =>
        Array.from(document.querySelectorAll(selector));

    const clone = value => structuredClone(value);

    const now = () => new Date().toISOString();

    const wait = ms =>
        new Promise(resolve => setTimeout(resolve, ms));


    function uid() {

        if (globalThis.crypto?.randomUUID) {
            return crypto.randomUUID();
        }

        return Date.now().toString(36) + "-" +
            Math.random().toString(36).slice(2) + "-" +
            Math.random().toString(36).slice(2);

    }


    function escapeHTML(value = "") {

        return String(value).replace(/[&<>"']/g, character => ({

            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"

        })[character]);

    }


    function number(value) {

        return Number(value || 0).toLocaleString();

    }


    function percentage(value) {

        if (!Number.isFinite(value) || value <= 0) {
            return "0%";
        }

        return Number(value.toPrecision(6)) + "%";

    }


    function odds(value) {

        if (!Number.isFinite(value) || value <= 0) {
            return "Unavailable";
        }

        const result = 100 / value;

        return "1 in " + result.toLocaleString(undefined, {

            maximumFractionDigits: result < 100 ? 2 : 0

        });

    }


    function dateLabel(value) {

        if (!value) return "—";

        const date = new Date(value);

        return Number.isNaN(date.getTime())
            ? "—"
            : date.toLocaleString();

    }


    function clamp(value, minimum, maximum, fallback) {

        const numeric = Number(value);

        return Number.isFinite(numeric)
            ? Math.min(maximum, Math.max(minimum, numeric))
            : fallback;

    }


    function getRarity(id) {

        return RARITIES.find(item => item.id === id)
            || RARITIES[0];

    }


    function getFinish(id) {

        return FINISHES.find(item => item.id === id)
            || FINISHES[0];

    }


    function baseChance(card) {

        return getRarity(card.rarity).chance *
            getFinish(card.finish).chance / 100;

    }


    function secureRandom() {

        if (globalThis.crypto?.getRandomValues) {

            const values = new Uint32Array(1);

            crypto.getRandomValues(values);

            return values[0] / 4294967296;

        }

        return Math.random();

    }


    function weightedChoice(items, weightFunction) {

        if (!items.length) return null;

        const total = items.reduce(

            (sum, item) => sum + weightFunction(item),

            0

        );

        if (total <= 0) return null;

        let target = secureRandom() * total;

        for (const item of items) {

            target -= weightFunction(item);

            if (target < 0) return item;

        }

        return items[items.length - 1];

    }


    /* =====================================================
       APPLICATION STATE
    ===================================================== */

    const state = {

        db: null,

        cards: [],

        collection: new Map(),

        artwork: new Map(),

        artworkURLs: new Map(),

        stats: clone(DEFAULT_STATS),

        settings: clone(DEFAULT_SETTINGS),

        page: "roll",

        rolling: false,

        busy: false,

        lastRoll: null,

        editor: {

            id: null,

            familyId: null,

            artworkId: null,

            pendingArtwork: null,

            pendingURL: null

        },

        filters: {

            collection: {

                search: "",
                rarity: "all",
                finish: "all",
                series: "all",
                status: "all",
                sort: "acquired-desc"

            },

            index: {

                search: "",
                rarity: "all",
                finish: "all",
                series: "all",
                status: "all",
                sort: "rarity-desc"

            },

            studio: {

                search: "",
                rarity: "all",
                finish: "all",
                series: "all",
                status: "all",
                sort: "created-desc"

            }

        }

    };


    /* =====================================================
       INDEXEDDB
    ===================================================== */

    function openDatabase() {

        return new Promise((resolve, reject) => {

            const request = indexedDB.open(

                CONFIG.databaseName,

                CONFIG.databaseVersion

            );

            request.onupgradeneeded = event => {

                const db = event.target.result;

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

                new Error("Database is blocked by another tab.")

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


    function dbWrite(storeNames, operation) {

        return new Promise((resolve, reject) => {

            const transaction = state.db.transaction(

                storeNames,

                "readwrite"

            );

            transaction.oncomplete = () => resolve();

            transaction.onerror = () => reject(transaction.error);

            transaction.onabort = () => reject(

                transaction.error || new Error("Transaction aborted.")

            );

            try {

                operation(transaction);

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

        state.cards = cards;

        state.artwork = new Map(

            artwork.map(item => [item.id, item])

        );

        state.collection = new Map(

            collection.map(item => [item.cardId, item])

        );

        const statsRecord = meta.find(item => item.key === "stats");

        state.stats = {

            ...clone(DEFAULT_STATS),

            ...(statsRecord?.value || {})

        };

        if (!state.stats.createdAt) {

            state.stats.createdAt = now();

        }

        refreshArtworkURLs();

    }


    function refreshArtworkURLs() {

        for (const [id, url] of state.artworkURLs) {

            if (!state.artwork.has(id)) {

                URL.revokeObjectURL(url);

                state.artworkURLs.delete(id);

            }

        }

        for (const [id, item] of state.artwork) {

            if (!state.artworkURLs.has(id) && item.blob) {

                state.artworkURLs.set(

                    id,

                    URL.createObjectURL(item.blob)

                );

            }

        }

    }


    async function cleanUnusedArtwork() {

        const used = new Set(

            state.cards.map(card => card.artworkId)

        );

        const unused = [...state.artwork.keys()].filter(

            id => !used.has(id)

        );

        if (!unused.length) return;

        await dbWrite(["artwork"], transaction => {

            const store = transaction.objectStore("artwork");

            unused.forEach(id => store.delete(id));

        });

        unused.forEach(id => state.artwork.delete(id));

        refreshArtworkURLs();

    }


    /* =====================================================
       SETTINGS
    ===================================================== */

    function normalizeSettings(settings = {}) {

        return {

            animations: settings.animations !== false,

            revealAnimation: settings.revealAnimation !== false,

            hideUndiscovered: settings.hideUndiscovered !== false,

            cardSize: ["small", "medium", "large"].includes(

                settings.cardSize

            ) ? settings.cardSize : "medium"

        };

    }


    function loadSettings() {

        try {

            const saved = JSON.parse(

                localStorage.getItem(CONFIG.settingsKey) || "{}"

            );

            state.settings = normalizeSettings(saved);

        } catch {

            state.settings = clone(DEFAULT_SETTINGS);

        }

        applySettings();

    }


    function saveSettings() {

        try {

            localStorage.setItem(

                CONFIG.settingsKey,

                JSON.stringify(state.settings)

            );

        } catch {

            toast("Settings could not be saved.", "error");

        }

        applySettings();

        renderCollection();

        renderIndex();

    }


    function applySettings() {

        document.body.classList.toggle(

            "animations-disabled",

            !state.settings.animations

        );

        document.body.dataset.cardSize = state.settings.cardSize;

        $("settingAnimations").checked = state.settings.animations;

        $("settingReveal").checked = state.settings.revealAnimation;

        $("settingHideUndiscovered").checked =

            state.settings.hideUndiscovered;

        $("settingCardSize").value = state.settings.cardSize;

    }


    /* =====================================================
       PROBABILITY ENGINE
    ===================================================== */

    function buildPool(cards = state.cards) {

        const groups = new Map();

        for (const card of cards) {

            if (!card.enabled || !card.artworkId) continue;

            const key = `${card.rarity}:${card.finish}`;

            if (!groups.has(key)) {

                groups.set(key, {

                    key,

                    rarity: card.rarity,

                    finish: card.finish,

                    weight: baseChance(card),

                    cards: []

                });

            }

            groups.get(key).cards.push(card);

        }

        const entries = [...groups.values()];

        const totalWeight = entries.reduce(

            (sum, group) => sum + group.weight,

            0

        );

        const probabilities = new Map();

        for (const group of entries) {

            const groupProbability = totalWeight > 0

                ? group.weight / totalWeight * 100

                : 0;

            const individualProbability =

                groupProbability / group.cards.length;

            for (const card of group.cards) {

                probabilities.set(card.id, individualProbability);

            }

        }

        return {

            groups: entries,

            totalWeight,

            probabilities,

            count: entries.reduce(

                (sum, group) => sum + group.cards.length,

                0

            )

        };

    }


    function effectiveChance(card, pool = buildPool()) {

        return pool.probabilities.get(card.id) || 0;

    }


    function selectCard() {

        const pool = buildPool();

        const group = weightedChoice(

            pool.groups,

            item => item.weight

        );

        if (!group) return null;

        const index = Math.floor(

            secureRandom() * group.cards.length

        );

        return {

            card: group.cards[index],

            probability: pool.probabilities.get(

                group.cards[index].id

            )

        };

    }


    /* =====================================================
       CARD RENDERER
    ===================================================== */

    function cardHTML(card, options = {}) {

        const rarity = getRarity(card.rarity);

        const finish = getFinish(card.finish);

        const artwork = options.artworkURL ||

            state.artworkURLs.get(card.artworkId) || "";

        const hidden = Boolean(options.hidden);

        const position = card.artworkPosition || {

            zoom: 100,

            x: 50,

            y: 50

        };

        const zoom = clamp(position.zoom, 100, 300, 100) / 100;

        const x = clamp(position.x, 0, 100, 50);

        const y = clamp(position.y, 0, 100, 50);

        const particles = Array.from(

            { length: 12 },

            (_, index) => {

                const left = (index * 37 + 11) % 100;

                const top = (index * 23 + 17) % 100;

                return `

                    <i style="
                        --particle-x:${left}%;
                        --particle-y:${top}%;
                        --particle-delay:${index * -0.37}s;
                    "></i>

                `;

            }

        ).join("");

        return `

            <div
                class="
                    anime-card
                    finish-${finish.id}
                    rarity-${rarity.id}
                    ${hidden ? "undiscovered" : ""}
                "
                style="
                    --rarity-color:${rarity.color};
                    --rarity-glow:${rarity.glow};
                    --finish-color:${finish.color};
                "
            >

                <div class="card-inner">

                    <div class="card-artwork">

                        ${artwork && !hidden ? `

                            <img
                                src="${escapeHTML(artwork)}"
                                alt="${escapeHTML(card.name)}"
                                draggable="false"
                                style="
                                    object-position:${x}% ${y}%;
                                    transform:scale(${zoom});
                                    transform-origin:${x}% ${y}%;
                                "
                            >

                        ` : `

                            <div class="artwork-placeholder">

                                <span>${hidden ? "?" : "✦"}</span>

                                <small>
                                    ${hidden
                                        ? "UNDISCOVERED"
                                        : "YOUR ARTWORK"}
                                </small>

                            </div>

                        `}

                        <div class="artwork-vignette"></div>

                        <div class="finish-overlay"></div>

                        <div class="finish-shine"></div>

                        <div class="card-particles">

                            ${particles}

                        </div>

                        <div class="card-rarity">

                            ${escapeHTML(rarity.name)}

                        </div>

                        ${card.series ? `

                            <div class="card-series">

                                ${escapeHTML(card.series)}

                            </div>

                        ` : ""}

                    </div>

                    <div class="card-caption">

                        <div class="card-character">

                            ${escapeHTML(card.name || "Character Name")}

                        </div>

                        <div class="card-subtitle">

                            ${escapeHTML(card.form || card.series || " ")}

                        </div>

                        <div class="card-finish-label">

                            <span></span>

                            ${escapeHTML(finish.name)}

                            <span></span>

                        </div>

                    </div>

                </div>

            </div>

        `;

    }


    function emptyHTML(title, description, create = false) {

        return `

            <div class="empty-state">

                <div class="empty-icon">◇</div>

                <h3>${escapeHTML(title)}</h3>

                <p>${escapeHTML(description)}</p>

                ${create ? `

                    <button
                        class="button primary"
                        data-action="create"
                    >
                        Create your first card
                    </button>

                ` : ""}

            </div>

        `;

    }


    /* =====================================================
       GLOBAL RENDERING
    ===================================================== */

    function renderStatistics() {

        const owned = [...state.collection.values()];

        const unique = state.cards.filter(

            card => (state.collection.get(card.id)?.count || 0) > 0

        ).length;

        const totalOwned = owned.reduce(

            (sum, item) => sum + item.count,

            0

        );

        const completion = state.cards.length

            ? unique / state.cards.length * 100

            : 0;

        $("statRolls").textContent = number(state.stats.totalRolls);

        $("statUnique").textContent = number(unique);

        $("statOwned").textContent = number(totalOwned);

        $("statCompletion").textContent =

            completion.toFixed(1).replace(/\.0$/, "") + "%";

        $("navCollectionCount").textContent = number(unique);

        $("navIndexCount").textContent = number(state.cards.length);

    }


    function renderDistribution() {

        const pool = buildPool();

        const values = RARITIES.map(rarity => {

            const chance = pool.groups

                .filter(group => group.rarity === rarity.id)

                .reduce(

                    (sum, group) => sum +

                        (pool.totalWeight

                            ? group.weight / pool.totalWeight * 100

                            : 0),

                    0

                );

            return `

                <div class="distribution-row">

                    <div class="distribution-label">

                        <span style="color:${rarity.color}">

                            ${rarity.name}

                        </span>

                        <span>${percentage(chance)}</span>

                    </div>

                    <div class="distribution-track">

                        <div style="
                            width:${chance}%;
                            background:${rarity.color};
                        "></div>

                    </div>

                </div>

            `;

        });

        $("rarityDistribution").innerHTML =

            values.join("") +

            `<p class="muted probability-note">

                Effective distribution of your current rolling pool.

            </p>`;

    }


    function renderRecentRolls() {

        const history = state.stats.history.slice(

            0,

            CONFIG.recentRollLimit

        );

        if (!history.length) {

            $("recentRolls").innerHTML =

                `<div class="empty-small">No cards rolled yet.</div>`;

            return;

        }

        $("recentRolls").innerHTML = history.map(entry => {

            const card = state.cards.find(

                item => item.id === entry.cardId

            );

            const rarity = getRarity(entry.rarity);

            const finish = getFinish(entry.finish);

            const artwork = card

                ? state.artworkURLs.get(card.artworkId)

                : null;

            return `

                <button
                    class="recent-item"
                    data-action="view"
                    data-id="${escapeHTML(entry.cardId)}"
                    ${card ? "" : "disabled"}
                >

                    <div class="recent-thumbnail">

                        ${artwork ? `

                            <img src="${escapeHTML(artwork)}" alt="">

                        ` : "◇"}

                    </div>

                    <div class="recent-info">

                        <strong>${escapeHTML(entry.name)}</strong>

                        <small style="color:${rarity.color}">

                            ${rarity.name} · ${finish.name}

                        </small>

                    </div>

                    ${entry.isNew

                        ? `<span class="new-label">NEW</span>`

                        : `<span class="muted">×${number(entry.count)}</span>`

                    }

                </button>

            `;

        }).join("");

    }


    function renderRollPage() {

        const pool = buildPool();

        $("poolCount").textContent =

            `${number(pool.count)} available cards`;

        $("rollButton").disabled =

            !pool.count || state.rolling || state.busy;

        if (!state.lastRoll && !state.rolling) {

            $("rollCardSlot").innerHTML = `

                <div class="card-placeholder">

                    <span>✦</span>

                    <small>ANIME ARCHIVE</small>

                </div>

            `;

            $("rollResult").innerHTML = pool.count

                ? `<h3>Ready to roll</h3>

                   <p>Discover a new addition to your archive.</p>`

                : `<h3>Awaiting discovery</h3>

                   <p>Create your first card in Card Studio.</p>`;

        }

        renderRecentRolls();

        renderDistribution();

    }


    function renderAll() {

        renderStatistics();

        renderRollPage();

        renderCollection();

        renderIndex();

        renderBlueprints();

        refreshSeriesOptions();

        updateStorageInformation();

    }


    /* =====================================================
       ROLLING
    ===================================================== */

    async function rollCard() {

        if (state.rolling || state.busy) return;

        const result = selectCard();

        if (!result) {

            toast("Create an enabled card before rolling.", "error");

            return;

        }

        state.rolling = true;

        $("rollButton").disabled = true;

        $("rollButton").textContent = "ROLLING...";

        const { card, probability } = result;

        try {

            if (state.settings.revealAnimation) {

                $("rollStage").classList.add("rolling");

                $("rollCardSlot").innerHTML = `

                    <div class="card-placeholder rolling-card">

                        <span>✦</span>

                        <small>DISCOVERING...</small>

                    </div>

                `;

                await wait(CONFIG.revealDuration);

            }

            const previous = state.collection.get(card.id);

            const isNew = !previous || previous.count === 0;

            const timestamp = now();

            const owned = {

                cardId: card.id,

                count: (previous?.count || 0) + 1,

                firstAcquired: previous?.firstAcquired || timestamp,

                lastAcquired: timestamp,

                firstProbability:

                    previous?.firstProbability ?? probability,

                lastProbability: probability

            };

            const historyEntry = {

                id: uid(),

                cardId: card.id,

                name: card.name,

                rarity: card.rarity,

                finish: card.finish,

                probability,

                count: owned.count,

                isNew,

                timestamp

            };

            const nextStats = {

                ...state.stats,

                totalRolls: state.stats.totalRolls + 1,

                history: [

                    historyEntry,

                    ...state.stats.history

                ].slice(0, CONFIG.maxHistory)

            };

            await dbWrite(

                ["collection", "meta"],

                transaction => {

                    transaction

                        .objectStore("collection")

                        .put(owned);

                    transaction

                        .objectStore("meta")

                        .put({

                            key: "stats",

                            value: nextStats

                        });

                }

            );

            state.collection.set(card.id, owned);

            state.stats = nextStats;

            state.lastRoll = historyEntry;

            $("rollCardSlot").innerHTML = cardHTML(card);

            const rarity = getRarity(card.rarity);

            const finish = getFinish(card.finish);

            $("rollStage").style.setProperty(

                "--stage-glow",

                rarity.glow

            );

            $("rollResult").innerHTML = `

                <div class="roll-result-status ${isNew ? "new" : ""}">

                    ${isNew ? "✦ NEW DISCOVERY" : "DUPLICATE ACQUIRED"}

                </div>

                <h3>${escapeHTML(card.name)}</h3>

                <p style="color:${rarity.color}">

                    ${rarity.name} · ${finish.name}

                </p>

                <div class="roll-result-meta">

                    <span>${odds(probability)}</span>

                    <span>Owned ×${number(owned.count)}</span>

                </div>

            `;

            if (state.settings.revealAnimation) {

                $("rollCardSlot").classList.remove("reveal");

                void $("rollCardSlot").offsetWidth;

                $("rollCardSlot").classList.add("reveal");

            }

            renderStatistics();

            renderRecentRolls();

            renderCollection();

            renderIndex();

            renderBlueprints();

        } catch (error) {

            console.error(error);

            toast("The roll could not be saved.", "error");

            state.lastRoll = null;

        } finally {

            state.rolling = false;

            $("rollStage").classList.remove("rolling");

            $("rollButton").textContent = "ROLL CARD";

            renderRollPage();

        }

    }


    /* =====================================================
       FILTERS AND SORTING
    ===================================================== */

    function buildFilterBar(type) {

        const target = $(`${type}Filters`);

        const filters = state.filters[type];

        const series = [...new Set(

            state.cards.map(card => card.series).filter(Boolean)

        )].sort((a, b) => a.localeCompare(b));

        const statusOptions = type === "studio"

            ? `

                <option value="all">All statuses</option>

                <option value="enabled">Enabled</option>

                <option value="disabled">Disabled</option>

            `

            : `

                <option value="all">All discoveries</option>

                <option value="owned">Discovered</option>

                <option value="missing">Undiscovered</option>

            `;

        target.innerHTML = `

            <input
                type="search"
                data-filter="search"
                placeholder="Search cards..."
                value="${escapeHTML(filters.search)}"
            >

            <select data-filter="rarity">

                <option value="all">All rarities</option>

                ${RARITIES.map(item => `

                    <option value="${item.id}">${item.name}</option>

                `).join("")}

            </select>

            <select data-filter="finish">

                <option value="all">All finishes</option>

                ${FINISHES.map(item => `

                    <option value="${item.id}">${item.name}</option>

                `).join("")}

            </select>

            <select data-filter="series">

                <option value="all">All sets</option>

                ${series.map(item => `

                    <option value="${escapeHTML(item)}">

                        ${escapeHTML(item)}

                    </option>

                `).join("")}

            </select>

            ${type !== "collection" ? `

                <select data-filter="status">

                    ${statusOptions}

                </select>

            ` : ""}

            <select data-filter="sort">

                ${SORT_OPTIONS.map(item => `

                    <option value="${item.id}">${item.name}</option>

                `).join("")}

            </select>

        `;

        target.querySelectorAll("[data-filter]").forEach(input => {

            const key = input.dataset.filter;

            input.value = filters[key];

            if (input.tagName === "SELECT" && !input.value) {

                input.value = "all";

                filters[key] = input.value;

            }

            input.addEventListener("input", () => {

                filters[key] = input.value;

                if (type === "collection") renderCollection();

                if (type === "index") renderIndex();

                if (type === "studio") renderBlueprints();

            });

        });

    }


    function refreshSeriesOptions() {

        const series = [...new Set(

            state.cards.map(card => card.series).filter(Boolean)

        )].sort((a, b) => a.localeCompare(b));

        $("seriesSuggestions").innerHTML = series.map(item =>

            `<option value="${escapeHTML(item)}"></option>`

        ).join("");

        for (const type of ["collection", "index", "studio"]) {

            const select = $(`${type}Filters`)

                .querySelector('[data-filter="series"]');

            if (!select) continue;

            select.innerHTML = `

                <option value="all">All sets</option>

                ${series.map(item => `

                    <option value="${escapeHTML(item)}">

                        ${escapeHTML(item)}

                    </option>

                `).join("")}

            `;

            select.value = state.filters[type].series;

            if (!select.value) {

                select.value = "all";

                state.filters[type].series = "all";

            }

        }

    }


    function filteredCards(type) {

        const filters = state.filters[type];

        const search = filters.search.trim().toLowerCase();

        const pool = buildPool();

        const cards = state.cards.filter(card => {

            const owned = state.collection.get(card.id)?.count || 0;

            if (type === "collection" && !owned) return false;

            if (filters.rarity !== "all" &&

                card.rarity !== filters.rarity) return false;

            if (filters.finish !== "all" &&

                card.finish !== filters.finish) return false;

            if (filters.series !== "all" &&

                card.series !== filters.series) return false;

            if (filters.status === "owned" && !owned) return false;

            if (filters.status === "missing" && owned) return false;

            if (filters.status === "enabled" && !card.enabled) return false;

            if (filters.status === "disabled" && card.enabled) return false;

            if (search) {

                const text = [

                    card.name,

                    card.series,

                    card.form,

                    card.description,

                    getRarity(card.rarity).name,

                    getFinish(card.finish).name

                ].join(" ").toLowerCase();

                if (!text.includes(search)) return false;

            }

            return true;

        });

        const nameSort = (a, b) => a.name.localeCompare(b.name);

        cards.sort((a, b) => {

            const ownedA = state.collection.get(a.id);

            const ownedB = state.collection.get(b.id);

            switch (filters.sort) {

                case "name-desc":

                    return nameSort(b, a);

                case "rarity-desc":

                    return getRarity(b.rarity).rank -

                        getRarity(a.rarity).rank || nameSort(a, b);

                case "rarity-asc":

                    return getRarity(a.rarity).rank -

                        getRarity(b.rarity).rank || nameSort(a, b);

                case "finish-desc":

                    return getFinish(b.finish).rank -

                        getFinish(a.finish).rank || nameSort(a, b);

                case "odds-desc":

                    return (

                        effectiveChance(a, pool) || Infinity

                    ) - (

                        effectiveChance(b, pool) || Infinity

                    ) || nameSort(a, b);

                case "owned-desc":

                    return (ownedB?.count || 0) -

                        (ownedA?.count || 0) || nameSort(a, b);

                case "created-desc":

                    return String(b.createdAt).localeCompare(

                        String(a.createdAt)

                    );

                case "acquired-desc":

                    return String(ownedB?.lastAcquired || "")

                        .localeCompare(

                            String(ownedA?.lastAcquired || "")

                        );

                default:

                    return nameSort(a, b);

            }

        });

        return cards;

    }


    /* =====================================================
       COLLECTION AND INDEX
    ===================================================== */

    function collectionTile(card, indexMode = false, pool) {

        const owned = state.collection.get(card.id)?.count || 0;

        const hidden = indexMode && !owned &&

            state.settings.hideUndiscovered;

        return `

            <button
                class="collection-tile"
                data-action="view"
                data-id="${escapeHTML(card.id)}"
            >

                ${cardHTML(card, { hidden })}

                <div class="tile-meta">

                    <span>${odds(effectiveChance(card, pool))}</span>

                    <strong class="${owned ? "owned-label" : "missing-label"}">

                        ${owned ? `×${number(owned)}` : "Missing"}

                    </strong>

                </div>

                ${!card.enabled ? `

                    <div class="disabled-label">POOL DISABLED</div>

                ` : ""}

            </button>

        `;

    }


    function renderCollection() {

        const cards = filteredCards("collection");

        const pool = buildPool();

        $("collectionResultCount").textContent =

            `${number(cards.length)} cards`;

        if (!cards.length) {

            $("collectionGrid").innerHTML = emptyHTML(

                "No collected cards",

                state.collection.size

                    ? "No cards match your current filters."

                    : "Roll cards to begin your collection."

            );

            return;

        }

        $("collectionGrid").innerHTML = cards.map(

            card => collectionTile(card, false, pool)

        ).join("");

    }


    function renderIndex() {

        const cards = filteredCards("index");

        const pool = buildPool();

        $("indexResultCount").textContent =

            `${number(cards.length)} of ${number(state.cards.length)} cards`;

        if (!cards.length) {

            $("indexGrid").innerHTML = emptyHTML(

                "Archive is empty",

                state.cards.length

                    ? "No cards match your current filters."

                    : "Create your first collectible card blueprint.",

                !state.cards.length

            );

            return;

        }

        $("indexGrid").innerHTML = cards.map(

            card => collectionTile(card, true, pool)

        ).join("");

    }


    /* =====================================================
       CARD DETAILS
    ===================================================== */

    function openCardDetails(id) {

        const card = state.cards.find(item => item.id === id);

        if (!card) return;

        const owned = state.collection.get(id);

        const rarity = getRarity(card.rarity);

        const finish = getFinish(card.finish);

        const hidden = !owned?.count &&

            state.settings.hideUndiscovered &&

            state.page !== "studio";

        $("cardModalContent").innerHTML = `

            <div class="modal-layout">

                <div class="modal-card">

                    ${cardHTML(card, { hidden })}

                </div>

                <div class="modal-information">

                    <div class="eyebrow">

                        ${escapeHTML(card.series || "ANIME ARCHIVE")}

                    </div>

                    <h2>${escapeHTML(card.name)}</h2>

                    <p>${escapeHTML(card.form || "")}</p>

                    <div class="detail-rarity" style="color:${rarity.color}">

                        ${rarity.name} · ${finish.name}

                    </div>

                    <div class="detail-list">

                        <div>

                            <span>Copies owned</span>

                            <strong>${number(owned?.count || 0)}</strong>

                        </div>

                        <div>

                            <span>Base combination odds</span>

                            <strong>${odds(baseChance(card))}</strong>

                        </div>

                        <div>

                            <span>Current individual odds</span>

                            <strong>${odds(effectiveChance(card))}</strong>

                        </div>

                        <div>

                            <span>First acquired</span>

                            <strong>${dateLabel(owned?.firstAcquired)}</strong>

                        </div>

                        <div>

                            <span>Odds at first acquisition</span>

                            <strong>

                                ${owned

                                    ? odds(owned.firstProbability)

                                    : "—"}

                            </strong>

                        </div>

                        <div>

                            <span>Last acquired</span>

                            <strong>${dateLabel(owned?.lastAcquired)}</strong>

                        </div>

                        <div>

                            <span>Rolling pool</span>

                            <strong>${card.enabled ? "Enabled" : "Disabled"}</strong>

                        </div>

                    </div>

                    ${card.description ? `

                        <div class="card-description">

                            ${escapeHTML(card.description)}

                        </div>

                    ` : ""}

                    <button
                        class="button secondary"
                        data-action="edit"
                        data-id="${escapeHTML(card.id)}"
                    >

                        Edit blueprint

                    </button>

                </div>

            </div>

        `;

        if (!$("cardModal").open) {

            $("cardModal").showModal();

        }

    }


    /* =====================================================
       CARD STUDIO
    ===================================================== */

    function populateEditorSelects() {

        $("cardRarity").innerHTML = RARITIES.map(item => `

            <option value="${item.id}">

                ${item.name} — ${item.chance}%

            </option>

        `).join("");

        $("cardFinish").innerHTML = FINISHES.map(item => `

            <option value="${item.id}">

                ${item.name} — ${item.chance}%

            </option>

        `).join("");

    }


    function clearPendingArtwork() {

        if (state.editor.pendingURL) {

            URL.revokeObjectURL(state.editor.pendingURL);

        }

        state.editor.pendingArtwork = null;

        state.editor.pendingURL = null;

    }


    function resetEditor() {

        clearPendingArtwork();

        state.editor.id = null;

        state.editor.familyId = null;

        state.editor.artworkId = null;

        $("cardForm").reset();

        $("cardRarity").value = "common";

        $("cardFinish").value = "normal";

        $("cardEnabled").checked = true;

        $("artworkZoom").value = 100;

        $("artworkX").value = 50;

        $("artworkY").value = 50;

        $("editorTitle").textContent = "New card blueprint";

        $("saveCardButton").textContent = "Create card";

        $("deleteCardButton").hidden = true;

        $("uploadLabel").textContent = "Upload artwork";

        updatePreview();

    }


    function readEditor() {

        const existing = state.cards.find(

            card => card.id === state.editor.id

        );

        return {

            ...clone(DEFAULT_CARD),

            id: state.editor.id,

            familyId: state.editor.familyId,

            name: $("cardName").value.trim(),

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

            enabled: $("cardEnabled").checked,

            createdAt: existing?.createdAt || now(),

            updatedAt: now()

        };

    }


    function updatePreview() {

        const card = readEditor();

        const rarity = getRarity(card.rarity);

        const finish = getFinish(card.finish);

        const probability = baseChance(card);

        $("studioPreview").innerHTML = cardHTML(card, {

            artworkURL: state.editor.pendingURL

        });

        $("previewOdds").textContent = odds(probability);

        $("previewPercentage").textContent = percentage(probability);

        $("previewRarityChance").textContent =

            percentage(rarity.chance);

        $("previewFinishChance").textContent =

            percentage(finish.chance);

        $("finishDescription").textContent = finish.description;

        $("zoomValue").textContent = card.artworkPosition.zoom + "%";

        $("xValue").textContent = card.artworkPosition.x + "%";

        $("yValue").textContent = card.artworkPosition.y + "%";

    }


    function editCard(id, duplicate = false) {

        if (state.busy || state.rolling) return;

        const card = state.cards.find(item => item.id === id);

        if (!card) return;

        clearPendingArtwork();

        state.editor.id = duplicate ? null : card.id;

        state.editor.familyId = card.familyId || card.id;

        state.editor.artworkId = card.artworkId;

        $("cardName").value = card.name;

        $("cardSeries").value = card.series;

        $("cardFormName").value = card.form;

        $("cardDescription").value = card.description;

        $("cardRarity").value = card.rarity;

        $("cardFinish").value = card.finish;

        $("cardEnabled").checked = card.enabled;

        $("artworkZoom").value = card.artworkPosition?.zoom || 100;

        $("artworkX").value = card.artworkPosition?.x ?? 50;

        $("artworkY").value = card.artworkPosition?.y ?? 50;

        $("editorTitle").textContent = duplicate

            ? "Duplicate card blueprint"

            : "Edit card blueprint";

        $("saveCardButton").textContent = duplicate

            ? "Create duplicate"

            : "Save changes";

        $("deleteCardButton").hidden = duplicate;

        $("uploadLabel").textContent =

            state.artwork.get(card.artworkId)?.name || "Artwork loaded";

        if ($("cardModal").open) $("cardModal").close();

        navigate("studio");

        updatePreview();

        window.scrollTo({ top: 0, behavior: "smooth" });

    }


    /* =====================================================
       ARTWORK UPLOAD
    ===================================================== */

    async function validateImage(blob) {

        const url = URL.createObjectURL(blob);

        try {

            await new Promise((resolve, reject) => {

                const image = new Image();

                image.onload = () => {

                    if (!image.naturalWidth || !image.naturalHeight) {

                        reject(new Error("Invalid image dimensions."));

                    } else {

                        resolve();

                    }

                };

                image.onerror = () => reject(

                    new Error("The image could not be opened.")

                );

                image.src = url;

            });

        } finally {

            URL.revokeObjectURL(url);

        }

    }


    async function handleArtwork(file) {

        if (!file || state.busy) return;

        if (!CONFIG.supportedImageTypes.includes(file.type)) {

            toast("Unsupported artwork format.", "error");

            return;

        }

        if (file.size > CONFIG.maxArtworkSize) {

            toast("Artwork must be smaller than 25 MB.", "error");

            return;

        }

        try {

            await validateImage(file);

            clearPendingArtwork();

            state.editor.pendingArtwork = {

                id: uid(),

                name: file.name,

                type: file.type,

                blob: file,

                createdAt: now()

            };

            state.editor.pendingURL = URL.createObjectURL(file);

            $("uploadLabel").textContent = file.name;

            updatePreview();

        } catch (error) {

            toast(error.message, "error");

        }

    }


    function removeArtwork() {

        clearPendingArtwork();

        state.editor.artworkId = null;

        $("artworkInput").value = "";

        $("uploadLabel").textContent = "Upload artwork";

        updatePreview();

    }


    /* =====================================================
       CREATE / UPDATE / GENERATE VARIANTS
    ===================================================== */

    function validateEditor(card) {

        if (!card.name) {

            throw new Error("Enter a character name.");

        }

        if (!card.artworkId && !state.editor.pendingArtwork) {

            throw new Error("Upload artwork before saving.");

        }

        if (!RARITIES.some(item => item.id === card.rarity)) {

            throw new Error("Invalid rarity.");

        }

        if (!FINISHES.some(item => item.id === card.finish)) {

            throw new Error("Invalid card finish.");

        }

    }


    async function saveCard(generateVariants = false) {

        if (state.busy || state.rolling) return;

        state.busy = true;

        try {

            const card = readEditor();

            validateEditor(card);

            const pendingArtwork = state.editor.pendingArtwork;

            if (pendingArtwork) {

                card.artworkId = pendingArtwork.id;

            }

            card.id = card.id || uid();

            card.familyId = card.familyId || card.id;

            const cardsToSave = [];

            if (generateVariants) {

                const familyCards = state.cards.filter(

                    item => item.familyId === card.familyId

                );

                for (const finish of FINISHES) {

                    const existing = familyCards.find(

                        item => item.finish === finish.id &&

                            item.rarity === card.rarity

                    );

                    if (existing && existing.id !== card.id) {

                        continue;

                    }

                    const variant = clone(card);

                    variant.finish = finish.id;

                    variant.id = finish.id === card.finish

                        ? card.id

                        : uid();

                    if (state.cards.some(

                        item => item.id === variant.id

                    )) {

                        variant.createdAt = state.cards.find(

                            item => item.id === variant.id

                        ).createdAt;

                    }

                    cardsToSave.push(variant);

                }

            } else {

                cardsToSave.push(card);

            }

            if (!cardsToSave.length) {

                toast("All variants already exist.");

                return;

            }

            await dbWrite(

                ["cards", "artwork"],

                transaction => {

                    const cardStore = transaction.objectStore("cards");

                    if (pendingArtwork) {

                        transaction

                            .objectStore("artwork")

                            .put(pendingArtwork);

                    }

                    cardsToSave.forEach(item => cardStore.put(item));

                }

            );

            if (pendingArtwork) {

                state.artwork.set(pendingArtwork.id, pendingArtwork);

            }

            for (const item of cardsToSave) {

                const index = state.cards.findIndex(

                    existing => existing.id === item.id

                );

                if (index >= 0) {

                    state.cards[index] = item;

                } else {

                    state.cards.push(item);

                }

            }

            refreshArtworkURLs();

            clearPendingArtwork();

            resetEditor();

            renderAll();

            toast(generateVariants

                ? `${cardsToSave.length} card blueprints saved.`

                : "Card blueprint saved."

            );

            try {

                await cleanUnusedArtwork();

            } catch (error) {

                console.warn("Artwork cleanup failed:", error);

            }

        } catch (error) {

            console.error(error);

            toast(error.message || "Card could not be saved.", "error");

        } finally {

            state.busy = false;

            renderRollPage();

        }

    }


    async function deleteCard(id) {

        if (state.busy || state.rolling) return;

        const card = state.cards.find(item => item.id === id);

        if (!card) return;

        const owned = state.collection.get(id)?.count || 0;

        const confirmed = confirm(

            `Delete "${card.name}" (${getFinish(card.finish).name})?\n\n` +

            `This also removes ${owned} collected copies. ` +

            `This cannot be undone.`

        );

        if (!confirmed) return;

        state.busy = true;

        try {

            const nextStats = {

                ...state.stats,

                history: state.stats.history.filter(

                    entry => entry.cardId !== id

                )

            };

            await dbWrite(

                ["cards", "collection", "meta"],

                transaction => {

                    transaction.objectStore("cards").delete(id);

                    transaction.objectStore("collection").delete(id);

                    transaction.objectStore("meta").put({

                        key: "stats",

                        value: nextStats

                    });

                }

            );

            state.cards = state.cards.filter(item => item.id !== id);

            state.collection.delete(id);

            state.stats = nextStats;

            if (state.lastRoll?.cardId === id) {

                state.lastRoll = null;

            }

            if (state.editor.id === id) resetEditor();

            renderAll();

            toast("Card deleted.");

            try {

                await cleanUnusedArtwork();

            } catch (error) {

                console.warn(error);

            }

        } catch (error) {

            toast("Card could not be deleted.", "error");

        } finally {

            state.busy = false;

            renderRollPage();

        }

    }


    function renderBlueprints() {

        const cards = filteredCards("studio");

        const pool = buildPool();

        $("blueprintCount").textContent =

            `${number(state.cards.length)} blueprints`;

        if (!cards.length) {

            $("blueprintList").innerHTML = emptyHTML(

                "No blueprints",

                "Created cards will appear here."

            );

            return;

        }

        $("blueprintList").innerHTML = cards.map(card => {

            const rarity = getRarity(card.rarity);

            const finish = getFinish(card.finish);

            const artwork = state.artworkURLs.get(card.artworkId);

            return `

                <div class="blueprint-row">

                    <div class="blueprint-thumbnail">

                        ${artwork

                            ? `<img src="${escapeHTML(artwork)}" alt="">`

                            : "◇"}

                    </div>

                    <div class="blueprint-info">

                        <strong>${escapeHTML(card.name)}</strong>

                        <small>

                            ${escapeHTML(

                                [card.series, card.form]

                                    .filter(Boolean)

                                    .join(" · ")

                            )}

                        </small>

                        <small style="color:${rarity.color}">

                            ${rarity.name} · ${finish.name}

                        </small>

                    </div>

                    <div class="blueprint-odds">

                        <strong>${odds(effectiveChance(card, pool))}</strong>

                        <small>${card.enabled ? "Enabled" : "Disabled"}</small>

                    </div>

                    <div class="blueprint-actions">

                        <button
                            class="button secondary small"
                            data-action="edit"
                            data-id="${escapeHTML(card.id)}"
                        >

                            Edit

                        </button>

                        <button
                            class="button secondary small"
                            data-action="duplicate"
                            data-id="${escapeHTML(card.id)}"
                        >

                            Duplicate

                        </button>

                        <button
                            class="button danger small"
                            data-action="delete"
                            data-id="${escapeHTML(card.id)}"
                        >

                            Delete

                        </button>

                    </div>

                </div>

            `;

        }).join("");

    }


    /* =====================================================
       BACKUP AND RESTORE
    ===================================================== */

    function blobToDataURL(blob) {

        return new Promise((resolve, reject) => {

            const reader = new FileReader();

            reader.onload = () => resolve(reader.result);

            reader.onerror = () => reject(reader.error);

            reader.readAsDataURL(blob);

        });

    }


    function dataURLToBlob(dataURL) {

        const match = /^data:([^;,]+);base64,([A-Za-z0-9+/=]+)$/

            .exec(dataURL);

        if (!match) throw new Error("Invalid artwork data.");

        const mime = match[1];

        if (!CONFIG.supportedImageTypes.includes(mime)) {

            throw new Error("Unsupported backup artwork type.");

        }

        const binary = atob(match[2]);

        const bytes = new Uint8Array(binary.length);

        for (let i = 0; i < binary.length; i++) {

            bytes[i] = binary.charCodeAt(i);

        }

        if (bytes.length > CONFIG.maxArtworkSize) {

            throw new Error("Backup artwork exceeds the size limit.");

        }

        return new Blob([bytes], { type: mime });

    }


    async function exportArchive() {

        if (state.busy || state.rolling) return;

        state.busy = true;

        $("exportButton").disabled = true;

        $("exportButton").textContent = "Exporting...";

        try {

            const artwork = [];

            for (const item of state.artwork.values()) {

                artwork.push({

                    id: item.id,

                    name: item.name,

                    type: item.type,

                    createdAt: item.createdAt,

                    data: await blobToDataURL(item.blob)

                });

            }

            const backup = {

                format: CONFIG.backupFormat,

                version: CONFIG.backupVersion,

                exportedAt: now(),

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

            const anchor = document.createElement("a");

            anchor.href = url;

            anchor.download =

                `anime-archive-${now().slice(0, 10)}.json`;

            document.body.appendChild(anchor);

            anchor.click();

            anchor.remove();

            setTimeout(() => URL.revokeObjectURL(url), 3000);

            toast("Archive exported.");

        } catch (error) {

            console.error(error);

            toast("Archive export failed.", "error");

        } finally {

            state.busy = false;

            $("exportButton").disabled = false;

            $("exportButton").textContent = "Export archive";

        }

    }


    function validID(value) {

        return typeof value === "string" &&

            /^[A-Za-z0-9_-]{1,128}$/.test(value);

    }


    function normalizeImportedCard(card) {

        if (!validID(card.id) || !validID(card.artworkId)) {

            throw new Error("Invalid card identifier.");

        }

        if (!RARITIES.some(item => item.id === card.rarity) ||

            !FINISHES.some(item => item.id === card.finish)) {

            throw new Error("Invalid rarity or finish in backup.");

        }

        const name = String(card.name || "").trim().slice(0, 80);

        if (!name) throw new Error("Backup contains an unnamed card.");

        return {

            id: card.id,

            familyId: validID(card.familyId)

                ? card.familyId

                : card.id,

            name,

            series: String(card.series || "").slice(0, 80),

            form: String(card.form || "").slice(0, 80),

            description: String(card.description || "").slice(0, 2000),

            rarity: card.rarity,

            finish: card.finish,

            artworkId: card.artworkId,

            artworkPosition: {

                zoom: clamp(card.artworkPosition?.zoom, 100, 300, 100),

                x: clamp(card.artworkPosition?.x, 0, 100, 50),

                y: clamp(card.artworkPosition?.y, 0, 100, 50)

            },

            enabled: card.enabled !== false,

            createdAt: String(card.createdAt || now()),

            updatedAt: String(card.updatedAt || now())

        };

    }


    async function importArchive(file) {

        if (!file || state.busy || state.rolling) return;

        state.busy = true;

        try {

            const backup = JSON.parse(await file.text());

            if (

                backup.format !== CONFIG.backupFormat ||

                backup.version !== CONFIG.backupVersion ||

                !Array.isArray(backup.cards) ||

                !Array.isArray(backup.artwork) ||

                !Array.isArray(backup.collection)

            ) {

                throw new Error("Invalid or incompatible archive backup.");

            }

            const cards = backup.cards.map(normalizeImportedCard);

            const cardIDs = new Set(cards.map(card => card.id));

            if (cardIDs.size !== cards.length) {

                throw new Error("Duplicate card identifiers in backup.");

            }

            const artwork = [];

            const artworkIDs = new Set();

            for (const item of backup.artwork) {

                if (!validID(item.id) || artworkIDs.has(item.id)) {

                    throw new Error("Invalid artwork identifier.");

                }

                const blob = dataURLToBlob(item.data);

                await validateImage(blob);

                artworkIDs.add(item.id);

                artwork.push({

                    id: item.id,

                    name: String(item.name || "Artwork"),

                    type: blob.type,

                    blob,

                    createdAt: String(item.createdAt || now())

                });

            }

            for (const card of cards) {

                if (!artworkIDs.has(card.artworkId)) {

                    throw new Error("Backup contains missing artwork.");

                }

            }

            const collection = [];

            const collectionIDs = new Set();

            for (const item of backup.collection) {

                if (!cardIDs.has(item.cardId)) continue;

                if (collectionIDs.has(item.cardId)) {

                    throw new Error("Duplicate collection record.");

                }

                const count = Number(item.count);

                if (!Number.isSafeInteger(count) || count < 1) {

                    throw new Error("Invalid collection quantity.");

                }

                collectionIDs.add(item.cardId);

                collection.push({

                    cardId: item.cardId,

                    count,

                    firstAcquired: String(item.firstAcquired || now()),

                    lastAcquired: String(item.lastAcquired || now()),

                    firstProbability: clamp(

                        item.firstProbability, 0, 100, 0

                    ),

                    lastProbability: clamp(

                        item.lastProbability, 0, 100, 0

                    )

                });

            }

            const totalOwned = collection.reduce(

                (sum, item) => sum + item.count,

                0

            );

            if (!Number.isSafeInteger(totalOwned)) {

                throw new Error("Invalid total collection quantity.");

            }

            const importedRolls = Number(backup.stats?.totalRolls);

            const stats = {

                totalRolls: Math.max(

                    totalOwned,

                    Number.isSafeInteger(importedRolls)

                        ? importedRolls

                        : 0

                ),

                createdAt: String(backup.stats?.createdAt || now()),

                history: Array.isArray(backup.stats?.history)

                    ? backup.stats.history

                        .filter(item => item && cardIDs.has(item.cardId))

                        .slice(0, CONFIG.maxHistory)

                        .map(item => ({

                            id: uid(),

                            cardId: item.cardId,

                            name: String(item.name || "").slice(0, 80),

                            rarity: getRarity(item.rarity).id,

                            finish: getFinish(item.finish).id,

                            probability: clamp(item.probability, 0, 100, 0),

                            count: clamp(item.count, 1, Number.MAX_SAFE_INTEGER, 1),

                            isNew: Boolean(item.isNew),

                            timestamp: String(item.timestamp || now())

                        }))

                    : []

            };

            const confirmed = confirm(

                `Import ${cards.length} card blueprints?\n\n` +

                "This replaces your entire current archive. " +

                "Export a backup first if you want to preserve it."

            );

            if (!confirmed) return;

            await dbWrite(

                ["cards", "artwork", "collection", "meta"],

                transaction => {

                    for (const name of [

                        "cards", "artwork", "collection", "meta"

                    ]) {

                        transaction.objectStore(name).clear();

                    }

                    cards.forEach(item =>

                        transaction.objectStore("cards").put(item)

                    );

                    artwork.forEach(item =>

                        transaction.objectStore("artwork").put(item)

                    );

                    collection.forEach(item =>

                        transaction.objectStore("collection").put(item)

                    );

                    transaction.objectStore("meta").put({

                        key: "stats",

                        value: stats

                    });

                }

            );

            for (const url of state.artworkURLs.values()) {

                URL.revokeObjectURL(url);

            }

            state.artworkURLs.clear();

            state.settings = normalizeSettings(backup.settings);

            state.lastRoll = null;

            await loadDatabase();

            saveSettings();

            resetEditor();

            renderAll();

            toast("Archive imported successfully.");

        } catch (error) {

            console.error(error);

            toast(error.message || "Import failed.", "error");

        } finally {

            state.busy = false;

            $("importInput").value = "";

            renderRollPage();

        }

    }


    /* =====================================================
       RESET FUNCTIONS
    ===================================================== */

    async function resetProgress() {

        if (state.busy || state.rolling) return;

        if (!confirm(

            "Reset all collection progress and roll statistics?\n\n" +

            "Your card blueprints and artwork will be preserved."

        )) return;

        state.busy = true;

        try {

            const stats = {

                ...clone(DEFAULT_STATS),

                createdAt: now()

            };

            await dbWrite(

                ["collection", "meta"],

                transaction => {

                    transaction.objectStore("collection").clear();

                    transaction.objectStore("meta").put({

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

        } catch {

            toast("Reset failed.", "error");

        } finally {

            state.busy = false;

            renderRollPage();

        }

    }


    async function resetArchive() {

        if (state.busy || state.rolling) return;

        const confirmation = prompt(

            "This permanently deletes all cards, artwork and progress.\n\n" +

            "Type DELETE to confirm."

        );

        if (confirmation !== "DELETE") return;

        state.busy = true;

        try {

            await dbWrite(

                ["cards", "artwork", "collection", "meta"],

                transaction => {

                    for (const name of [

                        "cards", "artwork", "collection", "meta"

                    ]) {

                        transaction.objectStore(name).clear();

                    }

                }

            );

            state.cards = [];

            state.collection.clear();

            state.artwork.clear();

            state.stats = {

                ...clone(DEFAULT_STATS),

                createdAt: now()

            };

            state.lastRoll = null;

            refreshArtworkURLs();

            resetEditor();

            renderAll();

            toast("Archive erased.");

        } catch {

            toast("Archive could not be erased.", "error");

        } finally {

            state.busy = false;

            renderRollPage();

        }

    }


    /* =====================================================
       STORAGE AND REFERENCES
    ===================================================== */

    async function updateStorageInformation() {

        const bytes = [...state.artwork.values()].reduce(

            (sum, item) => sum + (item.blob?.size || 0),

            0

        );

        let information =

            `${number(state.artwork.size)} stored images · ` +

            `${(bytes / 1024 / 1024).toFixed(2)} MB artwork`;

        try {

            if (navigator.storage?.estimate) {

                const estimate = await navigator.storage.estimate();

                if (estimate.quota) {

                    information +=

                        ` · ${(estimate.usage / 1024 / 1024).toFixed(2)}` +

                        " MB origin storage used";

                }

            }

        } catch {

            // Storage estimates are optional.

        }

        $("storageInformation").textContent = information;

    }


    function renderProbabilityReferences() {

        const render = items => items.map(item => `

            <div class="reference-row">

                <span style="color:${item.color}">${item.name}</span>

                <strong>${percentage(item.chance)}</strong>

            </div>

        `).join("");

        $("rarityReference").innerHTML =

            `<h4>Rarity tiers</h4>` + render(RARITIES);

        $("finishReference").innerHTML =

            `<h4>Card finishes</h4>` + render(FINISHES);

    }


    /* =====================================================
       NAVIGATION AND NOTIFICATIONS
    ===================================================== */

    function navigate(page) {

        if (!$(`page-${page}`)) return;

        state.page = page;

        $$(".page").forEach(element => {

            element.classList.toggle(

                "active",

                element.id === `page-${page}`

            );

        });

        $$(".nav-button").forEach(button => {

            button.classList.toggle(

                "active",

                button.dataset.page === page

            );

        });

        const titles = {

            roll: "Roll",

            collection: "Collection",

            index: "Index",

            studio: "Card Studio",

            settings: "Settings"

        };

        $("pageTitle").textContent = titles[page];

        if (page === "collection") renderCollection();

        if (page === "index") renderIndex();

        if (page === "studio") renderBlueprints();

        if (page === "settings") updateStorageInformation();

    }


    function toast(message, type = "success") {

        const element = document.createElement("div");

        element.className = `toast toast-${type}`;

        element.textContent = message;

        $("toastContainer").appendChild(element);

        setTimeout(() => {

            element.classList.add("toast-out");

            setTimeout(() => element.remove(), 200);

        }, 3500);

    }


    /* =====================================================
       EVENT LISTENERS
    ===================================================== */

    function bindEvents() {

        $$(".nav-button").forEach(button => {

            button.addEventListener("click", () => {

                navigate(button.dataset.page);

            });

        });

        $("rollButton").addEventListener("click", rollCard);

        $("quickCreateButton").addEventListener("click", () => {

            if (state.busy || state.rolling) return;

            resetEditor();

            navigate("studio");

        });

        $("newCardButton").addEventListener("click", () => {

            if (!state.busy) resetEditor();

        });

        $("cardForm").addEventListener("submit", event => {

            event.preventDefault();

            saveCard(false);

        });

        $("cardForm").addEventListener("input", updatePreview);

        $("generateVariantsButton").addEventListener("click", () => {

            saveCard(true);

        });

        $("deleteCardButton").addEventListener("click", () => {

            if (state.editor.id) deleteCard(state.editor.id);

        });

        $("artworkInput").addEventListener("change", event => {

            handleArtwork(event.target.files[0]);

        });

        $("removeArtworkButton").addEventListener(

            "click",

            removeArtwork

        );

        $("resetPositionButton").addEventListener("click", () => {

            $("artworkZoom").value = 100;

            $("artworkX").value = 50;

            $("artworkY").value = 50;

            updatePreview();

        });

        const uploadZone = $("uploadZone");

        ["dragenter", "dragover"].forEach(name => {

            uploadZone.addEventListener(name, event => {

                event.preventDefault();

                uploadZone.classList.add("dragging");

            });

        });

        ["dragleave", "drop"].forEach(name => {

            uploadZone.addEventListener(name, event => {

                event.preventDefault();

                uploadZone.classList.remove("dragging");

            });

        });

        uploadZone.addEventListener("drop", event => {

            handleArtwork(event.dataTransfer.files[0]);

        });

        document.addEventListener("click", event => {

            const button = event.target.closest("[data-action]");

            if (!button || button.disabled) return;

            const { action, id } = button.dataset;

            if (action === "view") openCardDetails(id);

            if (action === "edit") editCard(id);

            if (action === "duplicate") editCard(id, true);

            if (action === "delete") deleteCard(id);

            if (action === "create") {

                if (state.busy || state.rolling) return;

                resetEditor();

                navigate("studio");

            }

        });

        $("closeCardModal").addEventListener("click", () => {

            $("cardModal").close();

        });

        $("cardModal").addEventListener("click", event => {

            if (event.target === $("cardModal")) {

                $("cardModal").close();

            }

        });

        document.addEventListener("keydown", event => {

            if (event.code !== "Space" || event.repeat) return;

            if (state.page !== "roll" || $("cardModal").open) return;

            if (event.target.closest(

                "input, textarea, select, button, [contenteditable]"

            )) return;

            event.preventDefault();

            rollCard();

        });

        $("settingAnimations").addEventListener("change", event => {

            state.settings.animations = event.target.checked;

            saveSettings();

        });

        $("settingReveal").addEventListener("change", event => {

            state.settings.revealAnimation = event.target.checked;

            saveSettings();

        });

        $("settingHideUndiscovered").addEventListener("change", event => {

            state.settings.hideUndiscovered = event.target.checked;

            saveSettings();

        });

        $("settingCardSize").addEventListener("change", event => {

            state.settings.cardSize = event.target.value;

            saveSettings();

        });

        $("exportButton").addEventListener("click", exportArchive);

        $("importButton").addEventListener("click", () => {

            if (!state.busy && !state.rolling) $("importInput").click();

        });

        $("importInput").addEventListener("change", event => {

            importArchive(event.target.files[0]);

        });

        $("resetProgressButton").addEventListener("click", resetProgress);

        $("resetArchiveButton").addEventListener("click", resetArchive);

    }


    /* =====================================================
       INITIALIZATION
    ===================================================== */

    async function initialize() {

        try {

            state.db = await openDatabase();

            await loadDatabase();

            loadSettings();

            populateEditorSelects();

            buildFilterBar("collection");

            buildFilterBar("index");

            buildFilterBar("studio");

            bindEvents();

            resetEditor();

            renderProbabilityReferences();

            renderAll();

            navigate("roll");

        } catch (error) {

            console.error(error);

            $("rollResult").innerHTML = `

                <h3>Archive could not be opened</h3>

                <p>

                    Local browser storage is unavailable.

                    Try opening the game through a local web server.

                </p>

            `;

            toast("Unable to initialize local storage.", "error");

        }

    }

    document.addEventListener("DOMContentLoaded", initialize);

})();
