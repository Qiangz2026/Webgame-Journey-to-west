// 1. Global State
//Define an initial player state object to store the player's information
const playerState = {
  name: "",
  age: 0
};

//Game information
const gameState = {
  location: "",
  mentees: [],
  trustScores: {
    wukong: 0,
    bajay: 0,
    sandy: 0
  },
  inventory: []
};

// 2. Game State Functions
// Save game state to sessionStorage
function saveGameState() {
  sessionStorage.setItem("journeyGameState", JSON.stringify(gameState));
}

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

// Load game state from sessionStorage
function loadGameState() {
  const savedState = sessionStorage.getItem("journeyGameState");

  if (savedState) {
    const savedData = JSON.parse(savedState);
    Object.assign(gameState, savedData);//Used to copy the properties of savedState into object gameState
  }
}

// 3. Game Initialization
// Load saved game data when the page loads
loadGameState();

// Update location when entering Chapter 1-3
if (window.location.pathname === "/chapter-1") {
  gameState.location = "Hand Mountain";
  sessionStorage.setItem("currentChapterUrl", "/chapter-1");//Save the current chapter when entering Chapter 1
  saveGameState();
}else if (window.location.pathname === "/chapter-2") {
  gameState.location = "Gao Village";
  sessionStorage.setItem("currentChapterUrl", "/chapter-2");
  saveGameState();
} else if (window.location.pathname === "/chapter-3") {
  gameState.location = "Flowingsand River";
  sessionStorage.setItem("currentChapterUrl", "/chapter-3");
  saveGameState();
}

// 4. Index Page
//index page:Determine whether the age meets the game's requirements
function handleInfoSubmit() {
  const ageInput = document.querySelector("#player-age");//Get the element for the age input field
  const nameInput = document.querySelector("#player-name");//Get the element for the name input field
  const formError = document.querySelector("#form-error");//Retrieve the text element used for displaying error messages
  const ageValue = Number(ageInput.value);//Convert the age input value into a number
  const nameValue = nameInput.value.trim();//Remove any extra spaces from the beginning and end of the name input value.

//If the age is empty or less than or equal to 0, or if the name is empty, display an error message and stop the submission.
  if (!ageInput.value || ageValue <= 0 || nameValue === "") {
  formError.textContent = "Please enter a valid age or name.";
  formError.classList.remove("hidden");
  return;
  }

  formError.classList.add("hidden");//Hide the error message when the input is valid.

//Check whether the age is under 12; if it is, display a pop-up alert.
  if (ageValue < 12) {
    alert("Sorry, this game is not suitable for minors (under 12).");
    ageInput.value = "";//clear the age input field.
    nameInput.value = "";//clear the name input field.
    ageInput.focus();//focus on the age input box again.
    return;
  }
  playerState.age = ageValue;//Store the validated age in playerState.
  playerState.name = nameValue;//Store the validated name in playerState.
//Serialize player information into a JSON string and store it in `localStorage` to persist it across pages.
  localStorage.setItem("journeyPlayerState", JSON.stringify(playerState));

//Navigate to the home route /home
  window.location.href = "/home";
}

//function:Bind a click event to the "OK" button on the index page.
function jumpPage(){
  const submitInfoBtn = document.querySelector("#submit-info-btn");
  if (!submitInfoBtn){
    return;
  }else{
  submitInfoBtn.addEventListener("click", handleInfoSubmit);
  }
}
jumpPage();

// 5. Home Page
//Home page:Retrieve player information from local storage and display the name in the welcome message.
function showWelcomeName(){
    const welcomeText = document.querySelector("#welcome-text");//find the element of welcome player
    if (!welcomeText){
        return;
    }
    const savedData = localStorage.getItem("journeyPlayerState");
    const savedPlayer = JSON.parse(savedData);//Parse stored player information into JSON format
    if (savedPlayer && savedPlayer.name){
        welcomeText.textContent = "Welcome " + savedPlayer.name + " !";
    }
}
showWelcomeName();

