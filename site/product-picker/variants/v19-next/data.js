export const PRODUCTS = {
  "stocks": {
    "id": "stocks",
    "name": "Фонд «Акции российских компаний»",
    "terms": "до 30,2% годовых",
    "description": "Зарабатывайте на росте акций и дивидендах",
    "image": "./assets/stocks.png",
    "crop": null,
    "action": "Открыть инвестиционный счет",
    "actionTone": "dark"
  },
  "gold": {
    "id": "gold",
    "name": "Фонд \"Золото\"",
    "terms": "до 28% годовых",
    "description": "Добавьте в портфель реальное золото",
    "image": "./assets/income-fund.png",
    "crop": null,
    "action": "Открыть инвестиционный счет",
    "actionTone": "dark"
  },
  "currency": {
    "id": "currency",
    "name": "Фонд «Валютные облигации РФ»",
    "terms": "до 18,1% годовых",
    "description": "Получайте потенциальный доход в привязке к валюте",
    "image": "./assets/currency-bonds.png",
    "crop": null,
    "action": "Открыть инвестиционный счет",
    "actionTone": "dark"
  },
  "floating": {
    "id": "floating",
    "name": "Фонд «Облигации с переменным купоном»",
    "terms": "~ до 14,8% годовых",
    "description": "Получайте доход без постоянного контроля",
    "image": "./assets/income-fund.png",
    "crop": null,
    "action": "Открыть инвестиционный счет",
    "actionTone": "dark"
  },
  "cfa": {
    "id": "cfa",
    "name": "ЦФА от 1 до 12 мес.",
    "terms": "до 18.5% годовых",
    "description": "Выберите выпуск, который погасят к нужной дате",
    "image": "./assets/digital-assets.png",
    "crop": null,
    "action": "К покупке"
  },
  "savingsPromo": {
    "id": "savingsPromo",
    "name": "Накопительный счёт с маркет ставкой",
    "terms": "15,1% годовых",
    "description": "Копите и распоряжайтесь деньгами гибко",
    "image": "./assets/savings.png",
    "crop": {
      "left": -8.56,
      "top": -7.63,
      "size": 113.33
    },
    "action": "К открытию"
  },
  "government": {
    "id": "government",
    "name": "Фонд «Государственных облигаций»",
    "terms": "до 15,3% годовых",
    "description": "Инвестируйте консервативно без сложных решений",
    "image": "./assets/stocks.png",
    "crop": null,
    "action": "Открыть инвестиционный счет",
    "actionTone": "dark"
  },
  "alwaysPlus": {
    "id": "alwaysPlus",
    "name": "Фонд «Всегда в плюсе»",
    "terms": "до 14,6% годовых",
    "description": "Инвестируйте без лишних усилий и тревоги",
    "image": "./assets/income-fund.png",
    "crop": null,
    "action": "Открыть инвестиционный счет",
    "actionTone": "dark"
  },
  "deposit": {
    "id": "deposit",
    "name": "Вклады от 1 до 12 месяцев",
    "terms": "до 13.7% годовых",
    "description": "Копите к нужной дате на мечты и большие цели",
    "image": "./assets/deposit.png",
    "crop": null,
    "action": "К открытию"
  },
  "corporate": {
    "id": "corporate",
    "name": "Фонд «Корпоративные облигации»",
    "terms": "до 15,2% годовых",
    "description": "Вкладывайте в облигации крупных компаний России",
    "image": "./assets/corporate-bonds.png",
    "crop": null,
    "action": "Открыть инвестиционный счет",
    "actionTone": "dark"
  },
  "savingsBase": {
    "id": "savingsBase",
    "name": "Накопительный счёт",
    "terms": "до 12.7% годовых",
    "description": "Копите на свои цели гибко и в своём темпе",
    "image": "./assets/savings.png",
    "crop": {
      "left": -8.56,
      "top": -7.63,
      "size": 113.33
    },
    "action": "К открытию"
  },
  "daily": {
    "id": "daily",
    "name": "Счёт с ежедневным доходом",
    "terms": "12% годовых",
    "description": "Получайте процентный доход каждый день",
    "image": "./assets/daily.png",
    "crop": {
      "left": -3.67,
      "top": -3.9,
      "size": 106.67
    },
    "action": "К открытию"
  }
};
export const PRODUCT_MATRIX = [
 [['stocks','gold'],['currency'],['floating']],
 [['cfa'],['savingsPromo','government'],['alwaysPlus']],
 [['deposit'],['corporate','savingsBase'],['daily']]
];

