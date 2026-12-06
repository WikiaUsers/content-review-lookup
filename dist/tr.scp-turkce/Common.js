(function () {
    'use strict';

    var pageName = mw.config.get('wgPageName');
    var pageTitle = mw.config.get('wgTitle');
        
    var excludedPages = [
        'Anasayfa', 'Ana_Sayfa', 'Main_Page', 'Kurallar', 
        'Seri_I', 'Seri_II', 'Seri_III', 'Seri_IV', 'Seri_V', 'Seri_VI', 
        'Seri_TR', 'Seri_TR_2', 'Hikayeler', 'Çıkar_Grupları', 'Kanonlar', 'Nasıl_SCP_Yazılır', 'SCP_Nesne_Sınıfları'
    ];
        
    if (excludedPages.indexOf(pageName) === -1 && mw.config.get('wgNamespaceNumber') === 0) {
        var isTR = /-TR/i.test(pageTitle);
        var match = pageTitle.match(/SCP-(\d+)/i);
        var prevNum = 0;
        var nextNum = 1;
        var currentNum = 0;
        
        if (match && match[1]) {
            currentNum = parseInt(match[1], 10);
            prevNum = Math.max(0, currentNum - 1);
            nextNum = currentNum + 1;
        }
        
        var suffix = isTR ? "-TR" : "";
        var prevLinkText = "SCP-" + String(prevNum).padStart(3, '0') + suffix;
        var nextLinkText = "SCP-" + String(nextNum).padStart(3, '0') + suffix;
        
        var wikiwalkHTML = '<div class="footer-wikiwalk-wrapper">' +
                           '<div class="footer-wikiwalk-nav"><center>';
                           
        if (currentNum > 0) {
            wikiwalkHTML += '&lt;&lt;&nbsp;&nbsp;<a class="wikiwalk-link" id="wikiwalk-prev" href="/tr/wiki/' + prevLinkText + '">' + prevLinkText + '</a>&nbsp;&nbsp;| ';
        } else {
            wikiwalkHTML += '&lt;&lt;&nbsp;&nbsp;<span class="wikiwalk-disabled">' + prevLinkText + '</span>&nbsp;&nbsp;| ';
        }
        
        wikiwalkHTML += pageTitle + ' |&nbsp;&nbsp;<a class="wikiwalk-link" id="wikiwalk-next" href="/tr/wiki/' + nextLinkText + '">' + nextLinkText + '</a>&nbsp;&nbsp;&gt;&gt;' +
                           '</center></div></div>';
                               
        if ($('.page-content').length) {
            $('.page-content').append(wikiwalkHTML);
        } else {
            $('#content').append(wikiwalkHTML);
        }

        var titlesToCheck = prevLinkText + '|' + nextLinkText;
        $.getJSON(mw.util.wikiScript('api') + '?action=query&titles=' + encodeURIComponent(titlesToCheck) + '&format=json', function(data) {
            if (data && data.query && data.query.pages) {
                var pages = data.query.pages;
                for (var pageId in pages) {
                    if (pages.hasOwnProperty(pageId)) {
                        var pTitle = pages[pageId].title;
                        var isMissing = (pageId < 0 || pages[pageId].missing !== undefined);
                        
                        if (isMissing) {
                            if (pTitle === prevLinkText) {
                                $('#wikiwalk-prev').addClass('new');
                            }
                            if (pTitle === nextLinkText) {
                                $('#wikiwalk-next').addClass('new');
                            }
                        }
                    }
                }
            }
        });
    }

    var MAIN_PAGE_NAMES = ['Ana_Sayfa', 'Ana_sayfa', 'Main_Page', 'SCP_Türkçe_Wikisi', 'SCP_Turkce_Wikisi'];

    mw.hook('wikipage.content').add(function () {
        var currentPage = mw.config.get('wgPageName');
        var isMainPage = MAIN_PAGE_NAMES.indexOf(currentPage) !== -1;
        var overlay = document.getElementById('scp-terminal-overlay');

        if (!isMainPage || !overlay) {
            return;
        }

        var text1 = 'BAĞLANTI KURULUYOR... [████████] 100%';
        var text2 = 'SCP TÜRKİYE VERİTABANI\'na hoşgeldiniz, Personel.';

        var isMobile = window.innerWidth < 768;
        var speed = isMobile ? 0 : 50;

        function typeWriter(elementId, text, spd, callback) {
            var elem = document.getElementById(elementId);
            if (!elem) {
                if (callback) callback();
                return;
            }
            
            if (spd === 0) {
                elem.textContent = text;
                if (callback) callback();
                return;
            }
            
            var index = 0;
            var lastTime = 0;

            function step(timestamp) {
                if (!lastTime) lastTime = timestamp;
                if (timestamp - lastTime >= spd) {
                    if (index < text.length) {
                        elem.textContent += text.charAt(index);
                        index++;
                        lastTime = timestamp;
                    } else if (callback) {
                        callback();
                        return;
                    }
                }
                if (index <= text.length) {
                    requestAnimationFrame(step);
                }
            }
            requestAnimationFrame(step);
        }

        function closeTerminal() {
            var ov = document.getElementById('scp-terminal-overlay');
            if (ov) {
                ov.style.opacity = '0';
                setTimeout(function () {
                    ov.style.display = 'none';
                }, 500);
            }
        }
        window.closeTerminal = closeTerminal;

        var btn = document.getElementById('scp-accessBtn');
        if (btn) {
            btn.style.display = 'inline-block';
            btn.addEventListener('click', closeTerminal);
            btn.addEventListener('touchstart', function(e) {
                e.preventDefault();
                closeTerminal();
            }, { passive: false });
        }

        setTimeout(function () {
            typeWriter('scp-text1', text1, speed, function () {
                setTimeout(function () {
                    typeWriter('scp-text2', text2, speed, function () {
                        setTimeout(function () {
                            var glitch = document.getElementById('scp-text3');
                            if (glitch) glitch.style.display = 'block';
                        }, isMobile ? 200 : 800);
                    });
                }, isMobile ? 150 : 500);
            });
        }, isMobile ? 300 : 1000);
    });

    var progressBar = document.createElement('div');
    progressBar.id = 'scp-reading-progress';
    document.body.appendChild(progressBar);
    
    window.addEventListener('scroll', function () {
        var scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        var scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        var scrollPercent = (scrollTop / scrollHeight) * 100;
        progressBar.style.width = scrollPercent + '%';
    });

    var scrollBtn = document.createElement('button');
    scrollBtn.id = 'scp-scroll-top';
    scrollBtn.innerHTML = '▲'; 
    scrollBtn.setAttribute('aria-label', 'Sayfanın başına dön');
    document.body.appendChild(scrollBtn);

    window.addEventListener('scroll', function () {
        if (window.pageYOffset > 300) {
            scrollBtn.classList.add('scp-scroll-visible');
        } else {
            scrollBtn.classList.remove('scp-scroll-visible');
        }
    });

    function scrollToTop() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }

    scrollBtn.addEventListener('click', scrollToTop);
    scrollBtn.addEventListener('touchstart', function(e) {
        e.preventDefault();
        scrollToTop();
    }, { passive: false });

})();