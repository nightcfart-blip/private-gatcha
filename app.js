/*
========================================================
PRIVATE GACHA
SINGLE CARD PAGER VERSION
========================================================
*/


let player = null;

let activeSaveSlot = null;

let selectedSaveSlot = null;

let currentBatch = [];

let currentCardIndex = 0;


/*
Touch gesture.
*/

let touchStartX = 0;

let touchStartY = 0;



/*
========================================================
REACTIONS
========================================================
*/


const BASE_REACTION_CHANCE = 10;


const REACTION_TYPES = [

  {
    id: "purple",
    name: "Purple",
    weight: 4.4,
    min: 1000,
    max: 1000
  },

  {
    id: "blue",
    name: "Blue",
    weight: 30.1,
    min: 1001,
    max: 1500
  },

  {
    id: "teal",
    name: "Teal",
    weight: 10.1,
    min: 1701,
    max: 2200
  },

  {
    id: "green",
    name: "Green",
    weight: 10.1,
    min: 2501,
    max: 3000
  },

  {
    id: "yellow",
    name: "Yellow",
    weight: 30.1,
    min: 4001,
    max: 5000
  },

  {
    id: "orange",
    name: "Orange",
    weight: 10.1,
    min: 7001,
    max: 8000
  },

  {
    id: "red",
    name: "Red",
    weight: 0.26,
    min: 14001,
    max: 15000
  },

  {
    id: "rainbow",
    name: "Rainbow",
    weight: 0.044,
    min: 30001,
    max: 31000
  },

  {
    id: "white",
    name: "White",
    weight: 4.4,
    min: 0,
    max: 0
  },

  {
    id: "black",
    name: "Black",
    weight: 0.596,
    min: 0,
    max: 0
  }

];



/*
========================================================
BADGES
========================================================
*/


const BADGES = {


  bronze: {

    name: "Bronze",

    unlock: null,

    levels: [

      {
        cost: 1250,
        effects: [
          "+2 Wishlist Slots"
        ]
      },

      {
        cost: 2500,
        effects: [
          "+2 Wishlist Slots",
          "+25 ◈ when rolling a Wish"
        ]
      },

      {
        cost: 5000,
        effects: [
          "+3 Wishlist Slots",
          "Unlock Silver"
        ]
      },

      {
        cost: 12500,
        effects: [
          "Unlock Starwish Trading",
          "+1 Starwish Slot"
        ]
      },

      {
        cost: 25000,
        effects: [
          "+5 Wishlist Slots",
          "Claiming earns Character ◈ value"
        ]
      },

      {
        cost: 75000,
        effects: [
          "+10 Wishlist Slots"
        ]
      },

      {
        cost: 225000,
        effects: [
          "+15 Wishlist Slots"
        ]
      },

      {
        cost: 675000,
        effects: [
          "+20 Wishlist Slots"
        ]
      }

    ]

  },



  silver: {

    name: "Silver",

    unlock: {
      badge: "bronze",
      level: 3
    },

    levels: [

      {
        cost: 2500,
        effects: [
          "+25% Wish spawn chance"
        ]
      },

      {
        cost: 5000,
        effects: [
          "+40% Wish spawn chance"
        ]
      },

      {
        cost: 10000,
        effects: [
          "+55% Wish spawn chance",
          "Unlock Gold"
        ]
      },

      {
        cost: 25000,
        effects: [
          "+80% Wish chance",
          "+120% Starwish chance"
        ]
      },

      {
        cost: 50000,
        effects: [
          "+100% Wish chance",
          "+180% Starwish chance"
        ]
      },

      {
        cost: 150000,
        effects: [
          "+50% Wish chance",
          "+100% Starwish chance"
        ]
      },

      {
        cost: 450000,
        effects: [
          "+50% Wish chance",
          "+100% Starwish chance"
        ]
      },

      {
        cost: 1350000,
        effects: [
          "+50% Wish chance",
          "+100% Starwish chance"
        ]
      }

    ]

  },



  gold: {

    name: "Gold",

    unlock: {
      badge: "silver",
      level: 3
    },

    levels: [

      {
        cost: 5000,
        effects: [
          "-10% Reaction Cost"
        ]
      },

      {
        cost: 10000,
        effects: [
          "-10% Reaction Cost"
        ]
      },

      {
        cost: 20000,
        effects: [
          "-10% Reaction Cost",
          "+10% Power Cap",
          "Unlock Sapphire"
        ]
      },

      {
        cost: 50000,
        effects: [
          "-10% Reaction Cost",
          "+20% Power Cap"
        ]
      },

      {
        cost: 100000,
        effects: [
          "-20% Reaction Cost",
          "Upgrade lowest eligible Reaction"
        ]
      },

      {
        cost: 300000,
        effects: [
          "+10% Power Cap"
        ]
      },

      {
        cost: 900000,
        effects: [
          "+10% Power Cap"
        ]
      },

      {
        cost: 2700000,
        effects: [
          "+10% Power Cap"
        ]
      }

    ]

  },



  sapphire: {

    name: "Sapphire",

    unlock: {
      badge: "gold",
      level: 3
    },

    levels: [

      {
        cost: 10000,
        effects: [
          "+2 Rolls"
        ]
      },

      {
        cost: 20000,
        effects: [
          "+3 Rolls"
        ]
      },

      {
        cost: 40000,
        effects: [
          "+5 Rolls",
          "Unlock Ruby"
        ]
      },

      {
        cost: 100000,
        effects: [
          "+8 Rolls"
        ]
      },

      {
        cost: 200000,
        effects: [
          "+10 Rolls",
          "Roll Currency doubles"
        ]
      },

      {
        cost: 600000,
        effects: [
          "+10 Rolls"
        ]
      },

      {
        cost: 1800000,
        effects: [
          "+10 Rolls"
        ]
      },

      {
        cost: 5400000,
        effects: [
          "+10 Rolls"
        ]
      }

    ]

  },



  ruby: {

    name: "Ruby",

    unlock: {
      badge: "sapphire",
      level: 3
    },

    levels: [

      {
        cost: 20000,
        effects: [
          "Claim every 4 Rounds"
        ]
      },

      {
        cost: 40000,
        effects: [
          "+1 Stored Claim Cap"
        ]
      },

      {
        cost: 80000,
        effects: [
          "+1 Stored Claim Cap",
          "Unlock Emerald"
        ]
      },

      {
        cost: 200000,
        effects: [
          "Claim every 3 Rounds"
        ]
      },

      {
        cost: 400000,
        effects: [
          "+1 Stored Claim Cap"
        ]
      },

      {
        cost: 1200000,
        effects: [
          "+1 Stored Claim Cap"
        ]
      },

      {
        cost: 3600000,
        effects: [
          "+1 Stored Claim Cap"
        ]
      },

      {
        cost: 10800000,
        effects: [
          "+1 Stored Claim Cap"
        ]
      }

    ]

  },



  emerald: {

    name: "Emerald",

    unlock: {
      badge: "ruby",
      level: 3
    },

    levels: [

      {
        cost: 40000,
        effects: [
          "+2 Power Regeneration"
        ]
      },

      {
        cost: 80000,
        effects: [
          "+3 Power Regeneration"
        ]
      },

      {
        cost: 160000,
        effects: [
          "+3 Power Regeneration",
          "+10% Power Cap",
          "Unlock Diamond"
        ]
      },

      {
        cost: 400000,
        effects: [
          "+2 Power Regeneration",
          "+50 ◈ every 5 Rounds"
        ]
      },

      {
        cost: 800000,
        effects: [
          "+5 Power Regeneration"
        ]
      },

      {
        cost: 2400000,
        effects: [
          "+5 Power Regeneration"
        ]
      },

      {
        cost: 7200000,
        effects: [
          "+5 Power Regeneration"
        ]
      },

      {
        cost: 21600000,
        effects: [
          "+5 Power Regeneration"
        ]
      }

    ]

  },



  diamond: {

    name: "Diamond",

    unlock: {
      badge: "emerald",
      level: 3
    },

    levels: [

      {
        cost: 80000,
        effects: [
          "Unlock Spheres",
          "+2 Sphere draws on Claim"
        ]
      },

      {
        cost: 160000,
        effects: [
          "+3 Sphere draws on Claim"
        ]
      },

      {
        cost: 320000,
        effects: [
          "+5 Sphere draws on Claim",
          "Unlock Obsidian"
        ]
      },

      {
        cost: 800000,
        effects: [
          "+5 Sphere draws on Wished Claim",
          "Unlock Rainbow Spheres"
        ]
      },

      {
        cost: 1600000,
        effects: [
          "+10 Sphere draws on Claim"
        ]
      },

      {
        cost: 4800000,
        effects: [
          "Blue Spheres become rarer"
        ]
      },

      {
        cost: 14400000,
        effects: [
          "Blue Spheres become rarer"
        ]
      },

      {
        cost: 43200000,
        effects: [
          "Blue Spheres deactivated"
        ]
      }

    ]

  },



  obsidian: {

    name: "Obsidian",

    unlock: {
      badge: "diamond",
      level: 3
    },

    levels: [

      {
        cost: 160000,
        effects: [
          "-200 :( entries"
        ]
      },

      {
        cost: 320000,
        effects: [
          "-200 :( entries"
        ]
      },

      {
        cost: 640000,
        effects: [
          "-200 :( entries"
        ]
      },

      {
        cost: 1600000,
        effects: [
          "-200 :( entries"
        ]
      },

      {
        cost: 3200000,
        effects: [
          "-200 :( entries"
        ]
      },

      {
        cost: 9600000,
        effects: [
          "Remove +1–100 Currency"
        ]
      },

      {
        cost: 28800000,
        effects: [
          "Remove +101–200 Currency"
        ]
      },

      {
        cost: 86400000,
        effects: [
          "Remove +201–300 Currency"
        ]
      }

    ]

  }

};



