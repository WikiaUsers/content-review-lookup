/* George Cooper home-page sound button */
document.addEventListener("click", function (event) {
    const button = event.target.closest(".george-sound-button");
    if (!button) return;

    event.preventDefault();

    if (!window.georgeCooperSound) {
        window.georgeCooperSound = new Audio(
            "https://static.wikia.nocookie.net/dont-let-sheldon-be-late/images/3/32/Hot-damn-young-sheldon.mp3/revision/latest?cb=20261208100322"
        );
    }

    window.georgeCooperSound.currentTime = 0;
    const playResult = window.georgeCooperSound.play();

    if (playResult && typeof playResult.catch === "function") {
        playResult.catch(function (error) {
            console.warn("The George Cooper sound could not be played.", error);
        });
    }
});