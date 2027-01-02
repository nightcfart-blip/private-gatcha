
window.ARCHIVE_DATA = (() => {

    "use strict";

    // =====================================================
    // APPLICATION CONFIGURATION
    // =====================================================

    const CONFIG = {

        APP_NAME: "Anime Archive",
        VERSION: "1.1.0",

        DB_NAME: "anime_archive_database",
        DB_VERSION: 1,

        SETTINGS_KEY: "anime_archive_settings_v1",

        BACKUP_FORMAT: "anime-archive-backup",
        BACKUP_VERSION: 1,

        MAX_IMAGE_SIZE: 25 * 1024 * 1024,

        ALLOWED_IMAGE_TYPES: [
            "image/png",
            "image/jpeg",
            "image/webp",
            "image/gif",
            "image/avif"
        ],

        HISTORY_LIMIT: 100,
        RECENT_LIMIT: 8,

        REVEAL_DURATION: 450

    };


    // =====================================================
    // RARITIES
    // =====================================================

    const RARITIES = [

        {
            id: "common",
            name: "Common",
            rank: 1,
            chance: 45,

            color: "#b6b8b4",
            dark: "#414641",
            light: "#e3e5df",
            glow: "rgba(182,184,180,0.25)",

            symbol: "◆",
            ornaments: 1,
            roman: "I"
        },

        {
            id: "uncommon",
            name: "Uncommon",
            rank: 2,
            chance: 28,

            color: "#83b68b",
            dark: "#274b36",
            light: "#c7e8ba",
            glow: "rgba(131,182,139,0.30)",

            symbol: "✦",
            ornaments: 2,
            roman: "II"
        },

        {
            id: "rare",
            name: "Rare",
            rank: 3,
            chance: 15,

            color: "#719ed9",
            dark: "#263b68",
            light: "#c1dcff",
            glow: "rgba(113,158,217,0.35)",

            symbol: "✧",
            ornaments: 3,
            roman: "III"
        },

        {
            id: "epic",
            name: "Epic",
            rank: 4,
            chance: 8,

            color: "#ad85d5",
            dark: "#482761",
            light: "#e6c8ff",
            glow: "rgba(173,133,213,0.40)",

            symbol: "❖",
            ornaments: 4,
            roman: "IV"
        },

        {
            id: "legendary",
            name: "Legendary",
            rank: 5,
            chance: 3,

            color: "#d7b36c",
            dark: "#705023",
            light: "#fff0bc",
            glow: "rgba(215,179,108,0.45)",

            symbol: "✷",
            ornaments: 5,
            roman: "V"
        },

        {
            id: "mythical",
            name: "Mythical",
            rank: 6,
            chance: 0.8,

            color: "#d56d80",
            dark: "#702c40",
            light: "#ffc6d1",
            glow: "rgba(213,109,128,0.45)",

            symbol: "✵",
            ornaments: 6,
            roman: "VI"
        },

        {
            id: "divine",
            name: "Divine",
            rank: 7,
            chance: 0.18,

            color: "#e9dfb6",
            dark: "#77683d",
            light: "#fffdf0",
            glow: "rgba(255,239,188,0.55)",

            symbol: "✺",
            ornaments: 7,
            roman: "VII"
        },

        {
            id: "secret",
            name: "Secret",
            rank: 8,
            chance: 0.02,

            color: "#d9b2ed",
            dark: "#30213f",
            light: "#fff0ff",
            glow: "rgba(217,178,237,0.60)",

            symbol: "✴",
            ornaments: 8,
            roman: "VIII"
        }

    ];


    // =====================================================
    // FINISHES
    // =====================================================

    const FINISHES = [

        {
            id: "normal",
            name: "Normal",
            rank: 1,
            chance: 80,

            color: "#c2c0b7",
            symbol: "◆",

            description:
                "A traditional ornamental collector's card."
        },

        {
            id: "foil",
            name: "Foil",
            rank: 2,
            chance: 14,

            color: "#d7dce2",
            symbol: "◈",

            description:
                "Brushed silver metal, engraved details and metallic reflections."
        },

        {
            id: "holographic",
            name: "Holographic",
            rank: 3,
            chance: 4.5,

            color: "#b8d8ec",
            symbol: "✧",

            description:
                "Translucent iridescence and holographic color reflections."
        },

        {
            id: "golden",
            name: "Golden",
            rank: 4,
            chance: 1.2,

            color: "#e5c16c",
            symbol: "✷",

            description:
                "Gold-plated ornamentation and polished gilded surfaces."
        },

        {
            id: "prismatic",
            name: "Prismatic",
            rank: 5,
            chance: 0.28,

            color: "#e1b9ff",
            symbol: "❖",

            description:
                "Multicolored crystalline refractions and jewel-like details."
        },

        {
            id: "animated",
            name: "Animated",
            rank: 6,
            chance: 0.02,

            color: "#c5b4ed",
            symbol: "✴",

            description:
                "An ornate special edition prepared for custom animation effects."
        }

    ];


    // =====================================================
    // ANIMATION EFFECTS
    // =====================================================
    //
    // The future effects.js module will supply the actual
    // effect catalogue and rendering implementations.
    //
    // Effect settings are stored independently per card.
    //
    // =====================================================

    const DEFAULT_EFFECT = {

        id: "none",

        settings: {

            intensity: 1,
            speed: 1,
            density: 1,
            scale: 1,

            primaryColor: null,
            secondaryColor: null,

            seed: null

        }

    };

    const EFFECTS = [

        {
            id: "none",
            name: "None",
            category: "General",
            description: "No animation effect.",
            controls: []
        }

    ];


    // =====================================================
    // DEFAULT SETTINGS
    // =====================================================

    const DEFAULT_SETTINGS = {

        animations: true,
        revealAnimation: true,
        hideUndiscovered: true,

        cardSize: "medium"

    };


    // =====================================================
    // DEFAULT STATISTICS
    // =====================================================

    const DEFAULT_STATS = {

        totalRolls: 0,
        history: [],
        createdAt: null

    };


    // =====================================================
    // DEFAULT CARD
    // =====================================================

    const DEFAULT_CARD = {

        id: null,
        familyId: null,

        name: "",
        title: "",
        series: "",
        form: "",
        description: "",

        rarity: "common",
        finish: "normal",

        artworkId: null,

        artworkPosition: {

            zoom: 100,
            x: 50,
            y: 50

        },

        effect: DEFAULT_EFFECT,

        enabled: true,

        createdAt: null,
        updatedAt: null

    };


    // =====================================================
    // SORTING
    // =====================================================

    const SORT_OPTIONS = [

        { id: "newest", name: "Newest" },
        { id: "oldest", name: "Oldest" },
        { id: "name", name: "Name A–Z" },
        { id: "rarity-desc", name: "Highest rarity" },
        { id: "rarity-asc", name: "Lowest rarity" },
        { id: "finish-desc", name: "Highest finish" },
        { id: "finish-asc", name: "Lowest finish" },
        { id: "quantity", name: "Most owned" },
        { id: "chance", name: "Lowest probability" }

    ];


    // =====================================================
    // INITIAL CARDS
    // =====================================================

    const INITIAL_CARDS = [];


    return {

        CONFIG,

        RARITIES,
        FINISHES,
        EFFECTS,

        DEFAULT_EFFECT,
        DEFAULT_SETTINGS,
        DEFAULT_STATS,
        DEFAULT_CARD,

        SORT_OPTIONS,
        INITIAL_CARDS

    };

})();