//Home page: When "START GAME" is clicked, clear the step count from previous chapters
const startGameBtn = document.querySelector("#start-game-btn");
if (startGameBtn) {
  startGameBtn.addEventListener("click", function () {
    resetGameState();//before start game, clear before game data.
    sessionStorage.removeItem("chapter1CurrentStep");
    sessionStorage.removeItem("chapter2CurrentStep");
    sessionStorage.removeItem("chapter3CurrentStep");
    sessionStorage.setItem("currentChapterUrl", "/chapter-1");//record that the user is now entering Chapter 1.
  });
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
        if (data[key] !== null) {
          sessionStorage.setItem(key, data[key]);
        } else {
          sessionStorage.removeItem(key);
        }
      }
      window.location.href = data.currentChapterUrl;
    } catch (error) {
      alert("Unable to load game data.");
    }  
  });
}

// 6. Chapter Pages
function typewriterEffect(element) {
    const fullText = element.textContent.trim();
    element.textContent = "";
    let index = 0;

    const timer = setInterval(function () {
        element.textContent += fullText[index];
        index++;

        if (index >= fullText.length) {
            clearInterval(timer);
        }
    }, 70);
}

function setupChapterSteps(containerId, storageKey) {
  const container = document.querySelector(containerId);
  if (!container) {
    return;
  }

  function showStep(stepNumber) {
    const targetStep = String(stepNumber);
    sessionStorage.setItem(storageKey, targetStep);

    const steps = container.querySelectorAll(".story-step");
    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
      if (step.dataset.step === targetStep) {
        step.style.display = "block";
        const typewriterElements = step.querySelectorAll(".typewriter");
        for (const element of typewriterElements) {
          typewriterEffect(element);
        }

        const mentee = step.dataset.mentee;
        const trust = step.dataset.trust;
        if (trust !== undefined) {
          if (window.location.pathname === "/chapter-1") {
            gameState.trustScores.wukong = Number(trust);
          } else if (window.location.pathname === "/chapter-2") {
            gameState.trustScores.bajay = Number(trust);
          } else if (window.location.pathname === "/chapter-3") {
            gameState.trustScores.sandy = Number(trust);
          }
            saveGameState();
          }

        if (mentee && !gameState.mentees.includes(mentee)) {
          gameState.mentees.push(mentee);
          saveGameState();
        }
      } else {
        step.style.display = "none";
      }
    }
  }
  const savedStep = sessionStorage.getItem(storageKey) || "1";
  showStep(savedStep);

  container.addEventListener("click", function (event) {
    const btn = event.target.closest(".next-step-btn");
    if (!btn || !container.contains(btn)) {
      return;
    }
    // Read the item from the clicked button
    const item = btn.dataset.item;
    if (item && !gameState.inventory.includes(item)) {//The item exists, but is not yet in the inventory; this prevents duplicate pickups.
      gameState.inventory.push(item);
      saveGameState();
    }
    // Remove the gifted item from inventory
    const gift = btn.dataset.give;
    if (gift) {
      if (!gameState.inventory.includes(gift)) {
        alert("You don't have this item!");
        return;
      }
      gameState.inventory = gameState.inventory.filter(
        item => item !== gift
      );
      saveGameState();
    }

    const nextStep = btn.dataset.next;
    if (nextStep) {
      showStep(nextStep);
    }
  });
}

//Initialize the step logic for Chapter1-3 separately (each using its own independent container and `sessionStorage` key).
setupChapterSteps("#chapter1-container", "chapter1CurrentStep");
setupChapterSteps("#chapter2-container", "chapter2CurrentStep");
setupChapterSteps("#chapter3-container", "chapter3CurrentStep");

//Listen for the "Continue" buttons on the four finish pages of Chapter 1, and navigate to Chapter 2.
document.addEventListener("click", function(event){
  const btn = event.target.closest(".chapter2-btn");
  if (!btn) {
    return;
  }
  sessionStorage.removeItem("chapter1CurrentStep");
  sessionStorage.setItem("chapter2CurrentStep", "1");
  window.location.href = "/chapter-2";
});

//Listen for the "Continue" buttons on the four finish pages of Chapter 2, and navigate to Chapter 3.
document.addEventListener("click", function (event) {
  const chapter3Btn = event.target.closest(".chapter3-btn");
  if (!chapter3Btn) {
    return;
  }
  sessionStorage.removeItem("chapter1CurrentStep");
  sessionStorage.removeItem("chapter2CurrentStep");
  sessionStorage.setItem("chapter3CurrentStep", "1");
  window.location.href = "/chapter-3"; 
});

