alert("APP.JS IS RUNNING");

window.addEventListener("DOMContentLoaded", function () {

  const databaseStatus =
    document.getElementById("databaseStatus");

  const cardStage =
    document.getElementById("cardStage");


  let message = "";

  if (
    typeof rollDatabase === "undefined"
  ) {

    message =
      "rollDatabase is UNDEFINED";

  }

  else if (
    !Array.isArray(rollDatabase)
  ) {

    message =
      "rollDatabase exists, but is NOT an array";

  }

  else {

    const total =
      rollDatabase.length;


    const first =
      rollDatabase[0];


    const firstTenTypes =
      rollDatabase
        .slice(0, 10)
        .map(function (entry) {

          return entry?.type;

        });


    const characterCount =
      rollDatabase.filter(function (entry) {

        return entry?.type === "character";

      }).length;


    const currencyCount =
      rollDatabase.filter(function (entry) {

        return entry?.type === "currency";

      }).length;


    const emptyCount =
      rollDatabase.filter(function (entry) {

        return entry?.type === "empty";

      }).length;


    message =
      "TOTAL: "
      +
      total
      +
      "\n\nCHARACTERS: "
      +
      characterCount
      +
      "\nCURRENCY: "
      +
      currencyCount
      +
      "\nEMPTY: "
      +
      emptyCount
      +
      "\n\nFIRST ENTRY:\n"
      +
      JSON.stringify(first, null, 2)
      +
      "\n\nFIRST 10 TYPES:\n"
      +
      JSON.stringify(firstTenTypes);

  }


  alert(message);


  if (databaseStatus) {

    databaseStatus.textContent =
      message.replaceAll("\n", " • ");

  }


  if (cardStage) {

    cardStage.innerHTML = `

      <div class="loading-card">

        <span>✓</span>

        DATABASE TEST COMPLETE

        <br><br>

        Check the alert.

      </div>

    `;

  }

});