/*
========================================================
NEW PLAYER
========================================================
*/


function createFreshPlayer() {

  return {


    currency: {

      kakera: 0,

      spheres: 0

    },


    rounds: {

      current: 1,

      rollsPerRound: 6,

      currentBatch: []

    },


    claims: {

      available: 1

    },


    storedClaims: {

      current: 0,

      maximum: 0

    },


    claimedCharacters: [],


    wishlist: [],


    starwishes: [],


    keys: {},


    badges: {

      bronze: 0,

      silver: 0,

      gold: 0,

      sapphire: 0,

      ruby: 0,

      emerald: 0,

      diamond: 0,

      obsidian: 0

    },


    reactionPower: {

      current: 100,

      maximum: 100

    },


    sphereInventory: {

      blue: 0,

      teal: 0,

      green: 0,

      yellow: 0,

      orange: 0,

      red: 0,

      rainbow: 0

    },


    starwishTrading: {

      trades: 0,

      wishlistSlotsSpent: 0

    },


    statistics: {

      totalRolls: 0,

      totalClaims: 0,

      totalCharactersSeen: 0,

      totalCurrencyEarned: 0,

      totalCurrencySpent: 0,

      totalReactions: 0,

      totalSphereDraws: 0

    },


    upgrades: {}

  };

}



/*
========================================================
SAVE NAME
========================================================
*/


function getSaveName(slot) {

  return "privateGachaSave_" + slot;

}



/*
========================================================
REPAIR OLD SAVE
========================================================
*/


function repairPlayer() {

  const fresh =
    createFreshPlayer();


  if (!player.currency) {

    player.currency =
      fresh.currency;

  }


  if (
    typeof player.currency.kakera
    !== "number"
  ) {

    player.currency.kakera = 0;

  }


  if (
    typeof player.currency.spheres
    !== "number"
  ) {

    player.currency.spheres = 0;

  }



  if (!player.rounds) {

    player.rounds =
      fresh.rounds;

  }


  if (
    typeof player.rounds.current
    !== "number"
  ) {

    player.rounds.current = 1;

  }


  if (
    !Array.isArray(
      player.rounds.currentBatch
    )
  ) {

    player.rounds.currentBatch = [];

  }



  if (!player.claims) {

    player.claims =
      fresh.claims;

  }


  if (
    typeof player.claims.available
    !== "number"
  ) {

    player.claims.available = 1;

  }


  if (
    player.rounds.current === 1
    &&
    player.claims.available === 0
    &&
    (
      player.statistics?.totalClaims
      ??
      0
    )
    === 0
  ) {

    player.claims.available = 1;

  }



  if (!player.storedClaims) {

    player.storedClaims =
      fresh.storedClaims;

  }


  if (
    typeof player.storedClaims.current
    !== "number"
  ) {

    player.storedClaims.current = 0;

  }


  if (
    typeof player.storedClaims.maximum
    !== "number"
  ) {

    player.storedClaims.maximum = 0;

  }



  if (
    !Array.isArray(
      player.claimedCharacters
    )
  ) {

    player.claimedCharacters = [];

  }


  if (
    !Array.isArray(
      player.wishlist
    )
  ) {

    player.wishlist = [];

  }


  if (
    !Array.isArray(
      player.starwishes
    )
  ) {

    player.starwishes = [];

  }



  if (!player.keys) {

    player.keys = {};

  }



  if (!player.badges) {

    player.badges =
      fresh.badges;

  }


  for (
    const badgeId
    of Object.keys(fresh.badges)
  ) {

    if (
      typeof player.badges[badgeId]
      !== "number"
    ) {

      player.badges[badgeId] = 0;

    }

  }



  if (!player.reactionPower) {

    player.reactionPower =
      fresh.reactionPower;

  }



  if (!player.sphereInventory) {

    player.sphereInventory =
      fresh.sphereInventory;

  }


  for (
    const color
    of Object.keys(
      fresh.sphereInventory
    )
  ) {

    if (
      typeof player.sphereInventory[color]
      !== "number"
    ) {

      player.sphereInventory[color] = 0;

    }

  }



  if (!player.starwishTrading) {

    player.starwishTrading =
      fresh.starwishTrading;

  }


  if (
    typeof player.starwishTrading.trades
    !== "number"
  ) {

    player.starwishTrading.trades = 0;

  }


  if (
    typeof player.starwishTrading
      .wishlistSlotsSpent
    !== "number"
  ) {

    player.starwishTrading
      .wishlistSlotsSpent = 0;

  }



  if (!player.statistics) {

    player.statistics =
      fresh.statistics;

  }


  for (
    const stat
    of Object.keys(
      fresh.statistics
    )
  ) {

    if (
      typeof player.statistics[stat]
      !== "number"
    ) {

      player.statistics[stat] = 0;

    }

  }



  if (!player.upgrades) {

    player.upgrades = {};

  }


  recalculateBonuses();

}



/*
========================================================
BONUSES
========================================================
*/


