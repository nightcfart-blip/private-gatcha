"use strict";

window.ARCHIVE_DATA = (() => {

    const RARITIES = [

        {
            id: "common",
            name: "Common",
            chance: 45,
            rank: 1,
            color: "#a4a9b4",
            glow: "rgba(164,169,180,0.35)"
        },

        {
            id: "uncommon",
            name: "Uncommon",
            chance: 28,
            rank: 2,
            color: "#52d68a",
            glow: "rgba(82,214,138,0.4)"
        },

        {
            id: "rare",
            name: "Rare",
            chance: 15,
            rank: 3,
            color: "#579aff",
            glow: "rgba(87,154,255,0.45)"
        },

        {
            id: "epic",
            name: "Epic",
            chance: 8,
            rank: 4,
            color: "#b27aff",
            glow: "rgba(178,122,255,0.5)"
        },

        {
            id: "legendary",
            name: "Legendary",
            chance: 3,
            rank: 5,
            color: "#ffc65c",
            glow: "rgba(255,198,92,0.55)"
        },

        {
            id: "mythical",
            name: "Mythical",
            chance: 0.8,
            rank: 6,
            color: "#ff657c",
            glow: "rgba(255,101,124,0.6)"
        },

        {
            id: "divine",
            name: "Divine",
            chance: 0.18,
            rank: 7,
            color: "#79f5ff",
            glow: "rgba(121,245,255,0.65)"
        },

        {
            id: "secret",
            name: "Secret",
            chance: 0.02,
            rank: 8,
            color: "#ff9ee8",
            glow: "rgba(255,158,232,0.75)"
        }

    ];


    const FINISHES = [

        {
            id: "normal",
            name: "Normal",
            chance: 80,
            rank: 1,
            color: "#a4a9b4",

            description:
                "Original artwork with a clean frame. " +
                "The standard version of a collectible card."
        },

        {
            id: "foil",
            name: "Foil",
            chance: 14,
            rank: 2,
            color: "#d8e5ef",

            description:
                "A metallic silver surface with moving " +
                "reflective highlights across the artwork."
        },

        {
            id: "holographic",
            name: "Holographic",
            chance: 4.5,
            rank: 3,
            color: "#b1a1ff",

            description:
                "Iridescent colors and shifting reflections " +
                "layered over the original artwork."
        },

        {
            id: "golden",
            name: "Golden",
            chance: 1.2,
            rank: 4,
            color: "#ffcf65",

            description:
                "A gold-plated frame, warm metallic reflections " +
                "and subtle golden particles."
        },

        {
            id: "prismatic",
            name: "Prismatic",
            chance: 0.28,
            rank: 5,
            color: "#f2a8ff",

            description:
                "A vivid spectrum of animated rainbow colors, " +
                "refractions and shimmering particles."
        },

        {
            id: "animated",
            name: "Animated",
            chance: 0.02,
            rank: 6,
            color: "#ce9aff",

            description:
                "Animated aura, floating particles, pulsing light " +
                "and moving artwork effects. Uploaded GIF or " +
                "animated WebP artwork retains its animation."
        }

    ];


    const DEFAULT_SETTINGS = {

        animations: true,

        revealAnimation: true,

        hideUndiscovered: true,

        cardSize: "medium"

    };


    const DEFAULT_STATS = {

        totalRolls: 0,

        history: [],

        createdAt: null

    };


    const DEFAULT_CARD = {

        id: null,

        familyId: null,

        name: "",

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

        enabled: true,

        createdAt: null,

        updatedAt: null

    };


    const CONFIG = {

        appName: "Anime Archive",

        version: "1.0.0",

        databaseName: "anime_archive_database",

        databaseVersion: 1,

        settingsKey: "anime_archive_settings_v1",

        backupFormat: "anime-archive-backup",

        backupVersion: 1,

        maxArtworkSize: 25 * 1024 * 1024,

        maxHistory: 100,

        recentRollLimit: 8,

        revealDuration: 450,

        supportedImageTypes: [

            "image/png",

            "image/jpeg",

            "image/webp",

            "image/gif",

            "image/avif"

        ]

    };


    const SORT_OPTIONS = [

        {
            id: "name-asc",
            name: "Name: A–Z"
        },

        {
            id: "name-desc",
            name: "Name: Z–A"
        },

        {
            id: "rarity-desc",
            name: "Highest rarity"
        },

        {
            id: "rarity-asc",
            name: "Lowest rarity"
        },

        {
            id: "finish-desc",
            name: "Rarest finish"
        },

        {
            id: "odds-desc",
            name: "Rarest probability"
        },

        {
            id: "owned-desc",
            name: "Most owned"
        },

        {
            id: "created-desc",
            name: "Recently created"
        },

        {
            id: "acquired-desc",
            name: "Recently acquired"
        }

    ];


    return {

        CONFIG,

        RARITIES,

        FINISHES,

        DEFAULT_SETTINGS,

        DEFAULT_STATS,

        DEFAULT_CARD,

        SORT_OPTIONS,

        INITIAL_CARDS: []

    };

})();
