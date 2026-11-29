
(function () {
    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, function (char) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            }[char];
        });
    }

    function startWelcome() {
        if (sessionStorage.getItem("hauntedWelcomeSeen")) return;

        sessionStorage.setItem("hauntedWelcomeSeen", "true");

        const username = mw.config.get("wgUserName") || "Visitor";

        const overlay = document.createElement("div");
        overlay.id = "haunted-welcome";

        overlay.innerHTML = `
            <div class="haunted-content">
                <div class="haunted-title">ARCHIVE ACCESS</div>
                <div id="haunted-message">Welcome, ${escapeHTML(username)}.</div>
                <div class="haunted-subtitle">You are finally here.</div>
                <button id="haunted-enter">ENTER WIKI</button>
            </div>
        `;

        document.body.appendChild(overlay);

        const message = overlay.querySelector("#haunted-message");
        const subtitle = overlay.querySelector(".haunted-subtitle");
        const enter = overlay.querySelector("#haunted-enter");

        function normalGreeting() {
            overlay.classList.remove("glitch");
            message.textContent = "Welcome, " + username + ".";
            subtitle.textContent = "You are finally here.";
        }

        function glitchGreeting(text) {
            overlay.classList.add("glitch");
            message.textContent = text;
            subtitle.textContent = "";
        }

        setTimeout(() => {
            glitchGreeting("I never left.");

            setTimeout(() => {
                normalGreeting();

                setTimeout(() => {
                    glitchGreeting(
                        "Nobody will remember you, " + username + "."
                    );

                    setTimeout(() => {
                        normalGreeting();
                    }, 1000);

                }, 5000);

            }, 1000);

        }, 7000);

        enter.addEventListener("click", () => {
            overlay.classList.add("welcome-exit");

            setTimeout(() => {
                overlay.remove();
            }, 800);
        });
    }

    mw.hook("wikipage.content").add(function () {
        if (mw.config.get("wgAction") !== "view") return;

        if (!document.getElementById("haunted-welcome")) {
            startWelcome();
        }
    });
})();