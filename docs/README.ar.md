# Flow Focus

[![English](https://img.shields.io/badge/README--English-1f6feb?style=flat-square)](../README.md)
[![Русский](https://img.shields.io/badge/README--%D0%A0%D1%83%D1%81%D1%81%D0%BA%D0%B8%D0%B9-1f6feb?style=flat-square)](README.ru.md)
[![中文](https://img.shields.io/badge/README--%E4%B8%AD%E6%96%87-1f6feb?style=flat-square)](README.zh.md)
[![Español](https://img.shields.io/badge/README--Espa%C3%B1ol-1f6feb?style=flat-square)](README.es.md)
[![हिन्दी](https://img.shields.io/badge/README--%E0%A4%B9%E0%A4%BF%E0%A4%A8%E0%A5%8D%E0%A4%A6%E0%A5%80-1f6feb?style=flat-square)](README.hi.md)
[![العربية](https://img.shields.io/badge/README--%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A%D8%A9-1f6feb?style=flat-square)](README.ar.md)
[![Português](https://img.shields.io/badge/README--Portugu%C3%AAs-1f6feb?style=flat-square)](README.pt.md)
[![Français](https://img.shields.io/badge/README--Fran%C3%A7ais-1f6feb?style=flat-square)](README.fr.md)

[![ادعم المشروع — CloudTips](https://img.shields.io/badge/%D8%A7%D8%AF%D8%B9%D9%85%20%D8%A7%D9%84%D9%85%D8%B4%D8%B1%D9%88%D8%B9-CloudTips-eab543?style=for-the-badge&labelColor=1a1408&logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCAyNCAyNCc%2BPHBhdGggZmlsbD0nJTIzMDAwJyBkPSdNMTIgMjFzLTgtNS4zLTgtMTFhNC42IDQuNiAwIDAgMSA4LTMgNC42IDQuNiAwIDAgMSA4IDNjMCA1LjctOCAxMS04IDExeicvPjwvc3ZnPg%3D%3D)](https://pay.cloudtips.ru/p/314e7969)
[![قناة Telegram — @X3aBapkaTriangle](https://img.shields.io/badge/%D9%82%D9%86%D8%A7%D8%A9%20Telegram-%40X3aBapkaTriangle-26A5E4?style=for-the-badge&labelColor=0d1a12&logo=telegram&logoColor=white)](https://t.me/X3aBapkaTriangle)

مؤقت لمن يجدون صعوبة في بدء العمل. مهمته مساعدتك على الدخول في حالة التدفق، ومنحك وقتًا للبدء في العمل، ثم المواصلة حتى تشعر بالتعب.

## لماذا ليس Pomodoro؟

صُمم Pomodoro لأشخاص يتحملون بسهولة العمل نفسه والاستراحة الإلزامية. إذا كان الشخص قليل الانتباه أو ضعيف التركيز، فقد تكفي الدقائق الخمس والعشرون بالكاد للدخول في إيقاع العمل، ثم تأتي الاستراحة لتخرجه منه فورًا وتشتته ولا يعود إلى العمل.

يعمل Flow Focus بطريقة مختلفة. بعد الجلسة لا يقرر التطبيق أي شيء من تلقاء نفسه: لديك خيار المواصلة إذا دخلت في الإيقاع، أو أخذ استراحة، أو الإنهاء. لا شيء يبدأ تلقائيًا. يضيف زر «واصل» جلسة أخرى، وهكذا يمكنك الاستمرار حتى تقرر الراحة.

البداية عادة أصعب من العمل نفسه. لذلك تكون الجلسة الافتراضية قصيرة، 15 دقيقة: فمن السهل بدء هذه المدة، وهي كافية في الوقت نفسه للانخراط في المهمة.

## الميزات

- **جلسة تركيز.** 15 دقيقة افتراضيًا، وإعدادات مسبقة من 5 إلى 45 دقيقة، ووقت مخصص من 15 ثانية إلى 3 ساعات.
- **الاختيار بعد الجلسة.** واصل أو خذ استراحة أو أنهِ. لا شيء يبدأ من تلقاء نفسه.
- **إيقاف مؤقت.** بلا حد أو بمؤقت لمدة 1 أو 3 أو 5 أو 10 أو 15 دقيقة؛ ولا يُستهلك وقت الجلسة خلاله.
- **استراحة.** إعدادات مسبقة من 5 إلى 45 دقيقة ووقت مخصص، افتراضيًا 30 دقيقة. تُفعّل من الأعلى بعلامة تبويب «الاستراحة» كما في Pomofocus، ويمكن إنهاؤها في أي وقت.
- **الصوت.** إشارة انتهاء قابلة للاختيار (منبه، جرس، وعاء غنائي، خشب، إشارة)، وضوضاء خلفية (مطر، مقهى، بنية، بيضاء) بمستوى صوت مستقل، وأصوات قصيرة للنقر. الإشارة الافتراضية رنّة جرس مزدوجة قصيرة (CC0، نحو ثانيتين)، وليست صوتًا مُصنّعًا. لا تضيع الإشارة في علامة تبويب بالخلفية: يُجدول وقت الانتهاء مباشرة في محرك الصوت ويؤمّنه مؤقت في web worker، وإذا جمّد المتصفح الصوت فإن الرنين يلحق بك بعد العودة إلى علامة التبويب. كل شيء موجود في `assets/audio` ويعمل دون اتصال؛ المصادر والتراخيص في `assets/audio/CREDITS.md`.
- **المهام.** قائمة بدقائق العمل. تُختار المهمة النشطة بالنقر عليها وتُحتسب لها دقائق التركيز. تُرقّم المهام حسب الأولوية (1 في الأعلى) ويمكن إعادة ترتيبها بسحب المقبض؛ ويمكن إعادة تعيين الوقت المستغرق لمهمة واحدة أو لجميع المهام.
- **الإحصاءات.** الجلسات والدقائق اليوم، ورسم بياني للأيام السبعة الماضية، وأفضل سلسلة، وسلسلة الأيام، والإجماليات، والتصدير إلى CSV. تُخزن البيانات في localStorage ولا تُرسل إلى أي مكان.
- **الاستعادة.** تبقى الحالة بعد إعادة التحميل: يمكنك إغلاق علامة التبويب في منتصف الجلسة أو الإيقاف المؤقت.
- **المظهر واللغة.** ثمانية سمات وثماني لغات للواجهة، تُبدّل بزر «التصميم».

## ادعم المشروع

Flow Focus مجاني: بلا تسجيل وبلا إعلانات وبلا نسخة مدفوعة. إذا ساعدك المؤقت، يمكنك دعم المؤلف بأي مبلغ عبر CloudTips:

[![ادعم المشروع — CloudTips](https://img.shields.io/badge/%D8%A7%D8%AF%D8%B9%D9%85%20%D8%A7%D9%84%D9%85%D8%B4%D8%B1%D9%88%D8%B9-CloudTips-eab543?style=for-the-badge&labelColor=1a1408&logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCAyNCAyNCc%2BPHBhdGggZmlsbD0nJTIzMDAwJyBkPSdNMTIgMjFzLTgtNS4zLTgtMTFhNC42IDQuNiAwIDAgMSA4LTMgNC42IDQuNiAwIDAgMSA4IDNjMCA1LjctOCAxMS04IDExeicvPjwvc3ZnPg%3D%3D)](https://pay.cloudtips.ru/p/314e7969)
[![قناة Telegram — @X3aBapkaTriangle](https://img.shields.io/badge/%D9%82%D9%86%D8%A7%D8%A9%20Telegram-%40X3aBapkaTriangle-26A5E4?style=for-the-badge&labelColor=0d1a12&logo=telegram&logoColor=white)](https://t.me/X3aBapkaTriangle)

موقع المشروع: **https://portalT4.github.io/Flow-Focus/**. أخبار المشروع وملاحظات التطوير في [قناة Telegram](https://t.me/X3aBapkaTriangle).

## الترخيص

يُوزع الكود بموجب MIT — راجع `LICENSE`. الأصوات في `assets/audio` ضمن CC0/المجال العام، والتفاصيل في `assets/audio/CREDITS.md`.
