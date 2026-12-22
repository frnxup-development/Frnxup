(function () {
    'use strict';
    if (!window.FX || !FX.client || !window.MutationObserver)
        return;
    var active = new Set();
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
    function send(video, action, sessionId) {
        if (!video.dataset.monetizationWatchPage || !video.dataset.monetizationWatchPost || !sessionId)
            return Promise.resolve();
        return FX.client.rpc('frnxup_monetization_record_watch_heartbeat', {
            p_page_id: video.dataset.monetizationWatchPage,
            p_post_id: video.dataset.monetizationWatchPost,
            p_session_id: sessionId,
            p_action: action
        }).then(function (result) {
            if (result && result.error)
                throw result.error;
            return result && result.data;
        }).catch(function (error) {
            if (window.console && console.debug)
                console.debug('Frnxup qualified watch heartbeat not recorded:', error && error.message || error);
        });
    }
    function bind(video) {
        if (!video || video.dataset.fxMonetizationWatchBound === '1' || !video.dataset.monetizationWatchPage || !video.dataset.monetizationWatchPost)
            return;
        video.dataset.fxMonetizationWatchBound = '1';
        video._fxMonetizationSession = '';
        video._fxMonetizationTimer = 0;
        function stop() {
            if (video._fxMonetizationTimer)
                window.clearInterval(video._fxMonetizationTimer);
            video._fxMonetizationTimer = 0;
            active.delete(video);
        }
        function start() {
            if (document.hidden || video.paused || video.ended || !video.isConnected)
                return;
            stop();
            video._fxMonetizationSession = makeId();
            var sessionId = video._fxMonetizationSession;
            send(video, 'start', sessionId);
            active.add(video);
            video._fxMonetizationTimer = window.setInterval(function () {
                if (document.hidden || video.paused || video.ended || !video.isConnected) {
                    stop();
                    return;
                }
                send(video, 'heartbeat', sessionId);
            }, 15000);
        }
        video.addEventListener('play', start);
        video.addEventListener('pause', stop);
        video.addEventListener('ended', stop);
        video.addEventListener('emptied', stop);
        if (!video.paused && !document.hidden)
            start();
    }
    function scan(root) {
        var scope = root && root.querySelectorAll ? root : document;
        if (scope.matches && scope.matches('video[data-monetization-watch-page][data-monetization-watch-post]'))
            bind(scope);
        Array.prototype.forEach.call(scope.querySelectorAll('video[data-monetization-watch-page][data-monetization-watch-post]'), bind);
    }
    document.addEventListener('visibilitychange', function () {
        if (document.hidden) {
            Array.from(active).forEach(function (video) {
                if (video._fxMonetizationTimer)
                    window.clearInterval(video._fxMonetizationTimer);
                video._fxMonetizationTimer = 0;
            });
            active.clear();
        }
        else {
            scan(document);
            Array.prototype.forEach.call(document.querySelectorAll('video[data-monetization-watch-page][data-monetization-watch-post]'), function (video) {
                if (!video.paused && !video.ended) {
                    video.dispatchEvent(new Event('pause'));
                    video.dispatchEvent(new Event('play'));
                }
            });
        }
    });
    scan(document);
    var observer = new MutationObserver(function (records) {
        records.forEach(function (record) {
            Array.prototype.forEach.call(record.addedNodes || [], function (node) {
                if (node && node.nodeType === 1)
                    scan(node);
            });
        });
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
    window.FrnxupMonetizationWatch = { scan: scan };
})();
