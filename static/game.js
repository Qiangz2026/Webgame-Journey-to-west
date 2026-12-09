// 1. Global State
//Store the player's personal information
const playerState = {
  name: "",
  age: 0
};

//Store the current game state
const gameState = {
  location: "", //current location
  mentees: [],//recruited mentees
  trustScores: {//individual trust scores
    wukong: 0,
    bajay: 0,
    sandy: 0
  },
  inventory: []//three possible items: Peach, steamed Bun, Skull Necklace
};

// 2. Game State Functions
// Save game state to sessionStorage
function saveGameState() {
  sessionStorage.setItem("journeyGameState", JSON.stringify(gameState));
}//sessionStorage can only store data in the form of strings. So need JSON.stringify(gameState), convert gameState into a JSON string.

// Reset game state for a new game(used for play again and start a new game)
//Call this function when the player clicks "Start Game" or "Play Again."
function resetGameState() {
  gameState.location = "";
  gameState.mentees = [];
  gameState.trustScores = {
    wukong: 0,
    bajay: 0,
    sandy: 0
  };
  gameState.inventory = [];
  saveGameState();
}

// Start a new game from Chapter 1
function startNewGame() {
    resetGameState();//Clear the previous game state before starting a new game.

    sessionStorage.removeItem("chapter1CurrentStep");//clear previous also chapterCurrentStep before a new game
    sessionStorage.removeItem("chapter2CurrentStep");
    sessionStorage.removeItem("chapter3CurrentStep");

    sessionStorage.setItem("currentChapterUrl", "/chapter-1");//record current game chapter

    window.location.href = "/chapter-1";//page goes to chapter-1
}

// Calculate the current total trust score for the status page
function getTotalTrust() {
    return gameState.trustScores.wukong +
           gameState.trustScores.bajay +
           gameState.trustScores.sandy;
}

// Load game state from sessionStorage
function loadGameState() {
  const savedState = sessionStorage.getItem("journeyGameState");

  if (savedState) {
    const savedData = JSON.parse(savedState);// Convert the JSON string back into a JavaScript object
    Object.assign(gameState, savedData);//Used to copy the properties of savedState into object gameState
  }
}

// 3. Game Initialization
// Restore game state from sessionStorage when the page loads.
loadGameState();
// Update location when entering Chapter 1-3
const currentPath = window.location.pathname;//The path within the current page URL.

if (currentPath === "/chapter-1") {
    gameState.location = "Hand Mountain";
} else if (currentPath === "/chapter-2") {
    gameState.location = "Gao Village";
} else if (currentPath === "/chapter-3") {
    gameState.location = "Flowingsand River";
}

if (currentPath === "/chapter-1" ||
    currentPath === "/chapter-2" ||
    currentPath === "/chapter-3") {

    sessionStorage.setItem("currentChapterUrl", currentPath);
    saveGameState();//Save the gameState (with the updated location) to sessionStorage.
}

// 4. Index Page
//index page:Determine whether the age meets the game's requirements
async function handleInfoSubmit() {
  const ageInput = document.querySelector("#player-age");//Get the element for the age input field
  const nameInput = document.querySelector("#player-name");
  const formError = document.querySelector("#form-error");//Retrieve the text element used for displaying error messages
  const ageValue = Number(ageInput.value);//Convert the age input value into a number
  const nameValue = nameInput.value;
  try{
    const response = await fetch("/api/age-check", {
    method: "POST",
    headers: {
      "Content-Type": "application/JSON"
    },
    body: JSON.stringify({
      name: nameValue,
      age: ageValue
    })
  })
  const data = await response.json();
// Handle the validation result
  if (!data.valid) {
    formError.textContent = data.message;
    formError.classList.remove("hidden");
    return;
  }
  formError.classList.add("hidden");
  playerState.age = ageValue;//Store the validated age in playerState.
  playerState.name = nameValue;//Store the validated name in playerState.
//Serialize player information into a JSON string and store it in sessionStorage to persist it across pages.
  sessionStorage.setItem("journeyPlayerState", JSON.stringify(playerState));
//Navigate to the home route /home
  window.location.href = "/home";
  }catch (error){
    alert("Failed to connect to the server.");
  }
}

// Bind the OK button to player information validation.
const submitInfoBtn = document.querySelector("#submit-info-btn");

if (submitInfoBtn) {
  submitInfoBtn.addEventListener("click", handleInfoSubmit);
}

// 5. Home Page
// Display the player's name on the home page.
const welcomeText = document.querySelector("#welcome-text");

if (welcomeText) {
    const savedData = sessionStorage.getItem("journeyPlayerState");
    const savedPlayer = JSON.parse(savedData);

    if (savedPlayer && savedPlayer.name) {
        welcomeText.textContent = "Welcome " + savedPlayer.name + " !";
    }
}

//Home page: When "START GAME" is clicked, clear the step count from previous chapters
const startGameBtn = document.querySelector("#start-game-btn");

