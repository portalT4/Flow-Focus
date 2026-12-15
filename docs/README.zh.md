# Flow Focus

[![English](https://img.shields.io/badge/README--English-1f6feb?style=flat-square)](../README.md)
[![Русский](https://img.shields.io/badge/README--%D0%A0%D1%83%D1%81%D1%81%D0%BA%D0%B8%D0%B9-1f6feb?style=flat-square)](README.ru.md)
[![中文](https://img.shields.io/badge/README--%E4%B8%AD%E6%96%87-1f6feb?style=flat-square)](README.zh.md)
[![Español](https://img.shields.io/badge/README--Espa%C3%B1ol-1f6feb?style=flat-square)](README.es.md)
[![हिन्दी](https://img.shields.io/badge/README--%E0%A4%B9%E0%A4%BF%E0%A4%A8%E0%A5%8D%E0%A4%A6%E0%A5%80-1f6feb?style=flat-square)](README.hi.md)
[![العربية](https://img.shields.io/badge/README--%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A%D8%A9-1f6feb?style=flat-square)](README.ar.md)
[![Português](https://img.shields.io/badge/README--Portugu%C3%AAs-1f6feb?style=flat-square)](README.pt.md)
[![Français](https://img.shields.io/badge/README--Fran%C3%A7ais-1f6feb?style=flat-square)](README.fr.md)

[![支持项目 — CloudTips](https://img.shields.io/badge/%E6%94%AF%E6%8C%81%E9%A1%B9%E7%9B%AE-CloudTips-eab543?style=for-the-badge&labelColor=1a1408&logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCAyNCAyNCc%2BPHBhdGggZmlsbD0nJTIzMDAwJyBkPSdNMTIgMjFzLTgtNS4zLTgtMTFhNC42IDQuNiAwIDAgMSA4LTMgNC42IDQuNiAwIDAgMSA4IDNjMCA1LjctOCAxMS04IDExeicvPjwvc3ZnPg%3D%3D)](https://pay.cloudtips.ru/p/314e7969)
[![Telegram 频道 — @X3aBapkaTriangle](https://img.shields.io/badge/Telegram%20%E9%A2%91%E9%81%93-%40X3aBapkaTriangle-26A5E4?style=for-the-badge&labelColor=0d1a12&logo=telegram&logoColor=white)](https://t.me/X3aBapkaTriangle)

这款计时器适合难以开始工作的人。它的目的是帮助你进入心流状态，给你一段启动时间来开始工作，之后一直继续，直到你感到疲倦。

## 为什么不用番茄工作法？

番茄工作法适合能轻松应对工作本身和强制休息的人。如果一个人容易分心或注意力较弱，25 分钟可能才刚刚进入工作节奏，而休息会立刻打断状态、让人分心，之后就再也无法回到工作中。

Flow Focus 的方式不同。每次结束后，应用不会替你做决定：你可以选择继续——如果已经进入节奏，也可以休息或结束。没有任何环节会自动开始。“继续”会再增加一次专注，如此一直进行，直到你决定休息。

开始通常比工作本身更难。因此默认时长较短，为 15 分钟：这样的时长容易开始，也足以让你投入任务。

## 功能

- **专注时段。** 默认 15 分钟，预设从 5 到 45 分钟，自定义时间从 15 秒到 3 小时。
- **结束后的选择。** 继续、休息或结束。不会自行启动任何环节。
- **暂停。** 不限时，或设置 1、3、5、10、15 分钟的计时；暂停期间不会消耗专注时间。
- **休息。** 预设从 5 到 45 分钟，也可自定义，默认 30 分钟。像 Pomofocus 一样，通过顶部的“休息”标签开启；随时可以结束。
- **声音。** 可选结束提示音（闹钟、钟声、颂钵、木块、提示音）、带独立音量的背景噪声（雨声、咖啡馆、棕噪声、白噪声），以及简短的点击音。默认信号是简短的双响钟声（CC0，约 2 秒），而非合成音。在后台标签页中提示音也不会丢失：结束时间直接交给音频引擎调度，并由 Web Worker 中的计时器备份；如果浏览器冻结了声音，返回标签页后会补播。所有文件都位于 `assets/audio`，可离线播放；来源和许可证见 `assets/audio/CREDITS.md`。
- **任务。** 带有工作分钟数的任务列表。点击选择当前任务，专注分钟数会计入其中。 任务按优先级编号（最上方为 1），可拖动手柄上下移动；已花费的时间可以单独或全部重置。
- **统计。** 今日次数和分钟数、最近七天的图表、最佳心流链、连续天数、总计和 CSV 导出。数据保存在 localStorage 中，不会发送到任何地方。
- **恢复。** 状态可跨刷新保留：可以在专注或暂停中途关闭标签页。
- **外观与语言。** 八套主题和八种界面语言，通过“设计”按钮切换。

## 支持项目

Flow Focus 免费：无需注册、没有广告，也没有付费版本。如果这款计时器对你有帮助，可以通过 CloudTips 以任意金额支持作者：

[![支持项目 — CloudTips](https://img.shields.io/badge/%E6%94%AF%E6%8C%81%E9%A1%B9%E7%9B%AE-CloudTips-eab543?style=for-the-badge&labelColor=1a1408&logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCAyNCAyNCc%2BPHBhdGggZmlsbD0nJTIzMDAwJyBkPSdNMTIgMjFzLTgtNS4zLTgtMTFhNC42IDQuNiAwIDAgMSA4LTMgNC42IDQuNiAwIDAgMSA4IDNjMCA1LjctOCAxMS04IDExeicvPjwvc3ZnPg%3D%3D)](https://pay.cloudtips.ru/p/314e7969)
[![Telegram 频道 — @X3aBapkaTriangle](https://img.shields.io/badge/Telegram%20%E9%A2%91%E9%81%93-%40X3aBapkaTriangle-26A5E4?style=for-the-badge&labelColor=0d1a12&logo=telegram&logoColor=white)](https://t.me/X3aBapkaTriangle)

项目网站：**https://portalT4.github.io/Flow-Focus/**。项目新闻和开发笔记见 [Telegram 频道](https://t.me/X3aBapkaTriangle)。

## 许可证

代码按 MIT 许可证分发——见 `LICENSE`。`assets/audio` 中的声音采用 CC0/公有领域许可，详情见 `assets/audio/CREDITS.md`。