function recalculateBonuses() {

  const b =
    player.badges;


  let wishlistSlots = 10;

  let starwishSlots = 0;

  let wishCurrencyBonus = 0;

  let wishSpawnBonus = 0;

  let starwishSpawnBonus = 0;

  let reactionCost = 100;

  let reactionMax = 100;

  let reactionRegen = 1;

  let rolls = 6;

  let claimInterval = 5;

  let storedClaimCap = 0;

  let currencyMultiplier = 1;

  let claimValueReward = false;

  let goldReactionUpgrade = false;

  let spheresUnlocked = false;

  let sphereClaimDraws = 0;

  let wishedSphereBonus = 0;



  /*
  BRONZE
  */

  if (b.bronze >= 1) wishlistSlots += 2;


  if (b.bronze >= 2) {

    wishlistSlots += 2;

    wishCurrencyBonus += 25;

  }


  if (b.bronze >= 3) wishlistSlots += 3;


  if (b.bronze >= 4) starwishSlots += 1;


  if (b.bronze >= 5) {

    wishlistSlots += 5;

    claimValueReward = true;

  }


  if (b.bronze >= 6) wishlistSlots += 10;

  if (b.bronze >= 7) wishlistSlots += 15;

  if (b.bronze >= 8) wishlistSlots += 20;



  /*
  SILVER
  */

  if (b.silver >= 1) wishSpawnBonus += 25;

  if (b.silver >= 2) wishSpawnBonus += 40;

  if (b.silver >= 3) wishSpawnBonus += 55;


  if (b.silver >= 4) {

    wishSpawnBonus += 80;

    starwishSpawnBonus += 120;

  }


  if (b.silver >= 5) {

    wishSpawnBonus += 100;

    starwishSpawnBonus += 180;

  }


  if (b.silver >= 6) {

    wishSpawnBonus += 50;

    starwishSpawnBonus += 100;

  }


  if (b.silver >= 7) {

    wishSpawnBonus += 50;

    starwishSpawnBonus += 100;

  }


  if (b.silver >= 8) {

    wishSpawnBonus += 50;

    starwishSpawnBonus += 100;

  }



  /*
  GOLD
  */

  if (b.gold >= 1) reactionCost -= 10;

  if (b.gold >= 2) reactionCost -= 10;


  if (b.gold >= 3) {

    reactionCost -= 10;

    reactionMax += 10;

  }


  if (b.gold >= 4) {

    reactionCost -= 10;

    reactionMax += 20;

  }


  if (b.gold >= 5) {

    reactionCost -= 20;

    goldReactionUpgrade = true;

  }


  if (b.gold >= 6) reactionMax += 10;

  if (b.gold >= 7) reactionMax += 10;

  if (b.gold >= 8) reactionMax += 10;



  /*
  SAPPHIRE
  */

  if (b.sapphire >= 1) rolls += 2;

  if (b.sapphire >= 2) rolls += 3;

  if (b.sapphire >= 3) rolls += 5;

  if (b.sapphire >= 4) rolls += 8;


  if (b.sapphire >= 5) {

    rolls += 10;

    currencyMultiplier = 2;

  }


  if (b.sapphire >= 6) rolls += 10;

  if (b.sapphire >= 7) rolls += 10;

  if (b.sapphire >= 8) rolls += 10;



  /*
  RUBY
  */

  if (b.ruby >= 1) claimInterval = 4;

  if (b.ruby >= 2) storedClaimCap += 1;

  if (b.ruby >= 3) storedClaimCap += 1;

  if (b.ruby >= 4) claimInterval = 3;

  if (b.ruby >= 5) storedClaimCap += 1;

  if (b.ruby >= 6) storedClaimCap += 1;

  if (b.ruby >= 7) storedClaimCap += 1;

  if (b.ruby >= 8) storedClaimCap += 1;



  /*
  EMERALD
  */

  if (b.emerald >= 1) reactionRegen += 2;

  if (b.emerald >= 2) reactionRegen += 3;


  if (b.emerald >= 3) {

    reactionRegen += 3;

    reactionMax += 10;

  }


  if (b.emerald >= 4) reactionRegen += 2;

  if (b.emerald >= 5) reactionRegen += 5;

  if (b.emerald >= 6) reactionRegen += 5;

  if (b.emerald >= 7) reactionRegen += 5;

  if (b.emerald >= 8) reactionRegen += 5;



  /*
  DIAMOND
  */

  if (b.diamond >= 1) {

    spheresUnlocked = true;

    sphereClaimDraws += 2;

  }


  if (b.diamond >= 2) sphereClaimDraws += 3;

  if (b.diamond >= 3) sphereClaimDraws += 5;

  if (b.diamond >= 4) wishedSphereBonus += 5;

  if (b.diamond >= 5) sphereClaimDraws += 10;



  /*
  STARWISH TRADES
  */

  wishlistSlots -=
    player.starwishTrading
      .wishlistSlotsSpent;


  starwishSlots +=
    player.starwishTrading
      .trades;



  player.upgrades = {

    wishlistSlots:
      Math.max(
        0,
        wishlistSlots
      ),

    starwishSlots:
      Math.max(
        0,
        starwishSlots
      ),

    wishCurrencyBonus,

    wishSpawnBonus,

    starwishSpawnBonus,

    reactionCost:
      Math.max(
        1,
        reactionCost
      ),

    reactionRegen,

    claimInterval,

    currencyMultiplier,

    claimValueReward,

    goldReactionUpgrade,

    spheresUnlocked,

    sphereClaimDraws,

    wishedSphereBonus

  };


  player.rounds.rollsPerRound =
    rolls;


  player.storedClaims.maximum =
    storedClaimCap;


  player.reactionPower.maximum =
    reactionMax;


  player.reactionPower.current =
    Math.min(

      player.reactionPower.current,

      reactionMax

    );

}



/*
========================================================
DATABASE HELPERS
========================================================
*/


function getRollDatabase() {

  if (
    typeof rollDatabase !== "undefined"
    &&
    Array.isArray(rollDatabase)
  ) {

    return rollDatabase;

  }


  return [];

}



function getCharacterEntries() {

  const pool =
    getRollDatabase();


  const characters = [];


  for (
    const entry
    of pool
  ) {

    if (
      entry
      &&
      entry.type === "character"
    ) {

      characters.push(entry);

    }

  }


  return characters;

}



/*
========================================================
LOAD SAVE
========================================================
*/


function loadSave(slot) {

  const raw =
    localStorage.getItem(
      getSaveName(slot)
    );


  if (raw) {

    try {

      player =
        JSON.parse(raw);

    }

    catch {

      player =
        createFreshPlayer();

    }

  }

  else {

    player =
      createFreshPlayer();

  }


  activeSaveSlot =
    slot;


  repairPlayer();


  document
    .getElementById("saveScreen")
    .classList.add("hidden");


  document
    .getElementById("gameScreen")
    .classList.remove("hidden");


  showPage(

    "rolls",

    document.querySelector(
      '[data-page="rolls"]'
    )

  );


  if (
    player.rounds.currentBatch.length
    >
    0
  ) {

    currentBatch =
      player.rounds.currentBatch;

  }

  else {

    generateRound();

  }


  currentCardIndex = 0;


  renderCurrentCard();

  updateAllDisplays();

  saveGame();

}



/*
========================================================
SAVE
========================================================
*/


function saveGame(
  showMessage = false
) {

  if (
    !player
    ||
    activeSaveSlot === null
  ) {

    return;

  }


  player.rounds.currentBatch =
    currentBatch;


  localStorage.setItem(

    getSaveName(
      activeSaveSlot
    ),

    JSON.stringify(player)

  );


  updateSaveCards();


  if (showMessage) {

    setText(
      "saveStatus",
      "Saved."
    );

  }

}



/*
========================================================
SAVE CARDS
========================================================
*/


function updateSaveCards() {

  for (
    let slot = 1;
    slot <= 3;
    slot++
  ) {

    const raw =
      localStorage.getItem(
        getSaveName(slot)
      );


    const title =
      document.getElementById(
        "slot"
        +
        slot
        +
        "Title"
      );


    const info =
      document.getElementById(
        "slot"
        +
        slot
        +
        "Info"
      );


    if (!raw) {

      title.textContent =
        "New Collection";


      info.textContent =
        "Empty";


      continue;

    }


    try {

      const save =
        JSON.parse(raw);


      title.textContent =
        "Continue Collection";


      info.textContent =

        "Round "

        +

        (
          save.rounds?.current
          ??
          1
        )

        +

        " · "

        +

        (
          save.claimedCharacters?.length
          ??
          0
        )

        +

        " claimed · "

        +

        formatNumber(
          save.currency?.kakera
          ??
          0
        )

        +

        " ◈";

    }

    catch {

      title.textContent =
        "Damaged Save";


      info.textContent =
        "Tap to repair";

    }

  }

}



/*
========================================================
SAVE SELECT
========================================================
*/


function showSaveScreen() {

  saveGame();


  document
    .getElementById("gameScreen")
    .classList.add("hidden");


  document
    .getElementById("saveScreen")
    .classList.remove("hidden");


  updateSaveCards();

}



/*
========================================================
SAVE OPTIONS
========================================================
*/


function openSaveMenu(slot) {

  selectedSaveSlot =
    slot;


  setText(
    "saveModalTitle",
    "Save " + slot
  );


  document
    .getElementById("saveModal")
    .classList.remove("hidden");

}



function closeSaveMenu() {

  selectedSaveSlot = null;


  document
    .getElementById("saveModal")
    .classList.add("hidden");

}



function overwriteSelectedSave() {

  if (
    !player
    ||
    selectedSaveSlot === null
  ) {

    return;

  }


  if (
    !confirm(
      "Overwrite this save?"
    )
  ) {

    return;

  }


  localStorage.setItem(

    getSaveName(
      selectedSaveSlot
    ),

    JSON.stringify(player)

  );


  closeSaveMenu();

  updateSaveCards();

}



function resetSelectedSave() {

  if (
    selectedSaveSlot === null
  ) {

    return;

  }


  const slot =
    selectedSaveSlot;


  if (
    !confirm(
      "Permanently erase Save "
      +
      slot
      +
      "?"
    )
  ) {

    return;

  }


  localStorage.removeItem(
    getSaveName(slot)
  );


  closeSaveMenu();

  updateSaveCards();

}



/*
========================================================
PAGE NAVIGATION
========================================================
*/


function showPage(
  pageName,
  button
) {

  document
    .querySelectorAll(
      ".game-page"
    )
    .forEach(

      function (page) {

        page.classList.remove(
          "active-page"
        );

      }

    );


  const target =
    document.getElementById(
      "page-" + pageName
    );


  if (target) {

    target.classList.add(
      "active-page"
    );

  }


  document
    .querySelectorAll(
      ".nav-button"
    )
    .forEach(

      function (nav) {

        nav.classList.remove(
          "active"
        );

      }

    );


  if (button) {

    button.classList.add(
      "active"
    );

  }


  if (
    pageName === "wishlist"
  ) {

    renderWishlist();

    renderSearchResults("");

  }


  if (
    pageName === "collection"
  ) {

    renderCollection();

  }


  if (
    pageName === "badges"
  ) {

    renderBadges();

  }


  if (
    pageName === "spheres"
  ) {

    renderSpheres();

  }

}



