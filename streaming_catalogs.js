(function () {
    'use strict';

    if (window.plugin_streaming_catalogs_ready) return;
    window.plugin_streaming_catalogs_ready = true;

    // ID сетей (networks) в TMDB
    var SERVICES = [
        { title: 'Netflix', id: 213 },
        { title: 'HBO', id: 49 },
        { title: 'Max (HBO Max)', id: 3186 },
        { title: 'Disney+', id: 2739 },
        { title: 'Apple TV+', id: 2552 },
        { title: 'Amazon Prime Video', id: 1024 },
        { title: 'Hulu', id: 453 },
        { title: 'Paramount+', id: 4330 },
        { title: 'Peacock', id: 3353 }
    ];

    var ICON = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<rect x="3" y="4" width="18" height="13" rx="2" stroke="currentColor" stroke-width="2"/>' +
        '<path d="M9 21h6M12 17v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

    function openCatalog(service) {
        Lampa.Activity.push({
            url: 'discover/tv',
            title: service.title,
            component: 'category_full',
            networks: service.id,
            sort_by: 'popularity.desc',
            source: 'tmdb',
            card_type: true,
            page: 1
        });
    }

    function openList() {
        var controller = Lampa.Controller.enabled().name;

        Lampa.Select.show({
            title: 'Платформы',
            items: SERVICES.map(function (s) {
                return { title: s.title, service: s };
            }),
            onSelect: function (item) {
                openCatalog(item.service);
            },
            onBack: function () {
                Lampa.Controller.toggle(controller);
            }
        });
    }

    function addMenuItem() {
        if ($('.menu .menu__list .streaming-catalogs').length) return;

        var item = $(
            '<li class="menu__item selector streaming-catalogs">' +
                '<div class="menu__ico">' + ICON + '</div>' +
                '<div class="menu__text">Платформы</div>' +
            '</li>'
        );

        item.on('hover:enter', openList);

        $('.menu .menu__list').eq(0).append(item);
    }

    if (window.appready) {
        addMenuItem();
    } else {
        Lampa.Listener.follow('app', function (e) {
            if (e.type === 'ready') addMenuItem();
        });
    }
})();
