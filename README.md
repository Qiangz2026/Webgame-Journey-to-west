# Journey to the West

## Project Overview

Journey to the West is an interactive, choice-based web game inspired by
the Chinese classic novel. Players take the role of Xuanzang, travel
through three chapters, and try to recruit Wukong, Pigsy, and Sandy.
Their choices affect trust points and the final ending.

## Game Features

-   Player name and age validation (ages 12 and above).
-   Interactive story choices, item collection, and gifting.
-   Character recruitment, trust scores, and three possible endings.
-   Status page for checking location, team, trust points, and
    inventory.
-   Manual save and resume functionality. Resume Game restores the last
    saved progress.

## Technologies

- HTML and CSS — page structure and styling.
- Vanilla JavaScript — game logic, game state management,
  user interaction, browser storage, and API communication.
- Python and Flask — page routing, player information
  validation, save/load functionality, and final game
  result calculations.
- JSON — frontend-backend data exchange and server-side
  game save data.

## API Endpoints

| Endpoint | Method | Description |
| --- | --- | --- |
| /api/age-check | POST | Validate player name and age |
| /api/save | POST | Save game progress |
| /api/load | GET | Retrieve saved game progress |
| /api/result | POST | Calculate final trust score, percentage, and ending |

## How to Run

1.  Make sure Python 3 is installed.

2.  Open a terminal in the project folder and install Flask:

    ``` bash
    pip install flask
    ```

3.  Start the server:

    ``` bash
    python app.py
    ```

4.  Open http://127.0.0.1:3000 in your browser.

## Save and Load

Game progress and player information are stored in
sessionStorage to preserve data across page navigation.

The Save Data button sends the current game progress
to the Flask backend, which stores it in save_data.json.

The Resume Game button retrieves the saved data from
the backend and restores the previous game progress.

The game uses a single manual save slot.