/*
========================================================
EFFECTIVE ROLLPOOL
========================================================
*/


function getEffectiveRollPool() {

  const pool =
    getRollDatabase();


  const obsidian =
    player.badges.obsidian;


  const emptyRemoval =

    Math.min(
      obsidian,
      5
    )

    *

    200;


  let emptiesRemoved = 0;


  return pool.filter(

    function (entry) {


      if (
        entry.type === "empty"
        &&
        emptiesRemoved
        <
        emptyRemoval
      ) {

        emptiesRemoved += 1;

        return false;

      }


      if (
        entry.type === "currency"
      ) {


        if (
          obsidian >= 6
          &&
          entry.amount >= 1
          &&
          entry.amount <= 100
        ) {

          return false;

        }


        if (
          obsidian >= 7
          &&
          entry.amount >= 101
          &&
          entry.amount <= 200
        ) {

          return false;

        }


        if (
          obsidian >= 8
          &&
          entry.amount >= 201
          &&
          entry.amount <= 300
        ) {

          return false;

        }

      }


      return true;

    }

  );

}



/*
========================================================
ROLL CHOICE
========================================================
*/


function chooseRollResult() {

  const pool =
    getEffectiveRollPool();


  if (
    pool.length === 0
  ) {

    return null;

  }


  let totalWeight = 0;


  const weighted = [];


  for (
    const entry
    of pool
  ) {

    let weight = 1;


    if (
      entry.type === "character"
    ) {


      if (
        player.wishlist.includes(
          entry.id
        )
      ) {

        weight *=

          1

          +

          (
            player.upgrades
              .wishSpawnBonus
            /
            100
          );

      }


      if (
        player.starwishes.includes(
          entry.id
        )
      ) {

        weight *=

          1

          +

          (
            player.upgrades
              .starwishSpawnBonus
            /
            100
          );

      }

    }


    totalWeight +=
      weight;


    weighted.push({

      entry,

      weight

    });

  }


  let random =
    Math.random()
    *
    totalWeight;


  for (
    const item
    of weighted
  ) {

    random -=
      item.weight;


    if (
      random <= 0
    ) {

      return item.entry;

    }

  }


  return weighted[
    weighted.length - 1
  ].entry;

}



/*
========================================================
GENERATE ROUND
========================================================
*/


function generateRound() {

  recalculateBonuses();


  currentBatch = [];


  const count =
    player.rounds
      .rollsPerRound;


  for (
    let i = 0;
    i < count;
    i++
  ) {

    const original =
      chooseRollResult();


    if (!original) {
      continue;
    }


    const result =
      JSON.parse(
        JSON.stringify(original)
      );


    if (
      result.type === "character"
    ) {

      player.statistics
        .totalCharactersSeen += 1;


      if (
        player.wishlist.includes(
          result.id
        )
        &&
        player.upgrades
          .wishCurrencyBonus > 0
      ) {

        const bonus =
          player.upgrades
            .wishCurrencyBonus;


        player.currency.kakera +=
          bonus;


        player.statistics
          .totalCurrencyEarned +=
          bonus;

      }


      if (
        Math.random() * 100
        <
        BASE_REACTION_CHANCE
      ) {

        result.reaction =
          createReaction();

      }

    }


    if (
      result.type === "currency"
    ) {

      result.finalAmount =

        Number(
          result.amount
        )

        *

        player.upgrades
          .currencyMultiplier;


      player.currency.kakera +=
        result.finalAmount;


      player.statistics
        .totalCurrencyEarned +=
        result.finalAmount;

    }


    currentBatch.push(
      result
    );


    player.statistics
      .totalRolls += 1;

  }


  if (
    player.upgrades
      .goldReactionUpgrade
  ) {

    upgradeLowestReaction();

  }


  player.rounds.currentBatch =
    currentBatch;


  currentCardIndex = 0;

}



/*
========================================================
NEXT ROUND
========================================================
*/


function startNextRound() {

  player.rounds.current += 1;


  recalculateBonuses();


  const messages = [];


  if (

    player.rounds.current

    %

    player.upgrades
      .claimInterval

    ===

    0

  ) {

    regenerateClaim();


    messages.push(
      "+1 Claim"
    );

  }


  if (
    player.badges.emerald >= 4
    &&
    player.rounds.current % 5 === 0
  ) {

    player.currency.kakera +=
      50;


    messages.push(
      "+50 ◈"
    );

  }


  player.reactionPower.current =
    Math.min(

      player.reactionPower.maximum,

      player.reactionPower.current

      +

      player.upgrades
        .reactionRegen

    );


  generateRound();


  renderCurrentCard();

  updateAllDisplays();

  saveGame();


  showRoundNotice(
    messages.join(" · ")
  );

}



/*
========================================================
CLAIM REGENERATION
========================================================
*/


function regenerateClaim() {

  if (
    player.claims.available < 1
  ) {

    player.claims.available = 1;

    return;

  }


  if (

    player.storedClaims.current

    <

    player.storedClaims.maximum

  ) {

    player.storedClaims.current += 1;

  }

}



/*
========================================================
SINGLE CARD NAVIGATION
========================================================
*/


function previousCard() {

  if (
    currentBatch.length === 0
  ) {

    return;

  }


  currentCardIndex =
    Math.max(
      0,
      currentCardIndex - 1
    );


  renderCurrentCard();

}



function nextCard() {

  if (
    currentBatch.length === 0
  ) {

    return;

  }


  currentCardIndex =
    Math.min(

      currentBatch.length - 1,

      currentCardIndex + 1

    );


  renderCurrentCard();

}



/*
========================================================
RENDER EXACTLY ONE CARD
========================================================
*/


function renderCurrentCard() {

  const stage =
    document.getElementById(
      "cardStage"
    );


  if (!stage) {
    return;
  }


  stage.innerHTML = "";


  if (
    currentBatch.length === 0
  ) {

    stage.innerHTML = `

      <div class="loading-card">

        <span>◇</span>

        No roll results were generated.

      </div>

    `;


    setText(
      "cardPosition",
      "0 / 0"
    );


    return;

  }


  currentCardIndex =
    Math.max(

      0,

      Math.min(

        currentCardIndex,

        currentBatch.length - 1

      )

    );


  const result =
    currentBatch[
      currentCardIndex
    ];


  let card;


  if (
    result.type === "character"
  ) {

    card =
      buildCharacterCard(
        result,
        currentCardIndex
      );

  }

  else if (
    result.type === "currency"
  ) {

    card =
      buildCurrencyCard(
        result
      );

  }

  else {

    card =
      buildEmptyCard();

  }


  stage.appendChild(
    card
  );


  setText(

    "cardPosition",

    (currentCardIndex + 1)

    +

    " / "

    +

    currentBatch.length

  );


  /*
  Arrow state.
  */

  const previous =
    document.getElementById(
      "previousCardButton"
    );


  const next =
    document.getElementById(
      "nextCardButton"
    );


  previous.disabled =
    currentCardIndex <= 0;


  next.disabled =
    currentCardIndex
    >=
    currentBatch.length - 1;


  renderCardDots();

}



/*
========================================================
DOTS
========================================================
*/


function renderCardDots() {

  const dots =
    document.getElementById(
      "cardDots"
    );


  if (!dots) {
    return;
  }


  dots.innerHTML = "";


  for (
    let i = 0;
    i < currentBatch.length;
    i++
  ) {

    const dot =
      document.createElement(
        "span"
      );


    dot.className =
      "card-dot";


    if (
      i === currentCardIndex
    ) {

      dot.classList.add(
        "active"
      );

    }


    dots.appendChild(
      dot
    );

  }

}



/*
========================================================
TOUCH SWIPE
========================================================
*/


function setupCardSwipe() {

  const stage =
    document.getElementById(
      "cardStage"
    );


  if (!stage) {
    return;
  }


  stage.addEventListener(

    "touchstart",

    function (event) {

      if (
        event.touches.length !== 1
      ) {

        return;

      }


      touchStartX =
        event.touches[0]
          .clientX;


      touchStartY =
        event.touches[0]
          .clientY;

    },

    {
      passive: true
    }

  );


  stage.addEventListener(

    "touchend",

    function (event) {

      if (
        event.changedTouches.length
        !==
        1
      ) {

        return;

      }


      const endX =
        event.changedTouches[0]
          .clientX;


      const endY =
        event.changedTouches[0]
          .clientY;


      const differenceX =
        endX
        -
        touchStartX;


      const differenceY =
        endY
        -
        touchStartY;


      /*
      Only count it as a card swipe
      when horizontal movement is clearly
      larger than vertical movement.
      */

      if (
        Math.abs(differenceX) < 45
      ) {

        return;

      }


      if (
        Math.abs(differenceX)
        <=
        Math.abs(differenceY)
      ) {

        return;

      }


      if (
        differenceX < 0
      ) {

        nextCard();

      }

      else {

        previousCard();

      }

    },

    {
      passive: true
    }

  );

}



