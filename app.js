console.log("APP.JS HAS LOADED");

alert("APP.JS IS RUNNING");

window.addEventListener("DOMContentLoaded", function () {

  const databaseStatus =
    document.getElementById("databaseStatus");

  const cardStage =
    document.getElementById("cardStage");


  let rollCount = 0;

  let characterCount = 0;


  if (
    typeof rollDatabase !== "undefined"
    &&
    Array.isArray(rollDatabase)
  ) {

    rollCount =
      rollDatabase.length;


    characterCount =
      rollDatabase.filter(function (entry) {

        return (
          entry
          &&
          entry.type === "character"
        );

      }).length;

  }


  if (databaseStatus) {

    databaseStatus.textContent =
      "JS ONLINE • "
      +
      rollCount
      +
      " roll entries • "
      +
      characterCount
      +
      " characters";

  }


  if (cardStage) {

    cardStage.innerHTML = `

      <div class="loading-card">

        <span>✓</span>

        APP.JS IS WORKING

        <br><br>

        ${rollCount} roll entries

        <br>

        ${characterCount} characters

      </div>

    `;

  }

});
