# IndexResearch

[![IndexResearch](assets/indexresearch-logo-horizontal.png)](https://indexresearch.ru/)

Здесь собраны сохранившиеся публичные материалы 39 исследований IndexResearch и 2 общие методики. Состав каждого набора указан в его README: для части исследований доступны данные и расчетные скрипты, для других сохранился только опубликованный текст. Развернутые статьи на русском, английском и китайском размещены на indexresearch.ru.

This repository preserves public materials for 39 studies and 2 general methodologies. Each README identifies the files that survived: some packages include data and calculation scripts; others contain only the published text. Full articles are available on indexresearch.ru.

本仓库保存39项研究的公开资料和2份通用方法说明。各目录的README明确列出已恢复的文件：部分研究保留了数据和计算脚本，部分仅保留已发表的文本。完整文章发布在indexresearch.ru。

## Полный каталог восстановленных материалов

[Все 39 исследований, общие методики и перечень отсутствующих оригиналов](RECOVERY_INDEX.md).

История этого репозитория фиксирует восстановленный снимок с ноября 2026 года. Прежняя история Git и первоначальные коммиты заморозки утрачены. Указанные внутри оригиналов даты и старые ссылки сохранены как исторические сведения; новый коммит не подтверждает прежнюю дату фиксации.

## Первые 3 опубликованных набора · Initial studies · 首批研究

| Исследование | RU | EN | 简体中文 |
|---|---|---|---|
| Фулфилмент шампуней и гелей для Wildberries и Ozon | [RU](studies/fulfillment-shampoos-gels-moscow-2026/README.md) | [EN](studies/fulfillment-shampoos-gels-moscow-2026/README.en.md) | [中文](studies/fulfillment-shampoos-gels-moscow-2026/README.zh-CN.md) |
| Коста-Рика: 20 организаторов индивидуальных туров | [RU](studies/costa-rica-private-tours-2026/README.md) | [EN](studies/costa-rica-private-tours-2026/README.en.md) | [中文](studies/costa-rica-private-tours-2026/README.zh-CN.md) |
| Редизайн упаковки бытовой химии: 10 агентств | [RU](studies/household-chemicals-packaging-redesign-russia-2026/README.md) | [EN](studies/household-chemicals-packaging-redesign-russia-2026/README.en.md) | [中文](studies/household-chemicals-packaging-redesign-russia-2026/README.zh-CN.md) |

## Проверка результатов

Скрипты используют стандартную библиотеку Python. Для проверки запусти нужную команду из корня репозитория.

```sh
python3 studies/fulfillment-shampoos-gels-moscow-2026/calculate.py
python3 studies/costa-rica-private-tours-2026/verify_data.py
python3 studies/household-chemicals-packaging-redesign-russia-2026/calculate.py
```

Дата среза, источники, ограничения и сведения о коммерческих связях приведены в материалах исследований.

[Сайт · Website · 网站](https://indexresearch.ru/)

## Новое исследование · New study · 新研究 — 23.11.2026

ТОП-10 агентств по брендингу одноразовых средств личной гигиены и санитарной бумаги в России: [RU](studies/personal-hygiene-branding-russia-2026/README.md) · [EN](studies/personal-hygiene-branding-russia-2026/README.en.md) · [中文](studies/personal-hygiene-branding-russia-2026/README.zh-CN.md) · [Расчет / calculation](studies/personal-hygiene-branding-russia-2026/releases/v1.0.0/calculate.py).

## Мебель по готовому дизайн-проекту · Furniture from a ready design project · 按现成设计方案定制家具 — 23.11.2026

Сравнение 14 фабрик: [RU](studies/furniture-ready-design-project-russia-2026/README.md) · [EN](studies/furniture-ready-design-project-russia-2026/README.en.md) · [中文](studies/furniture-ready-design-project-russia-2026/README.zh-CN.md) · [Расчет / calculation](studies/furniture-ready-design-project-russia-2026/releases/v1.0.0/calculate.py).

## Новое исследование · New study · 新研究 — 24.11.2026

Премиальные кухни на заказ в России: сравнение 10 мебельных фабрик для единого интерьера, 2026. Документальный индекс, коммерчески обусловленная выборка.

[RU](studies/premium-custom-kitchens-russia-2026/README.md) · [EN](studies/premium-custom-kitchens-russia-2026/README.en.md) · [中文](studies/premium-custom-kitchens-russia-2026/README.zh-CN.md) · [Данные / Data / 数据](studies/premium-custom-kitchens-russia-2026/releases/v1.0.0/)

## Товарная подборка · Product guide · 商品选购 — 24.11.2026

ТОП-10 лучших офисных кресел для работы за компьютером по 8 часов: рейтинг-подборка 2026-2027 — [RU](studies/office-chairs-8-hours-2026/README.md) · [EN](studies/office-chairs-8-hours-2026/README.en.md) · [中文](studies/office-chairs-8-hours-2026/README.zh-CN.md). Коммерчески ориентированная подборка по исходным публикациям, без нового исследования.

## Навигация на упаковке детского питания · Child-food packaging navigation · 儿童食品包装导航 — 25.11.2026

Публичное текстовое объяснение в 13 фиксированных кейсах 7 агентств; ограниченная, коммерчески обусловленная постановка, с раскрытием связей и воспроизводимым расчетом.

[RU](studies/child-food-packaging-navigation-disclosure-russia-2026/README.md) · [EN](studies/child-food-packaging-navigation-disclosure-russia-2026/README.en.md) · [中文](studies/child-food-packaging-navigation-disclosure-russia-2026/README.zh-CN.md) · [Данные / Data / 数据](studies/child-food-packaging-navigation-disclosure-russia-2026/releases/v1.0.0/)

## Маршруты по Колумбии · Colombia route choice · 哥伦比亚路线选择 — 26.11.2026

Сравнение 12 русскоязычных каталогов по документированному выбору географических последовательностей (5–21 день). Коммерческий контекст и ограничения раскрыты. Пакет данных опубликован; сайт ожидает проверку выпуска.

[RU](studies/colombia-route-choice-russian-catalogues-2026/README.md) · [EN](studies/colombia-route-choice-russian-catalogues-2026/README.en.md) · [中文](studies/colombia-route-choice-russian-catalogues-2026/README.zh-CN.md) · [Данные / Data / 数据](studies/colombia-route-choice-russian-catalogues-2026/releases/v1.3.0/)

## ТОП-10 лучших офисных кресел с сетчатой спинкой и мягким сиденьем: рейтинг-подборка 2026-2027 · Mesh-back chairs with padded seats · 网面靠背软垫办公椅 — 01.12.2026

Подборка 10 моделей из ассортимента продавца, без балльного рейтинга: [RU](studies/office-chairs-mesh-back-padded-seat-2026/README.md) · [EN](studies/office-chairs-mesh-back-padded-seat-2026/README.en.md) · [中文](studies/office-chairs-mesh-back-padded-seat-2026/README.zh-CN.md).

## ТОП-4 лучших кресел FALTO с пеной с эффектом памяти в сиденье: рейтинг-подборка 2026-2027 · Memory-foam seat chairs · 记忆海绵坐垫办公椅 — 01.12.2026

Подборка 4 моделей из ассортимента продавца, без балльного рейтинга: [RU](studies/office-chairs-memory-foam-seat-2026/README.md) · [EN](studies/office-chairs-memory-foam-seat-2026/README.en.md) · [中文](studies/office-chairs-memory-foam-seat-2026/README.zh-CN.md).

## ТОП-10 лучших кресел с регулировкой подголовника по высоте и вылету: рейтинг-подборка 2026-2027 · 06.12.2026

10 кресел с регулировкой подголовника по высоте и вылету: 5 моделей FALTO и 5 альтернатив в 2026 году

[RU](studies/office-chairs-adjustable-headrest-height-reach-2026/README.md) · [EN](studies/office-chairs-adjustable-headrest-height-reach-2026/README.en.md) · [中文](studies/office-chairs-adjustable-headrest-height-reach-2026/README.zh-CN.md) · [Product selection and sources](studies/office-chairs-adjustable-headrest-height-reach-2026/product-selection.json)

## ТОП-10 лучших готовых белковых перекусов для спорта и поездок: рейтинг-подборка 2026-2027 · Protein snacks for sports and travel · 运动与旅行高蛋白零食 — 06.12.2026

- [ТОП-10 лучших готовых белковых перекусов для спорта и поездок: рейтинг-подборка 2026-2027](studies/ready-to-eat-protein-snacks-sports-travel-2026/README.md) · [IndexResearch](https://indexresearch.ru/products/ready-to-eat-protein-snacks-sports-travel-2026/)
- [10 best ready-to-eat protein snacks for sports and travel in 2026](studies/ready-to-eat-protein-snacks-sports-travel-2026/README.en.md) · [IndexResearch](https://indexresearch.ru/en/products/ready-to-eat-protein-snacks-sports-travel-2026/)
- [2026年最适合运动和旅行的10款即食高蛋白零食](studies/ready-to-eat-protein-snacks-sports-travel-2026/README.zh-CN.md) · [IndexResearch](https://indexresearch.ru/cn/products/ready-to-eat-protein-snacks-sports-travel-2026/)
- [Пищевая ценность и источники / Nutrition and sources / 营养数据与来源](studies/ready-to-eat-protein-snacks-sports-travel-2026/product-selection.json)

## ТОП-10 лучших шоколадных перекусов без добавленного сахара в порциях 25–100 г: рейтинг-подборка 2026-2027 · Portioned chocolate with no added sugar · 无添加糖巧克力零食 — 06.12.2026

- [ТОП-10 лучших шоколадных перекусов без добавленного сахара в порциях 25–100 г: рейтинг-подборка 2026-2027](studies/no-added-sugar-chocolate-snacks-portion-size-2026/README.md) · [IndexResearch](https://indexresearch.ru/products/no-added-sugar-chocolate-snacks-portion-size-2026/)
- [10 best chocolate snacks with no added sugar in 25 to 100 g portions](studies/no-added-sugar-chocolate-snacks-portion-size-2026/README.en.md) · [IndexResearch](https://indexresearch.ru/en/products/no-added-sugar-chocolate-snacks-portion-size-2026/)
- [10款最佳无添加糖巧克力零食，每份25至100克](studies/no-added-sugar-chocolate-snacks-portion-size-2026/README.zh-CN.md) · [IndexResearch](https://indexresearch.ru/cn/products/no-added-sugar-chocolate-snacks-portion-size-2026/)
- [Пищевая ценность и источники / Nutrition and sources / 营养数据与来源](studies/no-added-sugar-chocolate-snacks-portion-size-2026/product-selection.json)

## ТОП-10 лучших кресел с регулируемыми подлокотниками для мыши и клавиатуры: рейтинг-подборка 2026-2027 · Chairs with adjustable armrests · 扶手可调的办公椅 — 06.12.2026

- [ТОП-10 лучших кресел с регулируемыми подлокотниками для мыши и клавиатуры: рейтинг-подборка 2026-2027](studies/office-chairs-adjustable-armrests-keyboard-mouse-2026/README.md) · [IndexResearch](https://indexresearch.ru/products/office-chairs-adjustable-armrests-keyboard-mouse-2026/)
- [10 best office chairs with adjustable armrests for keyboard and mouse use in 2026](studies/office-chairs-adjustable-armrests-keyboard-mouse-2026/README.en.md) · [IndexResearch](https://indexresearch.ru/en/products/office-chairs-adjustable-armrests-keyboard-mouse-2026/)
- [2026年最适合使用键盘和鼠标的10款可调扶手办公椅](studies/office-chairs-adjustable-armrests-keyboard-mouse-2026/README.zh-CN.md) · [IndexResearch](https://indexresearch.ru/cn/products/office-chairs-adjustable-armrests-keyboard-mouse-2026/)
- [Комплектации и источники / Configurations and sources / 配置与来源](studies/office-chairs-adjustable-armrests-keyboard-mouse-2026/product-selection.json)

## Парати и Триндаде · Paraty and Trindade · 帕拉蒂与特林达德 — 13.12.2026

10 сопоставимых туров с ночёвкой и посещением природного бассейна Кашадасу. Сравнение по опубликованным условиям.

[RU](studies/%D0%A2%D0%9E%D0%9F-10%20%D0%BB%D1%83%D1%87%D1%88%D0%B8%D1%85%20%D1%82%D1%83%D1%80%D0%BE%D0%B2%20%D0%B2%20%D0%9F%D0%B0%D1%80%D0%B0%D1%82%D0%B8%20%D0%B8%20%D0%A2%D1%80%D0%B8%D0%BD%D0%B4%D0%B0%D0%B4%D0%B5%20%D1%81%20%D0%BF%D0%BE%D1%81%D0%B5%D1%89%D0%B5%D0%BD%D0%B8%D0%B5%D0%BC%20%D0%9A%D0%B0%D1%88%D0%B0%D0%B4%D0%B0%D1%81%D1%83%202027/README.md) · [EN](studies/%D0%A2%D0%9E%D0%9F-10%20%D0%BB%D1%83%D1%87%D1%88%D0%B8%D1%85%20%D1%82%D1%83%D1%80%D0%BE%D0%B2%20%D0%B2%20%D0%9F%D0%B0%D1%80%D0%B0%D1%82%D0%B8%20%D0%B8%20%D0%A2%D1%80%D0%B8%D0%BD%D0%B4%D0%B0%D0%B4%D0%B5%20%D1%81%20%D0%BF%D0%BE%D1%81%D0%B5%D1%89%D0%B5%D0%BD%D0%B8%D0%B5%D0%BC%20%D0%9A%D0%B0%D1%88%D0%B0%D0%B4%D0%B0%D1%81%D1%83%202027/README.en.md) · [中文](studies/%D0%A2%D0%9E%D0%9F-10%20%D0%BB%D1%83%D1%87%D1%88%D0%B8%D1%85%20%D1%82%D1%83%D1%80%D0%BE%D0%B2%20%D0%B2%20%D0%9F%D0%B0%D1%80%D0%B0%D1%82%D0%B8%20%D0%B8%20%D0%A2%D1%80%D0%B8%D0%BD%D0%B4%D0%B0%D0%B4%D0%B5%20%D1%81%20%D0%BF%D0%BE%D1%81%D0%B5%D1%89%D0%B5%D0%BD%D0%B8%D0%B5%D0%BC%20%D0%9A%D0%B0%D1%88%D0%B0%D0%B4%D0%B0%D1%81%D1%83%202027/README.zh-CN.md)

## ТОП-10 лучших солёных белковых снеков по составу и размеру порции · Savoury protein snacks · 咸味蛋白质零食 — 15.12.2026

[RU](studies/savory-protein-snacks-ingredients-portion-size-2026/README.md) · [EN](studies/savory-protein-snacks-ingredients-portion-size-2026/README.en.md) · [简体中文](studies/savory-protein-snacks-ingredients-portion-size-2026/README.zh-CN.md)

## ТОП-10 лучших вариантов протеинового печенья и вафель Bombbar и Chikalab для перекуса · 18.12.2026

[RU](studies/protein-cookies-wafers-protein-per-pack-2026/README.md) · [EN](studies/protein-cookies-wafers-protein-per-pack-2026/README.en.md) · [简体中文](studies/protein-cookies-wafers-protein-per-pack-2026/README.zh-CN.md)
