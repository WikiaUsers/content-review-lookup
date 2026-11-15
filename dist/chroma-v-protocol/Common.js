/* ==========================================================
   CHROMA V-PROTOCOL WIKI - FEATURED PAGE ROTATOR (jQuery Edition)
   ========================================================== */
$(document).ready(function () {
    console.warn("[OVTD] jQuery script started!");

    var CATEGORY_NAME = "Featured Pages"; 
    var CYCLE_SECONDS = 15;

    var container = document.getElementById("ovtd-featured-content");
    var loading = document.getElementById("ovtd-featured-loading");
    
    if (!container || !loading) {
        console.warn("[OVTD] Could not find HTML elements on page.");
        return; 
    }

    var pages = [];
    var currentIndex = -1;
    var timeLeft = CYCLE_SECONDS;

    // 1. Fetch the list of pages using jQuery AJAX
    $.ajax({
        url: "/api.php",
        dataType: "json",
        data: {
            action: "query",
            list: "categorymembers",
            cmtitle: "Category:" + CATEGORY_NAME,
            cmlimit: 50,
            format: "json"
        },
        success: function (data) {
            console.warn("[OVTD] API responded:", data);

            if (data.query && data.query.categorymembers) {
                pages = data.query.categorymembers.map(function (p) { return p.title; });
            }
            
            if (pages.length === 0) {
                loading.textContent = "No pages found in Category:Featured Pages.";
                return;
            }

            console.warn("[OVTD] Found " + pages.length + " pages.");
            loading.style.display = "none";
            container.style.display = "block";
            showNextPage();
            setInterval(tick, 1000);
        },
        error: function (xhr, status, error) {
            loading.textContent = "API Error: Could not connect to Fandom.";
            console.error("[OVTD] AJAX Error:", status, error);
        }
    });

    // 2. Fetch data for a specific page
    function fetchPageData(title) {
        $.ajax({
            url: "/api.php",
            dataType: "json",
            data: {
                action: "query",
                titles: title,
                prop: "extracts|pageimages",
                exintro: 1,
                explaintext: 1,
                exchars: 250,
                pithumbsize: 250,
                format: "json"
            },
            success: function (data) {
                var pagesData = data.query.pages;
                var pageId = Object.keys(pagesData)[0];
                var page = pagesData[pageId];

                document.getElementById("ovtd-featured-title").textContent = page.title;
                var linkEl = document.getElementById("ovtd-featured-link");
                linkEl.href = "/wiki/" + encodeURIComponent(page.title.replace(/ /g, "_"));

                var imgEl = document.getElementById("ovtd-featured-img");
                if (page.thumbnail && page.thumbnail.source) {
                    imgEl.src = page.thumbnail.source;
                    imgEl.style.display = "block";
                } else {
                    imgEl.style.display = "none";
                }

                var textEl = document.getElementById("ovtd-featured-text");
                if (page.extract) {
                    textEl.textContent = page.extract + "...";
                } else {
                    textEl.textContent = "Click to read more about " + page.title + "!";
                }
                
                container.style.opacity = "0";
                setTimeout(function() {
                    container.style.transition = "opacity 0.5s ease";
                    container.style.opacity = "1";
                }, 50);
            }
        });
    }

    // 3. Rotation Logic
    function showNextPage() {
        var newIndex;
        do { newIndex = Math.floor(Math.random() * pages.length); } while (newIndex === currentIndex && pages.length > 1);
        currentIndex = newIndex;
        fetchPageData(pages[currentIndex]);
        timeLeft = CYCLE_SECONDS;
    }

    // 4. Timer
    function tick() {
        if (document.hidden) return; 
        timeLeft--;
        if (timeLeft <= 0) showNextPage();
    }
});