/* Messages page: resilient manual and automatic friend-suggestion carousel.
   This controller watches the rendered conversation list instead of relying
   on a one-time call inside the chat loader. */
(function () {
  'use strict';

  var ROOT_ID = 'conversation-list';
  var READY_KEY = 'fxMessagesCircleCarouselReady';
  var AUTOPLAY_DELAY = 3800;
  var RESUME_DELAY = 3200;

  function findCards(track) {
    return track ? Array.prototype.slice.call(track.querySelectorAll('.suggestion-card')) : [];
  }

  function readGap(track) {
    var style;
    try { style = window.getComputedStyle(track); } catch (error) { style = null; }
    var value = style ? (style.columnGap || style.gap || style.getPropertyValue('column-gap')) : '';
    var gap = parseFloat(value);
    return isFinite(gap) && gap >= 0 ? gap : 12;
  }

  function scrollToPosition(track, position) {
    var maximum = Math.max(0, track.scrollWidth - track.clientWidth);
    var target = Math.max(0, Math.min(maximum, position));
    /* CSS scroll-behavior supplies the animation where supported; setting
       scrollLeft directly also works in older Android/WebView browsers. */
    track.scrollLeft = target;
  }

  function initCarousel(section) {
    if (!section || section[READY_KEY]) return;
    var track = section.querySelector('.suggestion-track');
    var previous = section.querySelector('[data-home-suggestions-scroll="prev"], [data-suggestion-scroll="prev"]');
    var next = section.querySelector('[data-home-suggestions-scroll="next"], [data-suggestion-scroll="next"]');
    if (!track || !previous || !next) return;

    section[READY_KEY] = true;
    var timer = null;
    var resumeTimer = null;
    var direction = 1;
    var paused = false;
    var pageVisible = !document.hidden;
    var dragging = false;
    var dragStartX = 0;
    var dragStartLeft = 0;

    track.setAttribute('role', 'list');
    track.setAttribute('tabindex', '0');
    track.setAttribute('aria-label', 'Your Frnxup Circle. Swipe or scroll left and right to discover people.');
    section.setAttribute('role', 'region');
    section.setAttribute('aria-roledescription', 'carousel');
    section.setAttribute('aria-label', 'Your Frnxup Circle');

    function maxScroll() {
      return Math.max(0, track.scrollWidth - track.clientWidth);
    }

    function cardStep() {
      var cards = findCards(track);
      var width = cards.length ? cards[0].getBoundingClientRect().width : 220;
      if (!width || width < 1) width = 220;
      return Math.max(120, width + readGap(track));
    }

    function updateControls() {
      var canMove = findCards(track).length > 1 && maxScroll() > 2;
      previous.disabled = !canMove;
      next.disabled = !canMove;
      previous.setAttribute('aria-disabled', canMove ? 'false' : 'true');
      next.setAttribute('aria-disabled', canMove ? 'false' : 'true');
      section.classList.toggle('suggestions-can-slide', canMove);
    }

    function stopTimer() {
      if (timer !== null) window.clearTimeout(timer);
      timer = null;
    }

    function scheduleAutoplay(delay) {
      stopTimer();
      if (paused || !pageVisible || findCards(track).length < 2 || maxScroll() <= 2) return;
      timer = window.setTimeout(function () {
        timer = null;
        if (!paused && pageVisible) moveAutomatic();
        scheduleAutoplay(AUTOPLAY_DELAY);
      }, typeof delay === 'number' ? delay : AUTOPLAY_DELAY);
    }

    function pauseForUser() {
      paused = true;
      stopTimer();
      if (resumeTimer !== null) window.clearTimeout(resumeTimer);
      resumeTimer = null;
    }

    function resumeAfterUser() {
      if (resumeTimer !== null) window.clearTimeout(resumeTimer);
      resumeTimer = window.setTimeout(function () {
        resumeTimer = null;
        paused = false;
        scheduleAutoplay(1400);
      }, RESUME_DELAY);
    }

    function moveManual(stepDirection) {
      var maximum = maxScroll();
      if (maximum <= 2) { updateControls(); return; }
      var current = track.scrollLeft || 0;
      var step = Math.min(cardStep(), maximum);
      var target = current + (stepDirection < 0 ? -step : step);
      /* Manual arrows wrap at each end so both directions remain usable,
         including when only two cards create less overflow than one card. */
      if (stepDirection > 0) {
        if (current >= maximum - 3) target = 0;
        else if (target > maximum) target = maximum;
      } else {
        if (current <= 3) target = maximum;
        else if (target < 0) target = 0;
      }
      scrollToPosition(track, target);
      direction = stepDirection < 0 ? -1 : 1;
      updateControls();
    }

    function moveAutomatic() {
      var maximum = maxScroll();
      if (maximum <= 2) { updateControls(); return; }
      var current = track.scrollLeft || 0;
      if (direction > 0 && current >= maximum - 6) direction = -1;
      else if (direction < 0 && current <= 6) direction = 1;
      var target = current + direction * cardStep();
      if (target > maximum) target = maximum;
      if (target < 0) target = 0;
      scrollToPosition(track, target);
      if (target >= maximum - 6) direction = -1;
      else if (target <= 6) direction = 1;
      updateControls();
    }

    previous.addEventListener('click', function (event) {
      if (event && event.preventDefault) event.preventDefault();
      pauseForUser();
      moveManual(-1);
      resumeAfterUser();
    });

    next.addEventListener('click', function (event) {
      if (event && event.preventDefault) event.preventDefault();
      pauseForUser();
      moveManual(1);
      resumeAfterUser();
    });

    track.addEventListener('keydown', function (event) {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      pauseForUser();
      moveManual(event.key === 'ArrowRight' ? 1 : -1);
      resumeAfterUser();
    });

    track.addEventListener('wheel', function (event) {
      if (Math.abs(event.deltaY || 0) <= Math.abs(event.deltaX || 0) || maxScroll() <= 2) return;
      track.scrollLeft += event.deltaY;
      event.preventDefault();
      pauseForUser();
      resumeAfterUser();
    }, { passive: false });

    /* Native finger scrolling remains enabled. Autoplay pauses for the gesture. */
    track.addEventListener('touchstart', pauseForUser, { passive: true });
    track.addEventListener('touchend', resumeAfterUser, { passive: true });
    track.addEventListener('touchcancel', resumeAfterUser, { passive: true });

    /* Desktop mouse drag, with a fallback for browsers without Pointer Events. */
    if (window.PointerEvent) {
      track.addEventListener('pointerdown', function (event) {
        if (event.pointerType !== 'mouse' || event.button !== 0) return;
        pauseForUser();
        dragging = true;
        dragStartX = event.clientX;
        dragStartLeft = track.scrollLeft;
        track.classList.add('is-dragging');
        try { track.setPointerCapture(event.pointerId); } catch (error) { /* optional */ }
      });
      track.addEventListener('pointermove', function (event) {
        if (!dragging) return;
        track.scrollLeft = dragStartLeft - (event.clientX - dragStartX);
        if (event.cancelable) event.preventDefault();
      }, { passive: false });
      function endPointerDrag() {
        if (!dragging) return;
        dragging = false;
        track.classList.remove('is-dragging');
        resumeAfterUser();
      }
      track.addEventListener('pointerup', endPointerDrag);
      track.addEventListener('pointercancel', endPointerDrag);
      track.addEventListener('lostpointercapture', endPointerDrag);
    } else {
      track.addEventListener('mousedown', function (event) {
        if (event.button !== 0) return;
        pauseForUser();
        dragging = true;
        dragStartX = event.clientX;
        dragStartLeft = track.scrollLeft;
        track.classList.add('is-dragging');
      });
      track.addEventListener('mousemove', function (event) {
        if (dragging) track.scrollLeft = dragStartLeft - (event.clientX - dragStartX);
      });
      function endMouseDrag() {
        if (!dragging) return;
        dragging = false;
        track.classList.remove('is-dragging');
        resumeAfterUser();
      }
      track.addEventListener('mouseup', endMouseDrag);
      track.addEventListener('mouseleave', endMouseDrag);
    }

    track.addEventListener('scroll', updateControls, { passive: true });
    document.addEventListener('visibilitychange', function () {
      pageVisible = !document.hidden;
      if (pageVisible) scheduleAutoplay(1000);
      else stopTimer();
    });
    window.addEventListener('resize', function () {
      updateControls();
      if (!paused && !timer) scheduleAutoplay(1200);
    }, { passive: true });

    updateControls();
    scheduleAutoplay(2200);
  }

  function scan() {
    var root = document.getElementById(ROOT_ID);
    if (!root) return;
    var sections = root.querySelectorAll('.people-suggestions');
    for (var i = 0; i < sections.length; i += 1) initCarousel(sections[i]);
  }

  function start() {
    scan();
    var root = document.getElementById(ROOT_ID);
    if (root && window.MutationObserver) {
      var observer = new MutationObserver(function () { scan(); });
      observer.observe(root, { childList: true, subtree: true });
    } else if (document.body && window.MutationObserver) {
      var bodyObserver = new MutationObserver(function () { scan(); });
      bodyObserver.observe(document.body, { childList: true, subtree: true });
    } else {
      /* Older embedded browsers: retry while the chat loader populates the list. */
      var attempts = 0;
      var retry = window.setInterval(function () {
        scan();
        attempts += 1;
        if (attempts >= 40) window.clearInterval(retry);
      }, 500);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
