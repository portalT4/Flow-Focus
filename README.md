# Flow Focus

[![English](https://img.shields.io/badge/README--English-1f6feb?style=flat-square)](README.md)
[![Русский](https://img.shields.io/badge/README--%D0%A0%D1%83%D1%81%D1%81%D0%BA%D0%B8%D0%B9-1f6feb?style=flat-square)](docs/README.ru.md)
[![中文](https://img.shields.io/badge/README--%E4%B8%AD%E6%96%87-1f6feb?style=flat-square)](docs/README.zh.md)
[![Español](https://img.shields.io/badge/README--Espa%C3%B1ol-1f6feb?style=flat-square)](docs/README.es.md)
[![हिन्दी](https://img.shields.io/badge/README--%E0%A4%B9%E0%A4%BF%E0%A4%A8%E0%A5%8D%E0%A4%A6%E0%A5%80-1f6feb?style=flat-square)](docs/README.hi.md)
[![العربية](https://img.shields.io/badge/README--%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A%D8%A9-1f6feb?style=flat-square)](docs/README.ar.md)
[![Português](https://img.shields.io/badge/README--Portugu%C3%AAs-1f6feb?style=flat-square)](docs/README.pt.md)
[![Français](https://img.shields.io/badge/README--Fran%C3%A7ais-1f6feb?style=flat-square)](docs/README.fr.md)

[![Support the project — CloudTips](https://img.shields.io/badge/Support%20the%20project-CloudTips-eab543?style=for-the-badge&labelColor=1a1408&logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCAyNCAyNCc%2BPHBhdGggZmlsbD0nJTIzMDAwJyBkPSdNMTIgMjFzLTgtNS4zLTgtMTFhNC42IDQuNiAwIDAgMSA4LTMgNC42IDQuNiAwIDAgMSA4IDNjMCA1LjctOCAxMS04IDExeicvPjwvc3ZnPg%3D%3D)](https://pay.cloudtips.ru/p/314e7969)
[![Telegram channel — @X3aBapkaTriangle](https://img.shields.io/badge/Telegram%20channel-%40X3aBapkaTriangle-26A5E4?style=for-the-badge&labelColor=0d1a12&logo=telegram&logoColor=white)](https://t.me/X3aBapkaTriangle)

A timer for people who find it hard to start working. Its purpose is to help you enter a state of flow, give you a starting block of time to begin working, and then keep going until you get tired.

## Why not Pomodoro?

Pomodoro is designed for people who can easily handle both the work itself and the mandatory break. If someone is inattentive or has trouble concentrating, 25 minutes may be just enough to get into a working rhythm, and the break can immediately throw them off, distract them, and keep them from getting back on track.

Flow Focus works differently. After a session, the app does not make the decision for you: you have a choice — continue if you managed to get into a rhythm, take a break, or finish. Nothing starts automatically. “Continue” adds another session, so you can keep going until you decide to rest.

Starting is usually harder than the work itself. That is why the default session is short, 15 minutes: such an interval is easy to start, yet long enough to get absorbed in the task.

## What’s included

- **Focus session.** 15 minutes by default, presets from 5 to 45 minutes, and a custom duration from 15 seconds to 3 hours.
- **Choice after a session.** Continue, take a break, or finish. Nothing starts on its own.
- **Pause.** Indefinite or with a 1, 3, 5, 10, or 15-minute timer; session time does not run out.
- **Break.** Presets from 5 to 45 minutes and a custom duration, 30 minutes by default. Enabled at the top with the “Break” tab, as in Pomofocus; finish it whenever you like.
- **Sound.** A choice of end signals (alarm, bell, bowl, wood, signal), background noise (rain, café, brown, white) with separate volume, and short click sounds. The default is a short double bell chime (CC0, ~2 s), not synthesis. The signal is not lost in a background tab: the end time is scheduled directly in the audio engine and duplicated by a timer in a web worker, and if the browser has frozen the sound, the missed ring plays when you return to the tab. Everything is in `assets/audio` and plays offline; sources and licenses are in `assets/audio/CREDITS.md`.
- **Tasks.** A list with working minutes. Click to select the active task, and focus minutes are credited to it. Tasks are numbered by priority (1 at the top) and can be reordered by dragging the grip; spent time can be reset for a single task or for all tasks.
- **Statistics.** Sessions and minutes for today, a chart for the last seven days, best chain, day streak, totals, and CSV export. Data is stored in localStorage and is not sent anywhere.
- **Recovery.** State survives a reload: you can close the tab in the middle of a session or pause.
- **Appearance and language.** Eight themes and eight interface languages, switched with the “Design” button.

## Support the project

Flow Focus is free: no registration, no ads, and no paid version. If the timer helps, you can support the author with any amount via CloudTips:

[![Support the project — CloudTips](https://img.shields.io/badge/Support%20the%20project-CloudTips-eab543?style=for-the-badge&labelColor=1a1408&logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCAyNCAyNCc%2BPHBhdGggZmlsbD0nJTIzMDAwJyBkPSdNMTIgMjFzLTgtNS4zLTgtMTFhNC42IDQuNiAwIDAgMSA4LTMgNC42IDQuNiAwIDAgMSA4IDNjMCA1LjctOCAxMS04IDExeicvPjwvc3ZnPg%3D%3D)](https://pay.cloudtips.ru/p/314e7969)
[![Telegram channel — @X3aBapkaTriangle](https://img.shields.io/badge/Telegram%20channel-%40X3aBapkaTriangle-26A5E4?style=for-the-badge&labelColor=0d1a12&logo=telegram&logoColor=white)](https://t.me/X3aBapkaTriangle)

Project website: **https://portalT4.github.io/Flow-Focus/**. Project news and development notes — on the [Telegram channel](https://t.me/X3aBapkaTriangle).

## License

The code is distributed under the MIT license — see `LICENSE`. Sounds in `assets/audio` are CC0/public domain; details are in `assets/audio/CREDITS.md`.
