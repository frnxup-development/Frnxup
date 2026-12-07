(function () {
    'use strict';
    var routes = {
        'page-create-post': 'create-post',
        'page-switch-personal': 'switch-account',
        'page-share-public': 'share',
        'page-share-link': 'share',
        'page-view-followers': 'followers',
        'page-save-settings': 'settings',
        'page-edit-details': 'edit-details',
        'page-invite-friends': 'invite',
        'page-cover-edit': 'cover-photo'
    };
    document.addEventListener('click', function (event) {
        var _a, _b, _c, _d;
        var target = event.target;
        var pageAvatar = target.closest('#page-avatar-wrap');
        var menu = target.closest('#page-more-actions');
        var route = menu ? 'actions' : null;
        if (!route && pageAvatar)
            route = 'profile-photo';
        if (!route) {
            var match = target.closest('[id]');
            if (match)
                route = routes[match.id] || null;
        }
        if (!route)
            return;
        var id = new URLSearchParams(location.search).get('id') || ((_b = (_a = window.FX) === null || _a === void 0 ? void 0 : _a.activePageId) === null || _b === void 0 ? void 0 : _b.call(_a));
        if (!id) {
            event.preventDefault();
            (_d = (_c = window.FX) === null || _c === void 0 ? void 0 : _c.toast) === null || _d === void 0 ? void 0 : _d.call(_c, 'Open a Page dashboard first.');
            return;
        }
        event.preventDefault();
        event.stopPropagation();
        if (event.stopImmediatePropagation)
            event.stopImmediatePropagation();
        location.assign("/Pages/".concat(route, ".html?id=").concat(encodeURIComponent(id)));
    }, true);
})();
