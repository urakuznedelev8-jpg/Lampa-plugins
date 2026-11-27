(function () {
    'use strict';

    if (window.plugin_netflix_style_ready) return;
    window.plugin_netflix_style_ready = true;

    var css = [
        ':root { --nf-red: #e50914; --nf-bg: #141414; }',

        /* Общий тёмный фон */
        'body { background: var(--nf-bg) !important; }',

        /* Карточки: скругления, тень, плавное увеличение при наведении */
        '.card { transition: transform .25s ease; }',
        '.card__view { border-radius: .5em; overflow: hidden; box-shadow: 0 .4em 1.2em rgba(0,0,0,.55); }',
        '.card.focus { transform: scale(1.14); z-index: 10; }',
        '.card.focus .card__view { box-shadow: 0 .8em 2.4em rgba(0,0,0,.85); }',

        /* Убираем белую рамку фокуса, как в Netflix */
        '.card.focus .card__view::after, .card.hover .card__view::after { border-color: transparent !important; }',

        /* Панель с информацией при наведении */
        '.nf-info { display: none; position: absolute; left: 0; right: 0; bottom: 0; padding: 2.2em .7em .7em;',
        '  flex-direction: column; gap: .35em; z-index: 5;',
        '  background: linear-gradient(to top, rgba(0,0,0,.95) 0%, rgba(0,0,0,.7) 55%, rgba(0,0,0,0) 100%); }',
        '.card.focus .nf-info, .card:hover .nf-info { display: flex; animation: nf-fade .25s ease; }',
        '.nf-info__title { font-size: 1.05em; font-weight: 700; color: #fff; line-height: 1.15; }',
        '.nf-info__meta { font-size: .85em; color: #46d369; font-weight: 600; }',
        '.nf-info__meta span { color: #d2d2d2; font-weight: 400; margin-left: .6em; }',
        '.nf-info__play { align-self: flex-start; margin-top: .2em; padding: .3em .9em; border-radius: .3em;',
        '  background: #fff; color: #000; font-weight: 700; font-size: .85em; }',
        '@keyframes nf-fade { from { opacity: 0; transform: translateY(.5em); } to { opacity: 1; transform: none; } }',

        /* Название под постером у карточки в фокусе */
        '.card.focus .card__title { color: #fff; font-weight: 600; }',

        /* Красный акцент в меню и на кнопках */
        '.menu__item.focus, .menu__item.traverse, .menu__item:hover { background: var(--nf-red) !important; color: #fff !important; }',
        '.full-start__button.focus, .full-start-new__button.focus { background: var(--nf-red) !important; color: #fff !important; }',
        '.head__action.focus, .selector.focus .simple-button { color: #fff; }'
    ].join('\n');

    function addStyle() {
        if (document.getElementById('nf-style')) return;
        var style = document.createElement('style');
        style.id = 'nf-style';
        style.textContent = css;
        document.head.appendChild(style);
    }

    function buildInfo(card) {
        var view = card.find('.card__view').first();
        if (!view.length || view.find('.nf-info').length) return;

        var title = $.trim(card.find('.card__title').first().text());
        var vote = $.trim(card.find('.card__vote').first().text());
        var age = $.trim(card.find('.card__age').first().text());

        var info = $('<div class="nf-info"></div>');
        info.append($('<div class="nf-info__title"></div>').text(title));

        var meta = $('<div class="nf-info__meta"></div>');
        if (vote) meta.append(document.createTextNode('\u2605 ' + vote));
        if (age) meta.append($('<span></span>').text(age));
        if (vote || age) info.append(meta);

        info.append($('<div class="nf-info__play"></div>').text('\u25B6 Смотреть'));

        view.css('position', 'relative').append(info);
    }

    function start() {
        addStyle();

        $(document).on('hover:focus mouseenter', '.card', function () {
            buildInfo($(this));
        });
    }

    if (window.appready) {
        start();
    } else {
        Lampa.Listener.follow('app', function (e) {
            if (e.type === 'ready') start();
        });
    }
})();