////Listen for the "game_result" buttons on the four finish pages of Chapter 3, and navigate to game_result page.
document.addEventListener("click", function (event) {
  const resultBtn = event.target.closest(".game-result-btn");
  if (!resultBtn) {
    return;
  }
  sessionStorage.removeItem("chapter1CurrentStep");
  sessionStorage.removeItem("chapter2CurrentStep");
  sessionStorage.removeItem("chapter3CurrentStep");

  window.location.href = "/game_result";
});

// 7. Status Page
//When a button "status" on any page is clicked, record the current page URL and navigate to the status page.
document.addEventListener("click", function (event) {
  const statusBtn = event.target.closest(".status-btn");//find status button
  if (!statusBtn) {
    return;
  }
  sessionStorage.setItem("statusReturnUrl", window.location.pathname);
  window.location.href = "/status";
  //sessionStorage.setItem("statusReturnUrl", window.location.href);//Store the current page URL: the URL of the webpage before navigate to the status page
  //window.location.href = "/static/html/status.html";
});

// Display location on the status page
const statusLocation = document.querySelector("#status-location");
if (statusLocation) {
  statusLocation.textContent = gameState.location;
}

// Display mentees on the status page
const statusMentee = document.querySelector("#status-mentee");

if (statusMentee) {
  statusMentee.textContent = gameState.mentees.join(", ");
}

// Display total trust points on the status page
const statusTrustPoints = document.querySelector("#status-trust-points");
if (statusTrustPoints) {
  statusTrustPoints.textContent =
    gameState.trustScores.wukong +
    gameState.trustScores.bajay +
    gameState.trustScores.sandy;
}

// Display inventory on the status page
const statusInventory = document.querySelector("#status-inventory");

if (statusInventory) {
  statusInventory.textContent = gameState.inventory.join(", ");
}

//Three buttons in status page linked to somewhere
document.addEventListener("click", async function(event){
  const statusActionBtn = event.target.closest("#back-to-game-btn, #save-data-btn, #exit-to-home-btn");
  if (!statusActionBtn){
    return;
  }
  const id = statusActionBtn.id;
  if (id === "back-to-game-btn"){
    const returnUrl = sessionStorage.getItem("statusReturnUrl");
    if (returnUrl){
      window.location.href = returnUrl;
    }else {
      window.location.href = "/chapter-1";//wait change to current chapter html
    }
  }else if (id === "save-data-btn"){//Save game data to the backend in JSON format.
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
        body: JSON.stringify(saveData)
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
const menteeCards = document.querySelectorAll(".team-card[data-mentee]");

for (const card of menteeCards) {
  const mentee = card.dataset.mentee;

  if (gameState.mentees.includes(mentee)) {
    card.style.display = "";
    const score = gameState.trustScores[mentee.toLowerCase()];
    card.querySelector("span").textContent = score;
  } else {
    card.style.display = "none";
  }
}

// Display ending based on total trust points
const endingDescription = document.querySelector("#ending-description");
if (endingDescription) {
  const totalTrust =
    gameState.trustScores.wukong +
    gameState.trustScores.bajay +
    gameState.trustScores.sandy;
// Display total trust score and percentage
    document.querySelector("#total-trust-score").textContent = totalTrust;
    const trustPercent = Math.round(totalTrust / 120 * 100);
    document.querySelector("#total-trust-percent").textContent = trustPercent;
  if (totalTrust >= 80) {
    endingDescription.textContent = "Best partnership. The team start their journey as trust and equal companions.";
  } else if (totalTrust >= 40) {
    endingDescription.textContent = "Good cooperation. The team functions like a professional group in the beginning.";
  } else {
    endingDescription.textContent = "Forced team. The team walk into the journey under tension and mistrust.";
  }
}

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
    resetGameState();//before play again, clear before game data.
    sessionStorage.removeItem("chapter1CurrentStep");
    sessionStorage.removeItem("chapter2CurrentStep");
    sessionStorage.removeItem("chapter3CurrentStep");
    window.location.href = "/chapter-1";
  }else if(id === "result-exit-btn"){
    window.location.href = "/home";
  }
})