/*
========================================================
CHARACTER CARD
========================================================
*/


function buildCharacterCard(
  character,
  batchIndex
) {

  const card =
    document.createElement(
      "article"
    );


  card.className =
    "roll-card";


  const owned =
    player.claimedCharacters.includes(
      character.id
    );


  const wished =
    player.wishlist.includes(
      character.id
    );


  const starwished =
    player.starwishes.includes(
      character.id
    );


  if (wished) {

    card.classList.add(
      "wished"
    );

  }


  if (starwished) {

    card.classList.remove(
      "wished"
    );


    card.classList.add(
      "starwished"
    );

  }


  const keys =
    player.keys[
      character.id
    ]
    ??
    0;


  let reactionHTML = "";


  if (
    character.reaction
  ) {

    reactionHTML =
      buildReactionHTML(
        character.reaction,
        batchIndex
      );

  }


  card.innerHTML = `

    <div class="card-decoration">
      ✦ ── ◇ ── ✦
    </div>


    <div class="card-top">


      <div class="card-meta">


        <div class="rank-orb">
          #${formatNumber(character.rank)}
        </div>


        <div class="card-value">

          <i>◈</i>

          ${formatNumber(character.value)}

        </div>


      </div>


      <h2 class="card-name">
        ${escapeHTML(character.name)}
      </h2>


      <p class="card-series">
        ${escapeHTML(character.series)}
      </p>


    </div>



    <div class="card-art">

      ${
        character.image

        ?

        `
        <img
          src="${escapeAttribute(character.image)}"
          alt="${escapeAttribute(character.name)}"
          draggable="false"
          onerror="this.style.display='none'"
        >
        `

        :

        ""
      }

    </div>


    ${reactionHTML}


    <div class="card-footer">


      <div class="card-info">

        <span class="key-value">
          ◆ ${formatNumber(keys)} keys
        </span>

        <span>
          ${getCharacterChance(character)}%
        </span>

      </div>


      <div class="card-buttons">


        <button
          class="claim-button"
          type="button"
          data-claim-id="${escapeAttribute(character.id)}"
          ${owned ? "disabled" : ""}
        >

          ${
            owned

            ?

            "OWNED"

            :

            (
              player.claims.available > 0

              ?

              "CLAIM"

              :

              "NO CLAIM"
            )
          }

        </button>


        <button
          class="wish-button ${wished ? "active" : ""}"
          type="button"
          data-wish-id="${escapeAttribute(character.id)}"
        >

          ${
            wished
            ?
            "★ WISHED"
            :
            "☆ WISH"
          }

        </button>


      </div>


    </div>

  `;


  /*
  IMPORTANT:
  Attach actual listeners directly to
  the newly created card buttons.
  */

  const claimButton =
    card.querySelector(
      "[data-claim-id]"
    );


  if (claimButton) {

    claimButton.addEventListener(

      "click",

      function () {

        claimCharacter(
          character.id
        );

      }

    );

  }


  const wishButton =
    card.querySelector(
      "[data-wish-id]"
    );


  if (wishButton) {

    wishButton.addEventListener(

      "click",

      function () {

        toggleWishlist(
          character.id
        );

      }

    );

  }


  return card;

}



/*
========================================================
REACTION HTML
========================================================
*/


function buildReactionHTML(
  reaction,
  batchIndex
) {

  let value;


  if (
    reaction.type === "white"
  ) {

    value =
      "3–4 random";

  }

  else if (
    reaction.type === "black"
  ) {

    value =
      "Black";

  }

  else {

    value =
      formatNumber(
        reaction.value
      )

      +

      " ◈";

  }


  return `

    <div class="reaction-box">

      <div class="reaction-left">

        <i
          class="
            reaction-gem
            reaction-${reaction.type}
          "
        >
          ◈
        </i>

        <div>

          <span class="reaction-name">
            ${reaction.name}
          </span>

          <span class="reaction-value">
            ${value}
          </span>

        </div>

      </div>


      <button
        class="reaction-collect"
        type="button"
        onclick="collectReaction(${batchIndex})"
        ${
          reaction.collected
          ?
          "disabled"
          :
          ""
        }
      >

        ${
          reaction.collected
          ?
          "COLLECTED"
          :
          "COLLECT"
        }

      </button>

    </div>

  `;

}



/*
========================================================
SPECIAL CARDS
========================================================
*/


function buildCurrencyCard(
  result
) {

  const card =
    document.createElement(
      "article"
    );


  card.className =
    "roll-card currency-card";


  const amount =
    result.finalAmount
    ??
    result.amount;


  card.innerHTML = `

    <div class="card-decoration">
      ✦ ── ◇ ── ✦
    </div>


    <div class="currency-result-symbol">
      ◈
    </div>


    <h2 class="currency-result-amount">
      +${formatNumber(amount)}
    </h2>


    <p class="currency-result-label">
      CURRENCY
    </p>


    <div class="card-footer">

      <div class="card-info">

        <span>
          added automatically
        </span>

        <span>
          ${getCurrencyChance(result)}%
        </span>

      </div>

    </div>

  `;


  return card;

}



function buildEmptyCard() {

  const card =
    document.createElement(
      "article"
    );


  card.className =
    "roll-card empty-card";


  card.innerHTML = `

    <div class="card-decoration">
      ✦ ── ◇ ── ✦
    </div>


    <div class="empty-face">
      :(
    </div>


    <p class="empty-caption">
      nothing
    </p>


    <div class="card-footer">

      <div class="card-info">

        <span></span>

        <span>
          ${getEmptyChance()}%
        </span>

      </div>

    </div>

  `;


  return card;

}



/*
========================================================
CLAIM
========================================================
*/


function claimCharacter(
  characterId
) {

  const character =
    findCharacter(
      characterId
    );


  if (!character) {
    return;
  }


  if (
    player.claimedCharacters.includes(
      characterId
    )
  ) {

    return;

  }


  if (
    player.claims.available <= 0
  ) {

    alert(
      "No claim available."
    );

    return;

  }


  const wasWished =
    player.wishlist.includes(
      characterId
    );


  player.claimedCharacters.push(
    characterId
  );


  player.claims.available = 0;


  if (
    player.storedClaims.current > 0
  ) {

    player.storedClaims.current -= 1;

    player.claims.available = 1;

  }


  player.statistics
    .totalClaims += 1;


  if (
    player.upgrades
      .claimValueReward
  ) {

    player.currency.kakera +=
      Number(
        character.value
      );


    player.statistics
      .totalCurrencyEarned +=
      Number(
        character.value
      );

  }


  let sphereDraws =
    player.upgrades
      .sphereClaimDraws;


  if (wasWished) {

    sphereDraws +=
      player.upgrades
        .wishedSphereBonus;

  }


  if (
    sphereDraws > 0
  ) {

    awardSpheres(
      sphereDraws
    );

  }


  renderCurrentCard();

  updateAllDisplays();

  saveGame();

}



/*
========================================================
WISHLIST
========================================================
*/


function toggleWishlist(
  characterId
) {

  const index =
    player.wishlist.indexOf(
      characterId
    );


  if (
    index !== -1
  ) {

    player.wishlist.splice(
      index,
      1
    );


    const starIndex =
      player.starwishes.indexOf(
        characterId
      );


    if (
      starIndex !== -1
    ) {

      player.starwishes.splice(
        starIndex,
        1
      );

    }

  }

  else {

    if (

      player.wishlist.length

      >=

      player.upgrades
        .wishlistSlots

    ) {

      alert(
        "Wishlist is full."
      );

      return;

    }


    player.wishlist.push(
      characterId
    );

  }


  renderCurrentCard();

  renderWishlist();


  const search =
    document.getElementById(
      "wishlistSearch"
    );


  if (search) {

    renderSearchResults(
      search.value
    );

  }


  updateAllDisplays();

  saveGame();

}



/*
========================================================
STARWISH
========================================================
*/


function toggleStarwish(
  characterId
) {

  if (
    !player.wishlist.includes(
      characterId
    )
  ) {

    alert(
      "Wish this character first."
    );

    return;

  }


  const index =
    player.starwishes.indexOf(
      characterId
    );


  if (
    index !== -1
  ) {

    player.starwishes.splice(
      index,
      1
    );

  }

  else {

    if (

      player.starwishes.length

      >=

      player.upgrades
        .starwishSlots

    ) {

      alert(
        "No open Starwish slot."
      );

      return;

    }


    player.starwishes.push(
      characterId
    );

  }


  renderWishlist();

  saveGame();

}