if (startGameBtn) {
    startGameBtn.addEventListener("click", startNewGame);
}

// Resume game from saved data
const resumeGameBtn = document.querySelector("#resume-game-btn");

if (resumeGameBtn) {
  resumeGameBtn.addEventListener("click", async function () {
    try {
      const response = await fetch("/api/load", {
        method: "GET"
      });
      if (response.status === 404) {
        alert("No saved game found.");
        return;
      }
      if (!response.ok) {
        alert("Failed to load game data.");
        return;
      }
      const data = await response.json();
      Object.assign(gameState, data.gameState);//Copy the game state from the server to the current gameState.
      saveGameState();//Save the recovered data to the browser's sessionStorage.
      sessionStorage.setItem("currentChapterUrl", data.currentChapterUrl);//Resave the chapter paths from the server-side save data into the browser's sessionStorage.
      const stepKeys = [
        "chapter1CurrentStep",
        "chapter2CurrentStep",
        "chapter3CurrentStep"
      ];

      for (const key of stepKeys) {
        if (data[key] !== null) {//If the retrieved chapter step count is not null
          sessionStorage.setItem(key, data[key]);
        } else {
          sessionStorage.removeItem(key);// Remove old progress that does not belong to this saved game(but stored in the sessionStorage).
        }
      }
      window.location.href = data.currentChapterUrl;
    } catch (error) {
      alert("Unable to load game data.");
    }  
  });
}

// 6. Chapter Pages
// Manage story steps and player interactions for each chapter
function setupChapterSteps(containerId, storageKey) {
  const container = document.querySelector(containerId);// Find the current chapter container
  if (!container) {// Stop if the chapter container does not exist on this page
    return;
  }
// Display a story step and update the game state
  function showStep(stepNumber) {
    const targetStep = String(stepNumber);// Convert the step number to a string
    sessionStorage.setItem(storageKey, targetStep);// Save the current story step to sessionStorage

    const steps = container.querySelectorAll(".story-step");// Get all story steps in the current chapter

    for (const step of steps) {
      if (step.dataset.step === targetStep) {// Display the matching story step
        step.style.display = "block";

        const mentee = step.dataset.mentee;// Read the mentee name from HTML, only exist in 7a,7b,7c, if this data attribute exists, means he must be recruited.
        const trust = step.dataset.trust;//only exist in 7a,7b,7c,7d

        if (trust !== undefined) {// Update the trust score if the step has a data-trust attribute
          const score = Number(trust);

          if (currentPath === "/chapter-1") {
            gameState.trustScores.wukong = score;
          } else if (currentPath === "/chapter-2") {
            gameState.trustScores.bajay = score;
          } else if (currentPath === "/chapter-3") {
            gameState.trustScores.sandy = score;
          }
        }
// Recruit the mentee and prevent duplicate recruitment
        if (mentee && !gameState.mentees.includes(mentee)) {
          gameState.mentees.push(mentee);
        }
// Save the game state if the trust score or mentee data is present
        if (trust !== undefined || mentee) {
          saveGameState();
        }
      } else {
        step.style.display = "none";// Hide all other story steps
      }
    }
  }

  const savedStep = sessionStorage.getItem(storageKey) || "1";// Restore the saved step or start from Step 1
  showStep(savedStep);// Display the current story step

  container.addEventListener("click", function (event) {
    const btn = event.target.closest(".next-step-btn");// Find the clicked story navigation button
    if (!btn) {
      return;
    }
    // Read the item from the clicked button
    const item = btn.dataset.item;// if item exists, means you choose pick it. Because only this button have this attribute.
    if (item && !gameState.inventory.includes(item)) {//The item exists, but is not yet in the inventory; this prevents duplicate pickups.
      gameState.inventory.push(item);
      saveGameState();
    }
    // Remove the gifted item from inventory
    const gift = btn.dataset.give;
    if (gift) {
      if (!gameState.inventory.includes(gift)) {// Check whether the player has the required item
        alert("You don't have this item!");
        return;
      }
      gameState.inventory = gameState.inventory.filter(item => item !== gift);// Remove the gifted item from the inventory
      saveGameState();
    }

    const nextStep = btn.dataset.next;// Read the next story step from the button
    if (nextStep) {
      showStep(nextStep);// Display the next story step
    }
  });
}

//Initialize the step logic for Chapter1-3 separately (each using its own independent container and sessionStorage key).
setupChapterSteps("#chapter1-container", "chapter1CurrentStep");
setupChapterSteps("#chapter2-container", "chapter2CurrentStep");
setupChapterSteps("#chapter3-container", "chapter3CurrentStep");

