# Flow Focus

[![English](https://img.shields.io/badge/README--English-1f6feb?style=flat-square)](../README.md)
[![Русский](https://img.shields.io/badge/README--%D0%A0%D1%83%D1%81%D1%81%D0%BA%D0%B8%D0%B9-1f6feb?style=flat-square)](README.ru.md)
[![中文](https://img.shields.io/badge/README--%E4%B8%AD%E6%96%87-1f6feb?style=flat-square)](README.zh.md)
[![Español](https://img.shields.io/badge/README--Espa%C3%B1ol-1f6feb?style=flat-square)](README.es.md)
[![हिन्दी](https://img.shields.io/badge/README--%E0%A4%B9%E0%A4%BF%E0%A4%A8%E0%A5%8D%E0%A4%A6%E0%A5%80-1f6feb?style=flat-square)](README.hi.md)
[![العربية](https://img.shields.io/badge/README--%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A%D8%A9-1f6feb?style=flat-square)](README.ar.md)
[![Português](https://img.shields.io/badge/README--Portugu%C3%AAs-1f6feb?style=flat-square)](README.pt.md)
[![Français](https://img.shields.io/badge/README--Fran%C3%A7ais-1f6feb?style=flat-square)](README.fr.md)

[![Поддержать проект — CloudTips](https://img.shields.io/badge/%D0%9F%D0%BE%D0%B4%D0%B4%D0%B5%D1%80%D0%B6%D0%B0%D1%82%D1%8C%20%D0%BF%D1%80%D0%BE%D0%B5%D0%BA%D1%82-CloudTips-eab543?style=for-the-badge&labelColor=1a1408&logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCAyNCAyNCc%2BPHBhdGggZmlsbD0nJTIzMDAwJyBkPSdNMTIgMjFzLTgtNS4zLTgtMTFhNC42IDQuNiAwIDAgMSA4LTMgNC42IDQuNiAwIDAgMSA4IDNjMCA1LjctOCAxMS04IDExeicvPjwvc3ZnPg%3D%3D)](https://pay.cloudtips.ru/p/314e7969)
[![Telegram-канал — @X3aBapkaTriangle](https://img.shields.io/badge/Telegram--%D0%BA%D0%B0%D0%BD%D0%B0%D0%BB-%40X3aBapkaTriangle-26A5E4?style=for-the-badge&labelColor=0d1a12&logo=telegram&logoColor=white)](https://t.me/X3aBapkaTriangle)

Таймер для тех, кому трудно начать работу. Его задача — помочь войти в состояние потока, дать стартовое время, чтобы начать работать, а после продолжать, пока не устанешь.

## Почему не Помодоро?

Помодоро рассчитан на людей, легко переносящих и саму работу, и обязательный перерыв. Если человек невнимателен или со слабой концентрацией, за 25 минут можно только-только войти в ритм работы, а на перерыве сразу сбиться, отвлечься и уже не вернуться обратно в строй.

Flow Focus устроен иначе. После сессии приложение ничего не решает само: есть выбор — продолжить, если удалось попасть в ритм, взять перерыв или закончить. Ничего не стартует автоматически. «Продолжить» добавляет ещё одну сессию, и так можно идти, пока не решишь отдохнуть.

Старт обычно даётся труднее, чем сама работа. Поэтому сессия по умолчанию короткая, 15 минут: такой отрезок легко начать, и при этом его достаточно, чтобы втянуться в дело.

## Что есть

- **Фокус-сессия.** 15 минут по умолчанию, пресеты от 5 до 45 минут, своё время — от 15 секунд до 3 часов.
- **Выбор после сессии.** Продолжить, перерыв или закончить. Самостоятельно ничего не запускается.
- **Пауза.** Бессрочная или с таймером на 1, 3, 5, 10 или 15 минут; время сессии при этом не уходит.
- **Перерыв.** Пресеты от 5 до 45 минут и своё время, по умолчанию 30 минут. Включается сверху вкладкой «Перерыв», как в Pomofocus; завершается когда угодно.
- **Звук.** Сигнал окончания на выбор (будильник, колокол, чаша, дерево, сигнал), фоновый шум (дождь, кафе, коричневый, белый) с отдельной громкостью, короткие звуки на нажатия. По умолчанию — короткий двойной звон колокола (CC0, ~2 с), а не синтез. Сигнал не теряется в фоновой вкладке: момент окончания планируется прямо в аудио-движке и дублируется таймером в веб-воркере, а если браузер заморозил звук — звонок догоняет после возврата во вкладку. Всё лежит в `assets/audio` и играет офлайн; происхождение и лицензии — в `assets/audio/CREDITS.md`.
- **Задачи.** Список с рабочими минутами. Активная задача выбирается кликом, минуты фокуса засчитываются ей. Задачи нумеруются по приоритету (1 — верхняя) и перетаскиваются ручкой выше/ниже; затраченное время можно сбросить у одной задачи или у всех сразу.
- **Статистика.** Сессии и минуты за сегодня, график за последние семь дней, лучшая цепочка, серия дней, итоги и экспорт в CSV. Данные хранятся в localStorage и никуда не отправляются.
- **Восстановление.** Состояние переживает перезагрузку: вкладку можно закрыть посреди сессии или паузы.
- **Оформление и язык.** Восемь тем и восемь языков интерфейса, переключаются кнопкой «Дизайн».

## Поддержать проект

Flow Focus бесплатный: без регистрации, без рекламы и без платной версии. Если таймер помогает — автора можно поддержать любой суммой через CloudTips:

[![Поддержать проект — CloudTips](https://img.shields.io/badge/%D0%9F%D0%BE%D0%B4%D0%B4%D0%B5%D1%80%D0%B6%D0%B0%D1%82%D1%8C%20%D0%BF%D1%80%D0%BE%D0%B5%D0%BA%D1%82-CloudTips-eab543?style=for-the-badge&labelColor=1a1408&logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCAyNCAyNCc%2BPHBhdGggZmlsbD0nJTIzMDAwJyBkPSdNMTIgMjFzLTgtNS4zLTgtMTFhNC42IDQuNiAwIDAgMSA4LTMgNC42IDQuNiAwIDAgMSA4IDNjMCA1LjctOCAxMS04IDExeicvPjwvc3ZnPg%3D%3D)](https://pay.cloudtips.ru/p/314e7969)
[![Telegram-канал — @X3aBapkaTriangle](https://img.shields.io/badge/Telegram--%D0%BA%D0%B0%D0%BD%D0%B0%D0%BB-%40X3aBapkaTriangle-26A5E4?style=for-the-badge&labelColor=0d1a12&logo=telegram&logoColor=white)](https://t.me/X3aBapkaTriangle)

Сайт проекта: **https://portalT4.github.io/Flow-Focus/**. Новости проекта и заметки о разработке — в [Telegram-канале](https://t.me/X3aBapkaTriangle).

## Лицензия

Код распространяется по MIT — см. `LICENSE`. Звуки в `assets/audio` — CC0/общественное достояние, подробности в `assets/audio/CREDITS.md`.