/*
========================================================
WISHLIST PAGE
========================================================
*/


function renderWishlist() {

  recalculateBonuses();


  setText(
    "wishlistUsed",
    player.wishlist.length
  );


  setText(
    "wishlistMax",
    player.upgrades
      .wishlistSlots
  );


  setText(
    "starwishUsed",
    player.starwishes.length
  );


  setText(
    "starwishMax",
    player.upgrades
      .starwishSlots
  );


  const characters =
    getCharacterEntries();


  setText(

    "databaseStatus",

    formatNumber(
      characters.length
    )

    +

    " characters loaded"

  );


  const list =
    document.getElementById(
      "wishlistCurrent"
    );


  list.innerHTML = "";


  if (
    player.wishlist.length === 0
  ) {

    list.innerHTML = `

      <div class="empty-list">
        Your wishlist is empty.
      </div>

    `;

  }

  else {

    for (
      const id
      of player.wishlist
    ) {

      const character =
        findCharacter(id);


      if (character) {

        list.appendChild(

          buildCharacterRow(
            character
          )

        );

      }

    }

  }



  const tradePanel =
    document.getElementById(
      "starwishTradePanel"
    );


  if (
    player.badges.bronze >= 4
  ) {

    tradePanel.classList.remove(
      "hidden"
    );


    const cost =
      player.starwishTrading
        .trades
      +
      1;


    setText(

      "starwishTradeText",

      "Next trade: "

      +

      cost

      +

      " Wishlist slot"

      +

      (
        cost === 1
        ?
        ""
        :
        "s"
      )

      +

      " → +1 Starwish slot"

    );

  }

  else {

    tradePanel.classList.add(
      "hidden"
    );

  }

}



/*
========================================================
SEARCH
========================================================
*/


function runWishlistSearch() {

  const input =
    document.getElementById(
      "wishlistSearch"
    );


  if (!input) {
    return;
  }


  renderSearchResults(
    input.value
  );

}



/*
This shows characters even BEFORE searching.

So opening Wishlist should prove immediately
whether app.js can see your database.
*/

function renderSearchResults(
  rawQuery
) {

  const results =
    document.getElementById(
      "wishlistSearchResults"
    );


  const status =
    document.getElementById(
      "searchStatus"
    );


  if (
    !results
    ||
    !status
  ) {

    return;

  }


  const characters =
    getCharacterEntries();


  results.innerHTML = "";


  if (
    characters.length === 0
  ) {

    status.textContent =
      "0 characters found in rollDatabase.";


    results.innerHTML = `

      <div class="empty-list">
        The app cannot see character entries in data.js.
      </div>

    `;


    return;

  }


  const query =
    String(
      rawQuery
      ??
      ""
    )
    .trim()
    .toLowerCase();


  let matches;


  if (
    query.length === 0
  ) {

    matches =
      characters.slice(
        0,
        20
      );


    status.textContent =

      "Showing first 20 of "

      +

      formatNumber(
        characters.length
      )

      +

      " characters.";

  }

  else {

    matches =
      characters
        .filter(

          function (character) {

            const name =
              String(
                character.name
                ??
                ""
              )
              .toLowerCase();


            const series =
              String(
                character.series
                ??
                ""
              )
              .toLowerCase();


            return (

              name.includes(
                query
              )

              ||

              series.includes(
                query
              )

            );

          }

        )
        .slice(
          0,
          50
        );


    status.textContent =

      matches.length

      +

      (
        matches.length === 1
        ?
        " result"
        :
        " results"
      );

  }


  if (
    matches.length === 0
  ) {

    results.innerHTML = `

      <div class="empty-list">
        No matching character.
      </div>

    `;


    return;

  }


  for (
    const character
    of matches
  ) {

    results.appendChild(

      buildCharacterRow(
        character
      )

    );

  }

}



/*
========================================================
CHARACTER SEARCH ROW
========================================================
*/


function buildCharacterRow(
  character
) {

  const row =
    document.createElement(
      "article"
    );


  row.className =
    "character-list-item";


  const wished =
    player.wishlist.includes(
      character.id
    );


  const starwished =
    player.starwishes.includes(
      character.id
    );


  const owned =
    player.claimedCharacters.includes(
      character.id
    );


  row.innerHTML = `

    <div class="character-list-info">


      <h3>
        ${escapeHTML(character.name)}
      </h3>


      <p>
        ${escapeHTML(character.series)}
      </p>


      <small>

        #${formatNumber(character.rank)}

        ·

        ◈ ${formatNumber(character.value)}

        ${owned ? " · OWNED" : ""}

      </small>


    </div>


    <div class="character-list-buttons">


      <button
        class="list-wish-button ${wished ? "active" : ""}"
        type="button"
      >

        ${
          wished
          ?
          "★ WISHED"
          :
          "☆ WISH"
        }

      </button>


      <button
        class="list-star-button ${starwished ? "active" : ""}"
        type="button"
        ${
          player.upgrades
            .starwishSlots <= 0
          ?
          "disabled"
          :
          ""
        }
      >

        ${
          starwished
          ?
          "✦ STAR"
          :
          "◇ STAR"
        }

      </button>


    </div>

  `;


  const buttons =
    row.querySelectorAll(
      "button"
    );


  buttons[0]
    .addEventListener(

      "click",

      function () {

        toggleWishlist(
          character.id
        );

      }

    );


  buttons[1]
    .addEventListener(

      "click",

      function () {

        toggleStarwish(
          character.id
        );

      }

    );


  return row;

}



/*
========================================================
STARWISH TRADE
========================================================
*/


function tradeForStarwishSlot() {

  if (
    player.badges.bronze < 4
  ) {

    return;

  }


  const cost =
    player.starwishTrading
      .trades
    +
    1;


  const unused =
    player.upgrades
      .wishlistSlots

    -

    player.wishlist.length;


  if (
    unused < cost
  ) {

    alert(
      "Not enough unused Wishlist slots."
    );

    return;

  }


  player.starwishTrading
    .trades += 1;


  player.starwishTrading
    .wishlistSlotsSpent +=
    cost;


  recalculateBonuses();

  renderWishlist();

  updateAllDisplays();

  saveGame();

}



/*
========================================================
COLLECTION
========================================================
*/


function renderCollection() {

  const list =
    document.getElementById(
      "collectionList"
    );


  list.innerHTML = "";


  if (
    player.claimedCharacters.length
    === 0
  ) {

    list.innerHTML = `

      <div class="empty-list">
        No claimed characters yet.
      </div>

    `;


    return;

  }


  for (
    const id
    of player.claimedCharacters
  ) {

    const character =
      findCharacter(id);


    if (character) {

      list.appendChild(

        buildCharacterRow(
          character
        )

      );

    }

  }

}



/*
========================================================
REACTIONS
========================================================
*/


function createReaction() {

  const type =
    weightedChoice(
      REACTION_TYPES
    );


  let value = 0;


  if (
    type.id !== "white"
    &&
    type.id !== "black"
  ) {

    value =
      randomInteger(
        type.min,
        type.max
      );

  }


  return {

    type:
      type.id,

    name:
      type.name,

    value,

    collected:
      false

  };

}



/*
========================================================
GOLD REACTION UPGRADE
========================================================
*/


function upgradeLowestReaction() {

  const order = [

    "blue",

    "teal",

    "green",

    "yellow"

  ];


  const next = {

    blue:
      "teal",

    teal:
      "green",

    green:
      "yellow",

    yellow:
      "orange"

  };


  for (
    const color
    of order
  ) {

    const result =
      currentBatch.find(

        function (entry) {

          return (

            entry.reaction

            &&

            entry.reaction.type
            ===
            color

          );

        }

      );


    if (!result) {
      continue;
    }


    const newType =
      REACTION_TYPES.find(

        function (type) {

          return (
            type.id
            ===
            next[color]
          );

        }

      );


    result.reaction = {

      type:
        newType.id,

      name:
        newType.name,

      value:
        randomInteger(
          newType.min,
          newType.max
        ),

      collected:
        false

    };


    break;

  }

}



/*
========================================================
COLLECT REACTION
========================================================
*/