// Chapter navigation
document.addEventListener("click", function (event) {

    if (event.target.closest(".chapter2-btn")) {
        sessionStorage.removeItem("chapter1CurrentStep");// Clear the story progress of the completed chapter
        sessionStorage.setItem("chapter2CurrentStep", "1");
        window.location.href = "/chapter-2";

    } else if (event.target.closest(".chapter3-btn")) {
        sessionStorage.removeItem("chapter1CurrentStep");
        sessionStorage.removeItem("chapter2CurrentStep");
        sessionStorage.setItem("chapter3CurrentStep", "1");
        window.location.href = "/chapter-3";

    } else if (event.target.closest(".game-result-btn")) {
        sessionStorage.removeItem("chapter1CurrentStep");
        sessionStorage.removeItem("chapter2CurrentStep");
        sessionStorage.removeItem("chapter3CurrentStep");
        window.location.href = "/game_result";
    }
});

// 7. Status Page
// Open the status page
document.addEventListener("click", function (event) {
    if (event.target.closest(".status-btn")) {
        sessionStorage.setItem("statusReturnUrl", window.location.pathname);
        window.location.href = "/status";
    }
});

// Display location on the status page
const statusLocation = document.querySelector("#status-location");
if (statusLocation) {
  statusLocation.textContent = gameState.location;
}

// Display mentees on the status page
const statusMentee = document.querySelector("#status-mentee");

if (statusMentee) {
  statusMentee.textContent = gameState.mentees.join(", ");//if there are over 1 mentee, show all with , each other
}

// Display total trust points on the status page
const statusTrustPoints = document.querySelector("#status-trust-points");
if (statusTrustPoints) {
  statusTrustPoints.textContent = getTotalTrust();//Directly call function to get the total trust scores.
}

// Display inventory on the status page
const statusInventory = document.querySelector("#status-inventory");

if (statusInventory) {
  statusInventory.textContent = gameState.inventory.join(", ");//Same as mentees
}

// Handle the three action buttons on the status page.
document.addEventListener("click", async function(event){
  const statusActionBtn = event.target.closest("#back-to-game-btn, #save-data-btn, #exit-to-home-btn");
  if (!statusActionBtn){
    return;
  }
  const id = statusActionBtn.id;
  if (id === "back-to-game-btn"){
    const returnUrl = sessionStorage.getItem("statusReturnUrl");
    window.location.href = returnUrl || "/chapter-1";//If no valid returnUrl is found, return to the first chapter.
  } else if (id === "save-data-btn"){//Save game data to the backend in JSON format.
    const saveData = {
      gameState: gameState,
      currentChapterUrl: sessionStorage.getItem("currentChapterUrl"),
      chapter1CurrentStep: sessionStorage.getItem("chapter1CurrentStep"),
      chapter2CurrentStep: sessionStorage.getItem("chapter2CurrentStep"),
      chapter3CurrentStep: sessionStorage.getItem("chapter3CurrentStep")
    };
    try {
      const response = await fetch("/api/save", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(saveData)//Convert a JavaScript object into a JSON string.
      });

      if (response.ok) {
        alert("Game data saved successfully!");
      } else {
        alert("Failed to save game data.");
      }
    } catch (error) {
      alert("Unable to connect to the server.");
    }
  }else if (id === "exit-to-home-btn"){
    if (confirm("Unsaved progress will be lost. Do you want to exit?")) {
      window.location.href = "/home";
    }
  }
})

// 8. Game Result Page
// Display recruited mentees on the result page
const menteeCards = document.querySelectorAll(".team-card[data-mentee]");//game_result html

for (const card of menteeCards) {
  const mentee = card.dataset.mentee;

  if (gameState.mentees.includes(mentee)) {
    card.style.display = "";// Keep the original CSS layout of the card.
    const score = gameState.trustScores[mentee.toLowerCase()];//transfer "Wukong" to "wukong"(form in gamestate)
    card.querySelector("span").textContent = score;
  } else {
    card.style.display = "none";
  }
}

// Display ending based on total trust points
const endingDescription = document.querySelector("#ending-description");
async function displayGameResult() {
  if (!endingDescription){
    return;
  }
  try{
    // Send trust scores to the backend
  const response = await fetch("/api/result", {
    method: "POST",
    headers: {
        "Content-Type": "application/json"
    },
    body: JSON.stringify(gameState.trustScores)
  });

  if (!response.ok) {
    alert("Failed to calculate the game result.");
    return;
  }
  const data = await response.json();
// Display the final game result
  document.querySelector("#total-trust-score").textContent = data.totalTrust;
  document.querySelector("#total-trust-percent").textContent = data.trustPercent;
  endingDescription.textContent = data.ending;
  }catch(error){
    alert("Failed to get the game result.");
  }
}
displayGameResult();

//Listen for events on the three buttons within `game_result` and implement page navigation.
document.addEventListener("click", function(event){
  const resultActionBtn = event.target.closest("#wiki-btn, #play-again-btn, #result-exit-btn");
  if (!resultActionBtn){
    return;
  }
  const id = resultActionBtn.id;
  if (id === "wiki-btn"){
    window.open("https://en.wikipedia.org/wiki/Journey_to_the_West", "_blank", "noopener,noreferrer");
  }else if(id === "play-again-btn"){
    startNewGame();
  }else if(id === "result-exit-btn"){
    window.location.href = "/home";
  }
})