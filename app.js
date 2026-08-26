console.log("APP.JS STARTED");


window.addEventListener("DOMContentLoaded", function () {

  alert("STEP 1: DOM LOADED");


  const cardStage =
    document.getElementById("cardStage");

  const databaseStatus =
    document.getElementById("databaseStatus");


  if (!cardStage) {

    alert("ERROR: cardStage not found");

    return;

  }


  alert("STEP 2: cardStage FOUND");


  if (!databaseStatus) {

    alert("ERROR: databaseStatus not found");

    return;

  }


  alert("STEP 3: databaseStatus FOUND");


  if (
    typeof rollDatabase === "undefined"
  ) {

    databaseStatus.textContent =
      "ERROR: rollDatabase is undefined";


    cardStage.innerHTML = `
      <div class="loading-card">
        ERROR: rollDatabase is undefined
      </div>
    `;


    alert("ERROR: rollDatabase is undefined");

    return;

  }


  alert("STEP 4: rollDatabase EXISTS");


  if (
    !Array.isArray(rollDatabase)
  ) {

    databaseStatus.textContent =
      "ERROR: rollDatabase exists but is not an array";


    alert(
      "ERROR: rollDatabase is not an array"
    );

    return;

  }


  alert(
    "STEP 5: rollDatabase has "
    +
    rollDatabase.length
    +
    " entries"
  );


  const characters =
    rollDatabase.filter(function (entry) {

      return (
        entry
        &&
        entry.type === "character"
      );

    });


  alert(
    "STEP 6: found "
    +
    characters.length
    +
    " characters"
  );


  databaseStatus.textContent =
    rollDatabase.length
    +
    " roll entries • "
    +
    characters.length
    +
    " characters";


  cardStage.innerHTML = `

    <div class="loading-card">

      <span>✓</span>

      DATABASE CONNECTION WORKS

      <br><br>

      ${rollDatabase.length} total entries

      <br>

      ${characters.length} characters

    </div>

  `;

});