function collectReaction(
  batchIndex
) {

  const result =
    currentBatch[
      batchIndex
    ];


  if (
    !result
    ||
    !result.reaction
    ||
    result.reaction.collected
  ) {

    return;

  }


  const cost =
    player.upgrades
      .reactionCost;


  if (
    player.reactionPower.current
    <
    cost
  ) {

    alert(
      "Not enough Reaction Power."
    );

    return;

  }


  player.reactionPower.current -=
    cost;


  const reaction =
    result.reaction;


  let earned = 0;


  if (
    reaction.type === "white"
  ) {

    const amount =
      randomInteger(
        3,
        4
      );


    for (
      let i = 0;
      i < amount;
      i++
    ) {

      earned +=
        createNormalReactionValue();

    }

  }


  else if (
    reaction.type === "black"
  ) {

    earned = 0;

  }


  else {

    earned =
      reaction.value;

  }


  player.currency.kakera +=
    earned;


  player.statistics
    .totalCurrencyEarned +=
    earned;


  player.statistics
    .totalReactions += 1;


  reaction.collected =
    true;


  renderCurrentCard();

  updateAllDisplays();

  saveGame();

}



/*
========================================================
NORMAL REACTION VALUE
========================================================
*/


function createNormalReactionValue() {

  const options =
    REACTION_TYPES.filter(

      function (type) {

        return (

          type.id !== "white"

          &&

          type.id !== "black"

        );

      }

    );


  const type =
    weightedChoice(
      options
    );


  return randomInteger(
    type.min,
    type.max
  );

}



/*
========================================================
BADGES
========================================================
*/


function badgeUnlocked(
  badgeId
) {

  const badge =
    BADGES[
      badgeId
    ];


  if (!badge.unlock) {

    return true;

  }


  return (

    player.badges[
      badge.unlock.badge
    ]

    >=

    badge.unlock.level

  );

}



/*
========================================================
BUY BADGE
========================================================
*/


function buyBadge(
  badgeId
) {

  const badge =
    BADGES[
      badgeId
    ];


  if (
    !badge
    ||
    !badgeUnlocked(
      badgeId
    )
  ) {

    return;

  }


  const level =
    player.badges[
      badgeId
    ];


  if (
    level >= 8
  ) {

    return;

  }


  const next =
    badge.levels[
      level
    ];


  if (
    player.currency.kakera
    <
    next.cost
  ) {

    alert(
      "Not enough ◈."
    );

    return;

  }


  player.currency.kakera -=
    next.cost;


  player.statistics
    .totalCurrencySpent +=
    next.cost;


  player.badges[
    badgeId
  ] += 1;


  recalculateBonuses();

  renderBadges();

  updateAllDisplays();

  saveGame();

}



/*
========================================================
RENDER BADGES
========================================================
*/


function renderBadges() {

  setText(

    "badgeBalance",

    formatNumber(
      player.currency.kakera
    )

  );


  const list =
    document.getElementById(
      "badgeList"
    );


  list.innerHTML = "";


  for (
    const badgeId
    of Object.keys(BADGES)
  ) {

    const badge =
      BADGES[
        badgeId
      ];


    const current =
      player.badges[
        badgeId
      ];


    const unlocked =
      badgeUnlocked(
        badgeId
      );


    const card =
      document.createElement(
        "article"
      );


    card.className =
      "badge-card";


    if (!unlocked) {

      card.classList.add(
        "locked"
      );

    }


    let levelsHTML = "";


    badge.levels.forEach(

      function (
        info,
        index
      ) {

        const number =
          index + 1;


        const owned =
          current >= number;


        const next =
          current + 1
          ===
          number;


        levelsHTML += `

          <div
            class="
              badge-level-row
              ${owned ? "owned" : ""}
            "
          >

            <div class="badge-level-top">

              <span class="badge-level-name">
                ${roman(number)}
              </span>

              <span>
                ◈ ${formatNumber(info.cost)}
              </span>

            </div>


            <ul class="badge-effects">

              ${
                info.effects
                  .map(

                    function (effect) {

                      return (
                        "<li>"
                        +
                        effect
                        +
                        "</li>"
                      );

                    }

                  )
                  .join("")
              }

            </ul>


            ${
              next
              &&
              unlocked

              ?

              `
              <button
                class="badge-buy"
                type="button"
                data-badge="${badgeId}"
              >
                PURCHASE ${roman(number)}
              </button>
              `

              :

              ""
            }

          </div>

        `;

      }

    );


    card.innerHTML = `

      <div class="badge-card-header">

        <h2 class="badge-title">
          ${badge.name}
        </h2>

        <span class="badge-level">

          ${
            unlocked
            ?
            "LEVEL "
            +
            current
            +
            " / 8"
            :
            "LOCKED"
          }

        </span>

      </div>


      ${levelsHTML}

    `;


    const buyButton =
      card.querySelector(
        "[data-badge]"
      );


    if (buyButton) {

      buyButton.addEventListener(

        "click",

        function () {

          buyBadge(
            badgeId
          );

        }

      );

    }


    list.appendChild(
      card
    );

  }

}



/*
========================================================
SPHERES
========================================================
*/


function awardSpheres(
  amount
) {

  for (
    let i = 0;
    i < amount;
    i++
  ) {

    const sphere =
      rollSphere();


    player.sphereInventory[
      sphere.type
    ] += 1;


    player.currency.spheres +=
      sphere.value;


    player.statistics
      .totalSphereDraws += 1;

  }

}



/*
========================================================
SPHERE ROLL
========================================================
*/


function rollSphere() {

  const level =
    player.badges.diamond;


  const d100 =
    randomInteger(
      1,
      100
    );


  let table;


  if (
    level >= 8
  ) {

    table = [

      ["teal", 1, 33, 20],

      ["green", 34, 56, 35],

      ["yellow", 57, 71, 55],

      ["orange", 72, 84, 90],

      ["red", 85, 93, 150],

      ["rainbow", 94, 100, 500]

    ];

  }


  else if (
    level >= 7
  ) {

    table = [

      ["blue", 1, 16, 10],

      ["teal", 17, 41, 20],

      ["green", 42, 61, 35],

      ["yellow", 62, 76, 55],

      ["orange", 77, 87, 90],

      ["red", 88, 95, 150],

      ["rainbow", 96, 100, 500]

    ];

  }


  else if (
    level >= 6
  ) {

    table = [

      ["blue", 1, 25, 10],

      ["teal", 26, 47, 20],

      ["green", 48, 65, 35],

      ["yellow", 66, 79, 55],

      ["orange", 80, 89, 90],

      ["red", 90, 96, 150],

      ["rainbow", 97, 100, 500]

    ];

  }


  else if (
    level >= 5
  ) {

    table = [

      ["blue", 1, 32, 10],

      ["teal", 33, 54, 20],

      ["green", 55, 72, 35],

      ["yellow", 73, 85, 55],

      ["orange", 86, 91, 90],

      ["red", 92, 97, 150],

      ["rainbow", 98, 100, 500]

    ];

  }


  else if (
    level >= 4
  ) {

    table = [

      ["blue", 1, 50, 10],

      ["teal", 51, 69, 20],

      ["green", 70, 84, 35],

      ["yellow", 85, 94, 55],

      ["orange", 95, 97, 90],

      ["red", 98, 99, 150],

      ["rainbow", 100, 100, 500]

    ];

  }


  else {

    table = [

      ["blue", 1, 50, 10],

      ["teal", 51, 75, 20],

      ["green", 76, 90, 35],

      ["yellow", 91, 97, 55],

      ["orange", 98, 99, 90],

      ["red", 100, 100, 150]

    ];

  }


  const result =
    table.find(

      function (entry) {

        return (

          d100 >= entry[1]

          &&

          d100 <= entry[2]

        );

      }

    );


  return {

    type:
      result[0],

    value:
      result[3]

  };

}



/*
========================================================
SPHERE SCREEN
========================================================
*/


function renderSpheres() {

  setText(

    "sphereUnlocked",

    player.upgrades
      .spheresUnlocked

    ?

    "Yes"

    :

    "No"

  );


  setText(

    "sphereValue",

    formatNumber(
      player.currency.spheres
    )

  );


  setText(

    "sphereDraws",

    formatNumber(
      player.statistics
        .totalSphereDraws
    )

  );


  const inventory =
    document.getElementById(
      "sphereInventory"
    );


  inventory.innerHTML = "";


  for (
    const color
    of [
      "blue",
      "teal",
      "green",
      "yellow",
      "orange",
      "red",
      "rainbow"
    ]
  ) {

    const item =
      document.createElement(
        "div"
      );


    item.className =
      "sphere-item";


    item.innerHTML = `

      ${capitalize(color)}

      <strong>

        ${formatNumber(
          player.sphereInventory[
            color
          ]
        )}

      </strong>

    `;


    inventory.appendChild(
      item
    );

  }

}



/*
========================================================
PROBABILITIES
========================================================
*/


