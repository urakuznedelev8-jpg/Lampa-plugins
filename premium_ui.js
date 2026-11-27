(function () {
    'use strict';

    if (window.plugin_premium_ui_ready) return;
    window.plugin_premium_ui_ready = true;

    // Экраны, на которых показываем большой баннер сверху
    var HERO_COMPONENTS = ['main', 'category'];

    var HERO_HEIGHT = 46; // высота баннера, % от высоты экрана

    var css = [
        /* ---------- Баннер ---------- */
        '.pui-hero { position: fixed; top: 0; left: 0; right: 0; height: ' + HERO_HEIGHT + 'vh; z-index: 0;',
        '  pointer-events: none; opacity: 0; transition: opacity .35s ease; overflow: hidden; background: #0a0c14; }',
        'body.pui-home .pui-hero { opacity: 1; }',

        '.pui-hero__bgs { position: absolute; top: 0; left: 0; right: 0; bottom: 0; }',
        '.pui-hero__bg { position: absolute; top: 0; left: 0; right: 0; bottom: 0; background-size: cover;',
        '  background-position: center 20%; opacity: 0; transition: opacity .7s ease; }',
        '.pui-hero__bg.on { opacity: 1; }',

        '.pui-hero__shade { position: absolute; top: 0; left: 0; right: 0; bottom: 0;',
        '  background: linear-gradient(to right, rgba(10,12,20,.95) 0%, rgba(10,12,20,.6) 42%, rgba(10,12,20,0) 75%),',
        '              linear-gradient(to top, #0a0c14 0%, rgba(10,12,20,0) 55%); }',

        '.pui-hero__text { position: absolute; left: 4%; bottom: 8%; width: 48%; color: #fff; }',
        '.pui-hero__title { font-size: 2.6em; font-weight: 800; line-height: 1.05; text-shadow: 0 .1em .5em rgba(0,0,0,.6); }',
        '.pui-hero__meta { margin-top: .7em; font-size: 1.05em; color: #d6d9e0; }',
        '.pui-hero__meta b { color: #46d369; font-weight: 700; margin-right: .8em; }',
        '.pui-hero__descr { margin-top: .7em; font-size: 1em; line-height: 1.4; color: #c4c8d2;',
        '  display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }',
        '.pui-hero__btn { display: inline-block; margin-top: 1em; padding: .5em 1.5em; border-radius: .4em;',
        '  background: #fff; color: #000; font-weight: 700; }',

        /* Контент главной сдвигаем под баннер */
        'body.pui-home .activity__body { position: absolute !important; top: ' + (HERO_HEIGHT - 2) + 'vh !important;',
        '  left: 0 !important; right: 0 !important; bottom: 0 !important; height: auto !important; }',

        /* ---------- Карточки ---------- */
        '.card { transition: transform .25s ease; }',
        '.card__view { border-radius: .7em; box-shadow: 0 .5em 1.4em rgba(0,0,0,.55); }',
        '.card.focus { transform: scale(1.07); z-index: 5; }',
        '.card.focus .card__view { box-shadow: 0 .9em 2.4em rgba(0,0,0,.85); }',
        '.card.focus .card__view::after, .card.hover .card__view::after { border-color: rgba(255,255,255,.9) !important; border-width: .18em !important; }',
        '.card__title { font-weight: 600; }',
        '.card__vote { background: rgba(10,12,20,.7); border-radius: .5em; font-weight: 700; }',

        /* ---------- Заголовки рядов и шапка ---------- */
        '.items-line__title { font-weight: 700; font-size: 1.5em; letter-spacing: .01em; }',
        '.head { background: linear-gradient(to bottom, rgba(10,12,20,.75), rgba(10,12,20,0)); }'
    ].join('\n');

    var hero, bgBox, titleEl, metaEl, descrEl;
    var lastKey = '';
    var debounce;

    function addStyle() {
        if (document.getElementById('pui-style')) return;
        var style = document.createElement('style');
        style.id = 'pui-style';
        style.textContent = css;
        document.head.appendChild(style);
    }

    function buildHero() {
        if (hero) return;

        hero = $(
            '<div class="pui-hero">' +
                '<div class="pui-hero__bgs"></div>' +
                '<div class="pui-hero__shade"></div>' +
                '<div class="pui-hero__text">' +
                    '<div class="pui-hero__title"></div>' +
                    '<div class="pui-hero__meta"></div>' +
                    '<div class="pui-hero__descr"></div>' +
                    '<div class="pui-hero__btn">\u25B6 OK \u2014 открыть</div>' +
                '</div>' +
            '</div>'
        );

        // Первым в body, чтобы быть под шапкой и меню
        $('body').prepend(hero);

        bgBox = hero.find('.pui-hero__bgs');
        titleEl = hero.find('.pui-hero__title');
        metaEl = hero.find('.pui-hero__meta');
        descrEl = hero.find('.pui-hero__descr');
    }

    function tmdbImage(size, path) {
        try {
            return Lampa.TMDB.image('t/p/' + size + path);
        } catch (e) {
            return 'https://image.tmdb.org/t/p/' + size + path;
        }
    }

    // Пытаемся достать данные фильма из карточки; если не вышло, берём текст из самой карточки
    function readCard(el) {
        var $el = $(el);
        var d = $el.data('card') || $el.data('item') || $el.data('data');

        if (d && d.card_data) d = d.card_data;
        if (d && d.data && typeof d.data === 'object' && (d.data.title || d.data.name)) d = d.data;
        if (!d || typeof d !== 'object' || !(d.title || d.name)) d = null;

        var info = { key: '', title: '', year: '', vote: '', type: '', descr: '', image: '' };

        if (d) {
            info.key = String(d.id || '') + (d.name ? 'tv' : 'mv');
            info.title = d.title || d.name;
            info.year = String(d.release_date || d.first_air_date || '').slice(0, 4);
            info.vote = parseFloat(d.vote_average) > 0 ? parseFloat(d.vote_average).toFixed(1) : '';
            info.type = (d.name || d.original_name || d.first_air_date) ? 'Сериал' : 'Фильм';
            info.descr = d.overview || '';

            if (d.backdrop_path) info.image = tmdbImage('w1280', d.backdrop_path);
            else if (d.poster_path) info.image = tmdbImage('w780', d.poster_path);
        }

        if (!info.title) info.title = $.trim($el.find('.card__title').first().text());
        if (!info.year) info.year = $.trim($el.find('.card__age').first().text());
        if (!info.vote) info.vote = $.trim($el.find('.card__vote').first().text());
        if (!info.image) info.image = $el.find('.card__img').first().attr('src') || '';
        if (!info.key) info.key = info.title + info.year;

        return info;
    }

    function swapBackground(url) {
        if (!url) return;

        var img = new Image();
        img.onload = function () {
            var layer = $('<div class="pui-hero__bg"></div>').css('background-image', 'url("' + url + '")');
            bgBox.append(layer);

            setTimeout(function () {
                layer.addClass('on');
                bgBox.children().not(layer).removeClass('on');
            }, 30);

            setTimeout(function () {
                bgBox.children().not(':last').remove();
            }, 900);
        };
        img.src = url;
    }

    function showInfo(info) {
        if (!info.title || info.key === lastKey) return;
        lastKey = info.key;

        titleEl.text(info.title);

        metaEl.empty();
        if (info.vote) metaEl.append($('<b></b>').text('\u2605 ' + info.vote));
        metaEl.append(document.createTextNode([info.year, info.type].filter(Boolean).join('  \u00B7  ')));

        descrEl.text(info.descr);

        swapBackground(info.image);
    }

    function isHero() {
        try {
            var a = Lampa.Activity.active();
            return !!a && HERO_COMPONENTS.indexOf(a.component) >= 0;
        } catch (e) {
            return false;
        }
    }

    function start() {
        addStyle();
        buildHero();

        $(document).on('hover:focus', '.card', function () {
            var el = this;
            clearTimeout(debounce);
            debounce = setTimeout(function () {
                if (isHero()) showInfo(readCard(el));
            }, 140);
        });

        // Включаем/выключаем режим с баннером в зависимости от открытого экрана
        setInterval(function () {
            $('body').toggleClass('pui-home', isHero());
        }, 400);
    }

    if (window.appready) {
        start();
    } else {
        Lampa.Listener.follow('app', function (e) {
            if (e.type === 'ready') start();
        });
    }
})();
