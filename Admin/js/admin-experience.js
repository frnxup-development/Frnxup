/* Frnxup Admin Experience: decorative page stickers and consistent mobile navigation. */
(function () {
    'use strict';
    if (!document.body || !/(^|\/)Admin(\/|$)/i.test(window.location.pathname)) return;

    var page = window.location.pathname.split('/').pop().replace(/\.html?$/i, '').toLowerCase();
    var stickers = {
        'index': ['🧭', 'PLATFORM OVERVIEW'],
        'activity': ['📡', 'LIVE ACTIVITY'],
        'admins': ['🛡️', 'STAFF & ROLES'],
        'ads': ['📣', 'ADVERTISING'],
        'appeals': ['🤝', 'MEMBER SUPPORT'],
        'audit-logs': ['🔎', 'AUDIT TRAIL'],
        'birthday-designs': ['🎂', 'BIRTHDAY STUDIO'],
        'comments': ['💬', 'COMMENT REVIEW'],
        'content': ['📝', 'CONTENT REVIEW'],
        'control-room': ['🎛️', 'OPERATIONS'],
        'edu-afrika': ['🎓', 'LEARNING & EXAMS'],
        'events': ['🎉', 'EVENTS STUDIO'],
        'groups': ['👥', 'COMMUNITY'],
        'login': ['🔐', 'SECURE ACCESS'],
        'market-boosts': ['🚀', 'MARKET GROWTH'],
        'market-reports': ['📊', 'MARKET INSIGHTS'],
        'market': ['🛍️', 'MARKETPLACE'],
        'member-profile-settings': ['⚙️', 'ACCOUNT SETTINGS'],
        'members': ['👤', 'PEOPLE & ACCESS'],
        'monetization-integrity': ['🛡️', 'CREATOR PROTECTION'],
        'monetization-launch': ['🚦', 'LAUNCH CONTROL'],
        'monetization-operations': ['🧰', 'OPERATIONS'],
        'monetization-payment-method-review': ['💳', 'PAYMENT METHODS'],
        'monetization-payout-operations': ['💸', 'PAYOUT OPERATIONS'],
        'monetization-payout-treasury': ['🏦', 'TREASURY'],
        'monetization-readiness': ['🧪', 'READINESS CHECK'],
        'monetization': ['💰', 'CREATOR FINANCE'],
        'monetization-memberships': ['💎', 'MEMBERSHIPS'],
        'monetization-subscriptions': ['💜', 'SUBSCRIBER COMMUNITY'],
        'music-library': ['🎧', 'MUSIC LIBRARY'],
        'pages': ['🌐', 'FRNXUP PAGES'],
        'payment-hub': ['💳', 'PAYMENT HUB'],
        'payments': ['🧾', 'PAYMENTS'],
        'posts-interactions-flow': ['🔄', 'ENGAGEMENT FLOW'],
        'reports': ['🗂️', 'REPORTS'],
        'rooms': ['🏡', 'COMMUNITY ROOMS'],
        'settings': ['⚙️', 'PLATFORM SETTINGS'],
        'staff-management': ['🧑‍💼', 'STAFF MANAGEMENT'],
        'staff-registration': ['🪪', 'STAFF REGISTRATION'],
        'verification': ['✅', 'VERIFICATION']
    };
    var sticker = stickers[page] || ['✦', 'FRNXUP ADMIN'];
    document.body.classList.add('fx-admin-workspace');
    document.body.setAttribute('data-admin-page', page);

    function makeSticker(parent, className) {
        if (!parent || parent.querySelector('.' + className)) return;
        var box = document.createElement('div');
        box.className = className;
        box.setAttribute('aria-hidden', 'true');
        var icon = document.createElement('span');
        icon.className = 'fx-admin-sticker-emoji';
        icon.textContent = sticker[0];
        var caption = document.createElement('span');
        caption.className = 'fx-admin-sticker-caption';
        caption.textContent = sticker[1];
        var sparkle = document.createElement('span');
        sparkle.className = 'fx-admin-sticker-sparkle';
        sparkle.textContent = '✦';
        box.appendChild(sparkle);
        box.appendChild(icon);
        box.appendChild(caption);
        parent.appendChild(box);
    }

    var main = document.querySelector('.admin-main');
    if (main) {
        var header = null;
        for (var i = 0; i < main.children.length; i++) {
            if (String(main.children[i].tagName).toLowerCase() === 'header') {
                header = main.children[i];
                break;
            }
        }
        if (header) {
            var hero = null;
            for (var j = 0; j < header.children.length; j++) {
                var candidate = header.children[j];
                if (candidate.querySelector && candidate.querySelector('h1, h2') && candidate.querySelector('p')) {
                    hero = candidate;
                    break;
                }
            }
            if (hero) {
                hero.classList.add('fx-admin-hero-copy');
                makeSticker(hero, 'fx-admin-sticker');
            }
            for (var k = 0; k < header.children.length; k++) {
                var action = header.children[k];
                if (action !== hero && action.querySelector && action.querySelector('a, button')) {
                    action.classList.add('fx-admin-header-actions');
                }
            }
        }
    } else {
        /* Sign-in and staff-registration screens have no admin-main header. */
        document.body.classList.add('fx-admin-auth');
        var card = document.querySelector('main.card, .card');
        if (card) {
            var description = card.querySelector('h1 + p, .eyebrow + h1 + p, p');
            if (description && description.parentNode) {
                var authSticker = document.createElement('div');
                authSticker.className = 'fx-admin-auth-sticker';
                authSticker.setAttribute('aria-hidden', 'true');
                var authIcon = document.createElement('span');
                authIcon.className = 'fx-admin-sticker-emoji';
                authIcon.textContent = sticker[0];
                var authCaption = document.createElement('span');
                authCaption.className = 'fx-admin-sticker-caption';
                authCaption.textContent = sticker[1];
                authSticker.appendChild(authIcon);
                authSticker.appendChild(authCaption);
                description.parentNode.insertBefore(authSticker, description.nextSibling);
            }
        }
    }

    /* Ensure every Admin page has the same accessible mobile drawer, including newer phase pages. */
    var side = document.querySelector('.admin-side');
    var pageHeader = document.querySelector('.admin-main > header');
    if (side && pageHeader) {
        var menu = pageHeader.querySelector('.admin-menu-toggle');
        if (!menu) {
            menu = document.createElement('button');
            menu.type = 'button';
            menu.className = 'admin-menu-toggle';
            menu.setAttribute('aria-label', 'Open administrator navigation');
            menu.setAttribute('aria-expanded', 'false');
            menu.textContent = '☰';
            pageHeader.insertBefore(menu, pageHeader.firstChild);
        }
        document.body.classList.add('fx-admin-has-menu');

        var backdrop = document.querySelector('.admin-nav-backdrop');
        if (!backdrop) {
            backdrop = document.createElement('button');
            backdrop.type = 'button';
            backdrop.className = 'admin-nav-backdrop';
            backdrop.setAttribute('aria-label', 'Close administrator navigation');
            document.body.appendChild(backdrop);
        }
        function closeMenu() {
            document.body.classList.remove('admin-nav-open');
            menu.setAttribute('aria-expanded', 'false');
            menu.setAttribute('aria-label', 'Open administrator navigation');
        }
        if (!menu.getAttribute('data-bound')) {
            menu.setAttribute('data-bound', '1');
            menu.addEventListener('click', function () {
                if (document.body.classList.contains('admin-nav-open')) closeMenu();
                else {
                    document.body.classList.add('admin-nav-open');
                    menu.setAttribute('aria-expanded', 'true');
                    menu.setAttribute('aria-label', 'Close administrator navigation');
                }
            });
        }
        if (!backdrop.getAttribute('data-bound')) {
            backdrop.setAttribute('data-bound', '1');
            backdrop.addEventListener('click', closeMenu);
        }
        var nav = side.querySelector('nav');
        if (nav && !nav.getAttribute('data-fx-close-bound')) {
            nav.setAttribute('data-fx-close-bound', '1');
            nav.addEventListener('click', function (event) {
                var target = event.target;
                while (target && target !== nav && String(target.tagName).toLowerCase() !== 'a') target = target.parentNode;
                if (target && String(target.tagName).toLowerCase() === 'a') closeMenu();
            });
        }
        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape') closeMenu();
        });
    }
})();