function getCharacterChance(
  character
) {

  const pool =
    getEffectiveRollPool();


  if (
    pool.length === 0
  ) {

    return "0";

  }


  let totalWeight = 0;

  let targetWeight = 1;


  for (
    const entry
    of pool
  ) {

    let weight = 1;


    if (
      entry.type === "character"
    ) {


      if (
        player.wishlist.includes(
          entry.id
        )
      ) {

        weight *=

          1

          +

          player.upgrades
            .wishSpawnBonus
          /
          100;

      }


      if (
        player.starwishes.includes(
          entry.id
        )
      ) {

        weight *=

          1

          +

          player.upgrades
            .starwishSpawnBonus
          /
          100;

      }

    }


    totalWeight +=
      weight;


    if (
      entry.id ===
      character.id
    ) {

      targetWeight =
        weight;

    }

  }


  return formatPercent(

    targetWeight
    /
    totalWeight

  );

}



function getCurrencyChance(
  result
) {

  const pool =
    getEffectiveRollPool();


  if (
    pool.length === 0
  ) {

    return "0";

  }


  const copies =
    pool.filter(

      function (entry) {

        return (

          entry.type === "currency"

          &&

          Number(entry.amount)
          ===
          Number(result.amount)

        );

      }

    ).length;


  return formatPercent(

    copies
    /
    pool.length

  );

}



function getEmptyChance() {

  const pool =
    getEffectiveRollPool();


  if (
    pool.length === 0
  ) {

    return "0";

  }


  const empties =
    pool.filter(

      function (entry) {

        return (
          entry.type === "empty"
        );

      }

    ).length;


  return formatPercent(

    empties
    /
    pool.length

  );

}



/*
========================================================
PROFILE
========================================================
*/


function updateAllDisplays() {

  if (!player) {
    return;
  }


  recalculateBonuses();


  setText(
    "currentSlot",
    activeSaveSlot
  );


  setText(
    "roundDisplay",
    player.rounds.current
  );


  setText(
    "rollsDisplay",
    player.rounds.rollsPerRound
  );


  setText(
    "claimsDisplay",
    player.claims.available
  );


  setText(

    "currencyDisplay",

    formatNumber(
      player.currency.kakera
    )

  );


  setText(
    "profileRound",
    player.rounds.current
  );


  setText(
    "profileRolls",
    player.rounds.rollsPerRound
  );


  setText(
    "profileClaims",
    player.claims.available
  );


  setText(

    "profileStoredClaims",

    player.storedClaims.current

    +

    " / "

    +

    player.storedClaims.maximum

  );


  setText(
    "profileWishlistSlots",
    player.upgrades
      .wishlistSlots
  );


  setText(
    "profileWishBonus",
    player.upgrades
      .wishCurrencyBonus
  );


  setText(
    "profileStarwishSlots",
    player.upgrades
      .starwishSlots
  );


  setText(

    "profileWishSpawn",

    player.upgrades
      .wishSpawnBonus

    +

    "%"

  );


  setText(

    "profileStarwishSpawn",

    player.upgrades
      .starwishSpawnBonus

    +

    "%"

  );


  setText(

    "profileRollpool",

    formatNumber(
      getEffectiveRollPool()
        .length
    )

  );


  setText(

    "profileCurrency",

    formatNumber(
      player.currency.kakera
    )

  );


  setText(

    "profileReactionPower",

    player.reactionPower.current

    +

    "% / "

    +

    player.reactionPower.maximum

    +

    "%"

  );


  setText(

    "profileReactionCost",

    player.upgrades
      .reactionCost

    +

    "%"

  );


  setText(

    "profileReactionRegen",

    player.upgrades
      .reactionRegen

    +

    "%"

  );


  setText(

    "profileKeys",

    formatNumber(
      getTotalKeys()
    )

  );


  setText(

    "profileSphereValue",

    formatNumber(
      player.currency.spheres
    )

  );


  updateNextClaim();

}



/*
========================================================
NEXT CLAIM
========================================================
*/


function updateNextClaim() {

  const interval =
    player.upgrades
      .claimInterval;


  let round =
    player.rounds.current
    +
    1;


  while (
    round % interval
    !==
    0
  ) {

    round += 1;

  }


  setText(

    "nextClaimNotice",

    "Next claim regeneration on Round "

    +

    round

  );

}



/*
========================================================
ROUND NOTICE
========================================================
*/


function showRoundNotice(
  text
) {

  const box =
    document.getElementById(
      "roundNotice"
    );


  if (!text) {

    box.classList.add(
      "hidden"
    );

    return;

  }


  box.textContent =
    text;


  box.classList.remove(
    "hidden"
  );

}



/*
========================================================
CHARACTER LOOKUP
========================================================
*/


function findCharacter(id) {

  return getCharacterEntries()
    .find(

      function (character) {

        return (
          character.id === id
        );

      }

    );

}



/*
========================================================
TOTAL KEYS
========================================================
*/


function getTotalKeys() {

  let total = 0;


  for (
    const value
    of Object.values(
      player.keys
    )
  ) {

    total +=
      Number(
        value
        ??
        0
      );

  }


  return total;

}



/*
========================================================
HELPERS
========================================================
*/


function weightedChoice(
  array
) {

  let total = 0;


  for (
    const item
    of array
  ) {

    total +=
      item.weight;

  }


  let random =
    Math.random()
    *
    total;


  for (
    const item
    of array
  ) {

    random -=
      item.weight;


    if (
      random <= 0
    ) {

      return item;

    }

  }


  return array[
    array.length - 1
  ];

}



function randomInteger(
  min,
  max
) {

  return Math.floor(

    Math.random()

    *

    (
      max
      -
      min
      +
      1
    )

  )
  +
  min;

}



function setText(
  id,
  value
) {

  const element =
    document.getElementById(id);


  if (element) {

    element.textContent =
      value;

  }

}



function formatNumber(
  value
) {

  return Number(
    value
    ??
    0
  ).toLocaleString();

}



function formatPercent(
  decimal
) {

  const value =
    decimal * 100;


  if (
    value >= 1
  ) {

    return value.toFixed(2);

  }


  if (
    value >= 0.1
  ) {

    return value.toFixed(3);

  }


  return value.toFixed(4);

}



function escapeHTML(
  value
) {

  return String(
    value
    ??
    ""
  )

    .replaceAll(
      "&",
      "&amp;"
    )

    .replaceAll(
      "<",
      "&lt;"
    )

    .replaceAll(
      ">",
      "&gt;"
    )

    .replaceAll(
      '"',
      "&quot;"
    )

    .replaceAll(
      "'",
      "&#039;"
    );

}



function escapeAttribute(
  value
) {

  return escapeHTML(value);

}



function capitalize(
  value
) {

  return (

    value.charAt(0)
      .toUpperCase()

    +

    value.slice(1)

  );

}



function roman(
  number
) {

  return [

    "",

    "I",

    "II",

    "III",

    "IV",

    "V",

    "VI",

    "VII",

    "VIII"

  ][number];

}



/*
========================================================
SET UP BUTTONS
========================================================
*/


function setupInterfaceButtons() {

  /*
  Card arrows.
  */

  const previous =
    document.getElementById(
      "previousCardButton"
    );


  const next =
    document.getElementById(
      "nextCardButton"
    );


  const nextRound =
    document.getElementById(
      "nextRoundButton"
    );


  const searchButton =
    document.getElementById(
      "wishlistSearchButton"
    );


  const searchInput =
    document.getElementById(
      "wishlistSearch"
    );


  const tradeButton =
    document.getElementById(
      "starwishTradeButton"
    );


  previous.addEventListener(

    "click",

    function () {

      previousCard();

    }

  );


  next.addEventListener(

    "click",

    function () {

      nextCard();

    }

  );


  nextRound.addEventListener(

    "click",

    function () {

      startNextRound();

    }

  );


  searchButton.addEventListener(

    "click",

    function () {

      runWishlistSearch();

    }

  );


  /*
  Live search as a bonus.

  The SEARCH button still works even
  if a particular keyboard event is weird.
  */

  searchInput.addEventListener(

    "input",

    function () {

      renderSearchResults(
        searchInput.value
      );

    }

  );


  searchInput.addEventListener(

    "keyup",

    function () {

      renderSearchResults(
        searchInput.value
      );

    }

  );


  tradeButton.addEventListener(

    "click",

    function () {

      tradeForStarwishSlot();

    }

  );


  setupCardSwipe();

}



/*
========================================================
AUTOSAVE
========================================================
*/


setInterval(

  function () {

    if (player) {

      saveGame();

    }

  },

  5000

);



window.addEventListener(

  "beforeunload",

  function () {

    saveGame();

  }

);



/*
========================================================
STARTUP
========================================================
*/


window.addEventListener(

  "DOMContentLoaded",

  function () {

    updateSaveCards();

    setupInterfaceButtons();

  }

);
