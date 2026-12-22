(function () {
    'use strict';
    if (!window.FX || !FX.client || !window.MutationObserver)
        return;
    var active = [];
    var observer = window.IntersectionObserver ? new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) { if (entry.isIntersecting && entry.intersectionRatio >= 0.5)
            start(entry.target);
        else
            stop(entry.target); });
    }, { threshold: [0, 0.5, 0.75] }) : null;
    function makeId() {
        if (window.crypto && typeof window.crypto.randomUUID === 'function')
            return window.crypto.randomUUID();
        var bytes = new Uint8Array(16);
        if (window.crypto && window.crypto.getRandomValues)
            window.crypto.getRandomValues(bytes);
        else
            for (var i = 0; i < bytes.length; i += 1)
                bytes[i] = Math.floor(Math.random() * 256);
        bytes[6] = (bytes[6] & 15) | 64;
        bytes[8] = (bytes[8] & 63) | 128;
        var hex = Array.prototype.map.call(bytes, function (n) { return ('0' + n.toString(16)).slice(-2); }).join('');
        return hex.slice(0, 8) + '-' + hex.slice(8, 12) + '-' + hex.slice(12, 16) + '-' + hex.slice(16, 20) + '-' + hex.slice(20);
    }
    function send(card, action, sessionId) {
        if (!card.dataset.monetizationContentPage || !card.dataset.monetizationContentPost || !sessionId)
            return Promise.resolve();
        return FX.client.rpc('frnxup_monetization_record_content_heartbeat', {
            p_page_id: card.dataset.monetizationContentPage,
            p_post_id: card.dataset.monetizationContentPost,
            p_session_id: sessionId,
            p_action: action
        }).then(function (result) {
            if (result && result.error)
                throw result.error;
            return result && result.data;
        }).catch(function (error) {
            if (window.console && console.debug)
                console.debug('Frnxup qualified content activity was not recorded:', error && error.message || error);
        });
    }
    function stop(card) {
        if (!card)
            return;
        if (card._fxContentTimer)
            window.clearInterval(card._fxContentTimer);
        card._fxContentTimer = 0;
        active = active.filter(function (item) { return item !== card; });
    }
    function start(card) {
        if (!card || document.hidden || !card.isConnected || card._fxContentTimer || card.querySelector('video'))
            return;
        var sessionId = makeId();
        card._fxContentSession = sessionId;
        send(card, 'start', sessionId);
        active.push(card);
        card._fxContentTimer = window.setInterval(function () {
            if (document.hidden || !card.isConnected) {
                stop(card);
                return;
            }
            send(card, 'heartbeat', sessionId);
        }, 15000);
    }
    function bind(card) {
        if (!card || card.dataset.fxContentWatchBound === '1' || !card.dataset.monetizationContentPage || !card.dataset.monetizationContentPost)
            return;
        if (card.querySelector('video'))
            return;
        card.dataset.fxContentWatchBound = '1';
        if (observer)
            observer.observe(card);
        else {
            var check = function () {
                var rect = card.getBoundingClientRect();
                var visible = rect.bottom > 0 && rect.top < window.innerHeight && rect.width > 0 && rect.height > 0;
                if (visible)
                    start(card);
                else
                    stop(card);
            };
            window.addEventListener('scroll', check, { passive: true });
            window.addEventListener('resize', check);
            check();
        }
    }
    function scan(root) {
        var scope = root && root.querySelectorAll ? root : document;
        if (scope.matches && scope.matches('[data-monetization-content-page][data-monetization-content-post]'))
            bind(scope);
        Array.prototype.forEach.call(scope.querySelectorAll('[data-monetization-content-page][data-monetization-content-post]'), bind);
    }
    document.addEventListener('visibilitychange', function () {
        if (document.hidden)
            active.slice().forEach(stop);
        else
            scan(document);
    });
    scan(document);
    var mutations = new MutationObserver(function (records) {
        records.forEach(function (record) {
            Array.prototype.forEach.call(record.addedNodes || [], function (node) { if (node && node.nodeType === 1)
                scan(node); });
        });
    });
    mutations.observe(document.documentElement, { childList: true, subtree: true });
    window.FrnxupMonetizationContentWatch = { scan: scan };
})();
