/**
 * Help content — the „Twój system w 10 minut” wizard (`app/kalkulatory/twoj-system`, analysis 04.11.2026 point 3). Ranges come from the
 * engines the wizard chains (`dobor-pojemnosci`, `dobor-mocy-falownika`, `napiecie-systemowe`, `dobor-przekroju-kabla`); where the repo has no
 * source the range says so (Directive #1: nothing is guessed).
 */
import type { Tlumaczenie } from "./typy"

export const pl = {
  "twoj-system": {
    migawka: {
      oCoChodzi:
        "Jeden przepływ od „ile prądu zużywam” do jednej strony werdyktu: napięcie systemu, magazyn energii, falownik, panele, bezpiecznik i kabel główny DC. Cztery krótkie kroki, na końcu strona do wydruku albo zapisu jako PDF dla instalatora.",
      jakDziala:
        "Kreator niczego nie liczy po swojemu — każdą liczbę daje silnik osobnego ekranu: pojemność baterii z „Doboru pojemności baterii”, moc falownika z „Doboru mocy falownika”, napięcie z „Doradcy napięcia systemowego”, bezpiecznik z „Doboru bezpieczników i rozłączników”, kabel z „Doboru przekroju kabla”. Jedyny wzór kreatora to liczba paneli: potrzebna energia dobowa podzielona przez uzysk jednego kWp w miesiącu projektowym. Kabel jest dobrany na prąd najmniejszego bezpiecznika, żeby wytrzymał to, co ten bezpiecznik przepuści.",
      poCo:
        "Na 280 osobnych kalkulatorów nowa osoba nie wie, od czego zacząć. Tu dostaje spójny wstępny dobór, w którym wszystkie liczby wynikają z tych samych danych, i listę ekranów, które sprawdzają to, czego kreator nie widzi (napięcie stringów zimą, zdolność wyłączania bezpiecznika). To dobór wstępny, nie projekt wykonawczy.",
      fizyka:
        "C = E·d / (η·DoD); P_falownika = P_szczyt / w; I_DC = P_falownika / (U·η); bezpiecznik ≥ 1,25 · I_DC; P_PV = (E/η · (1 + zapas)) / uzysk. Pojemność C to pojemność znamionowa (tabliczkowa): energia użyteczna to C · DoD.",
    },
    pola: {
      zapotrzebowanie: {
        nazwa: "Zużycie energii na dobę [kWh]",
        cel: "Ile energii zużywają odbiorniki w ciągu doby. Od tego zależy pojemność magazynu i moc paneli. Projektuj pod miesiąc o największym zużyciu.",
        gdzie: "Lista odbiorników („Zużycie per urządzenie”, przycisk wstawia sumę), rachunek za prąd (zużycie miesięczne ÷ liczba dni) albo licznik.",
        zakres: "Większe od 0, do 1000 kWh/dobę (górna granica wyłapuje wpisanie Wh zamiast kWh).",
      },
      mocSzczytowa: {
        nazwa: "Moc szczytowa odbiorników [W]",
        cel: "Suma mocy odbiorników, które mogą pracować jednocześnie. Na jej podstawie kreator dobiera falownik i zaleca napięcie systemu.",
        gdzie: "Tabliczki znamionowe odbiorników. Przycisk pod polem wstawia sumę mocy całej listy odbiorników, czyli założenie, że wszystko działa naraz — ostrożne, więc zwykle trzeba je zmniejszyć.",
        zakres: "Większe od 0, do 200 000 W.",
      },
      dniAutonomii: {
        nazwa: "Dni autonomii",
        cel: "Ile kolejnych dni system ma zasilać odbiorniki wyłącznie z baterii, bez słońca i bez agregatu. Pojemność magazynu rośnie proporcjonalnie do tej liczby.",
        gdzie: "Twoja decyzja; ekran „Dni autonomii” w Module 2 pomaga ją przemyśleć.",
        zakres: "Większe od 0, do 30 dni.",
      },
      dod: {
        nazwa: "Głębokość rozładowania DoD [%]",
        cel: "Jaką część pojemności znamionowej baterii wolno zużyć. Bateria nigdy nie jest rozładowywana do zera — im większy DoD, tym mniejszy (i tańszy) magazyn, ale krótsze życie baterii.",
        gdzie: "Karta katalogowa baterii lub zalecenie producenta BMS.",
        zakres: "1–100%. Dla LiFePO4 źródło aplikacji podaje typowo {dodMin}–{dodMax}% — to podpowiedź, nie wymuszony limit.",
      },
      sprawnosc: {
        nazwa: "Sprawność falownika [%]",
        cel: "Jaka część energii z baterii dociera do odbiorników. Reszta zamienia się w ciepło w falowniku, więc magazyn i panele muszą ją dodatkowo pokryć.",
        gdzie: "Karta katalogowa falownika.",
        zakres: "1–100%. Ekran „Dobór pojemności baterii” sugeruje {sprawnosc}% (wartość edytowalna).",
      },
      jednoczesnosc: {
        nazwa: "Współczynnik jednoczesności",
        cel: "Falownik dobieramy tak, żeby szczyt odbiorników zajmował najwyżej ten ułamek jego mocy ciągłej. To margines na rozruchy silników (lodówka, pompa).",
        gdzie: "Ekran „Dobór mocy falownika” — te same ustawienia.",
        zakres: "Od 0 do 1; źródło ekranu falownika podaje {wsp}.",
      },
      napiecie: {
        nazwa: "Napięcie systemu [V]",
        cel: "Napięcie baterii i obwodu DC: 12, 24 albo 48 V. Im wyższe, tym mniejszy prąd przy tej samej mocy, więc cieńsze kable i mniejsze straty.",
        gdzie: "Domyślnie zalecenie doradcy napięcia systemowego: poniżej {prog12} W szczytu 12 V, powyżej {prog48} W 48 V, pomiędzy 24 V. Możesz wybrać inne, jeśli np. kupujesz gotowy falownik na konkretne napięcie.",
        zakres: "12, 24 albo 48 V.",
      },
      uzysk: {
        nazwa: "Uzysk 1 kWp paneli w miesiącu projektowym [kWh/kWp/dobę]",
        cel: "Ile energii daje 1 kWp paneli w ciągu doby w miesiącu, pod który projektujesz, z już uwzględnionymi stratami instalacji (PR). Od niego zależy liczba paneli.",
        gdzie: "Kalkulator PVGIS dla Twojej lokalizacji, kąta i azymutu, oferta instalatora albo własny pomiar. Dla całorocznego zasilania wpisz wartość najsłabszego miesiąca (zwykle grudnia). Kreator niczego tu nie podpowiada: wartość zależy od miejsca, kąta i miesiąca.",
        zakres: "Większe od 0, do 10 kWh/kWp/dobę (górna granica wyłapuje pomyłkę jednostek).",
      },
      zapas: {
        nazwa: "Zapas mocy PV [%]",
        cel: "Dodatkowa moc paneli ponad bieżące zużycie. Z tej nadwyżki bateria doładowuje się po dniach bez słońca; przy 0% panele pokrywają tylko bieżące zużycie i bateria nie wraca do pełna.",
        gdzie: "Twoja decyzja projektowa. Wynik pokazuje, ile dób trwa doładowanie po wyczerpaniu dni autonomii przy wybranym zapasie.",
        zakres: "0–500%. To decyzja, nie stała fizyczna — źródło w repozytorium nie podaje wartości zalecanej.",
      },
      mocPanelu: {
        nazwa: "Moc jednego panelu [Wp]",
        cel: "Moc szczytowa (STC) pojedynczego panelu. Liczba paneli to zaokrąglona w górę potrzebna moc podzielona przez nią.",
        gdzie: "Tabliczka znamionowa lub karta katalogowa panelu.",
        zakres: "Większe od 0, do 1500 Wp.",
      },
      dlugoscTrasy: {
        nazwa: "Długość kabla głównego DC [m]",
        cel: "Odległość baterii od falownika w jedną stronę. Kreator liczy pętlę tam i z powrotem; im dłuższa trasa, tym grubszy kabel przy tym samym dopuszczalnym spadku napięcia.",
        gdzie: "Pomiar planowanej trasy kabla (z zakrętami), nie odległość w linii prostej.",
        zakres: "Większe od 0, do 500 m.",
      },
      temperatura: {
        nazwa: "Temperatura otoczenia kabla [°C]",
        cel: "Najwyższa temperatura powietrza (albo gruntu) wokół kabla. Gorąco obniża prąd, który kabel wolno obciążyć.",
        gdzie: "Najwyższa spodziewana temperatura w miejscu prowadzenia kabla (np. poddasze latem), nie średnia roczna.",
        zakres: "Tablica normy użyta w silniku kabla obejmuje 10–60 °C; poza tym zakresem kabel nie jest dobierany.",
      },
      material: {
        nazwa: "Materiał przewodnika",
        cel: "Miedź ma mniejszą rezystywność niż aluminium, więc przy tym samym prądzie wystarcza cieńszy kabel.",
        gdzie: "Rodzaj kabla, który kupujesz.",
        zakres: "Miedź (Cu) albo aluminium (Al).",
      },
      ulozenie: {
        nazwa: "Sposób ułożenia kabla",
        cel: "Od sposobu ułożenia zależy chłodzenie kabla, a przez to dopuszczalny prąd.",
        gdzie: "Twoja trasa: swobodnie na ścianie, w peszlu, w ziemi albo w wiązce z innymi kablami.",
        zakres: "Cztery sposoby z „Doboru przekroju kabla”.",
      },
      spadek: {
        nazwa: "Dopuszczalny spadek napięcia [%]",
        cel: "Ile procent napięcia może zgubić się na kablu. Mniejszy spadek wymaga grubszego kabla. Przy niskim napięciu systemu straty rosną szybko.",
        gdzie: "Wymaganie producenta falownika albo wartość domyślna ekranu doboru kabla.",
        zakres: "Większe od 0, do 20%. Domyślnie {spadek}% dla obwodów DC.",
      },
    },
  },
}

export const en: Tlumaczenie<typeof pl> = {
  "twoj-system": {
    migawka: {
      oCoChodzi:
        "One flow from „how much power do I use” to one verdict page: system voltage, energy storage, inverter, panels, fuse and the main DC cable. Four short steps, and at the end a page to print or save as a PDF for the installer.",
      jakDziala:
        "The wizard calculates nothing of its own — every number comes from the engine of a separate screen: battery capacity from „Battery capacity sizing”, inverter power from „Inverter power sizing”, voltage from the „System voltage advisor”, the fuse from „Fuses and switches sizing”, the cable from „Cable cross-section sizing”. The wizard's only formula is the number of panels: the daily energy needed divided by the yield of one kWp in the design month. The cable is sized for the current of the smallest fuse, so that it withstands what the fuse lets through.",
      poCo:
        "With 280 separate calculators a newcomer does not know where to start. Here they get a coherent preliminary sizing in which all the numbers follow from the same data, and a list of screens that check what the wizard cannot see (string voltage in winter, the fuse breaking capacity). It is a preliminary sizing, not an execution design.",
      fizyka:
        "C = E·d / (η·DoD); P_inverter = P_peak / w; I_DC = P_inverter / (U·η); fuse ≥ 1.25 · I_DC; P_PV = (E/η · (1 + margin)) / yield. C is the nameplate capacity: the usable energy is C · DoD.",
    },
    pola: {
      zapotrzebowanie: {
        nazwa: "Energy use per day [kWh]",
        cel: "How much energy the loads use in a day. It sets the storage capacity and the panel power. Design for the month with the highest use.",
        gdzie: "The appliance list („Consumption per appliance”, the button inserts its sum), your electricity bill (monthly use ÷ number of days) or the meter.",
        zakres: "Greater than 0, up to 1000 kWh/day (the upper limit catches Wh typed instead of kWh).",
      },
      mocSzczytowa: {
        nazwa: "Peak power of the loads [W]",
        cel: "The sum of the power of loads that may run at the same time. The wizard uses it to size the inverter and to recommend the system voltage.",
        gdzie: "The rating plates of the loads. The button under the field inserts the sum of the whole appliance list, i.e. the assumption that everything runs at once — cautious, so you will usually reduce it.",
        zakres: "Greater than 0, up to 200,000 W.",
      },
      dniAutonomii: {
        nazwa: "Days of autonomy",
        cel: "How many consecutive days the system has to supply the loads from the battery alone, with no sun and no generator. The storage capacity grows in proportion to this number.",
        gdzie: "Your decision; the „Days of autonomy” screen in Module 2 helps to think it over.",
        zakres: "Greater than 0, up to 30 days.",
      },
      dod: {
        nazwa: "Depth of discharge DoD [%]",
        cel: "What part of the battery's nameplate capacity may be used. A battery is never discharged to zero — the higher the DoD, the smaller (and cheaper) the storage, but the shorter the battery's life.",
        gdzie: "The battery datasheet or the BMS manufacturer's recommendation.",
        zakres: "1–100%. For LiFePO4 the app's source gives typically {dodMin}–{dodMax}% — a hint, not an enforced limit.",
      },
      sprawnosc: {
        nazwa: "Inverter efficiency [%]",
        cel: "What part of the battery's energy reaches the loads. The rest turns into heat in the inverter, so the storage and the panels have to cover it as well.",
        gdzie: "The inverter datasheet.",
        zakres: "1–100%. The „Battery capacity sizing” screen suggests {sprawnosc}% (editable).",
      },
      jednoczesnosc: {
        nazwa: "Simultaneity factor",
        cel: "The inverter is sized so that the peak of the loads takes at most this fraction of its continuous power. It is the margin for motor start-ups (fridge, pump).",
        gdzie: "The „Inverter power sizing” screen — the same setting.",
        zakres: "From 0 to 1; the source of the inverter screen gives {wsp}.",
      },
      napiecie: {
        nazwa: "System voltage [V]",
        cel: "The voltage of the battery and the DC circuit: 12, 24 or 48 V. The higher it is, the smaller the current at the same power, so thinner cables and lower losses.",
        gdzie: "By default the system voltage advisor's recommendation: below {prog12} W of peak 12 V, above {prog48} W 48 V, 24 V in between. You can choose another one, e.g. when you buy a ready inverter for a given voltage.",
        zakres: "12, 24 or 48 V.",
      },
      uzysk: {
        nazwa: "Yield of 1 kWp of panels in the design month [kWh/kWp/day]",
        cel: "How much energy 1 kWp of panels gives in a day in the month you design for, with the system losses (PR) already included. It sets the number of panels.",
        gdzie: "The PVGIS calculator for your location, tilt and azimuth, the installer's offer or your own measurement. For year-round supply type the value of the weakest month (usually December). The wizard suggests nothing here: the value depends on the place, the tilt and the month.",
        zakres: "Greater than 0, up to 10 kWh/kWp/day (the upper limit catches a mix-up of units).",
      },
      zapas: {
        nazwa: "PV power margin [%]",
        cel: "Extra panel power above the current use. The battery recharges from this surplus after days without sun; at 0% the panels cover only the current use and the battery never gets back to full.",
        gdzie: "Your design decision. The result shows how many days the recharge takes after the autonomy days are used up, with the chosen margin.",
        zakres: "0–500%. It is a decision, not a physical constant — no source in the repository gives a recommended value.",
      },
      mocPanelu: {
        nazwa: "Power of one panel [Wp]",
        cel: "The peak power (STC) of a single panel. The number of panels is the needed power divided by it, rounded up.",
        gdzie: "The rating plate or the datasheet of the panel.",
        zakres: "Greater than 0, up to 1500 Wp.",
      },
      dlugoscTrasy: {
        nazwa: "Length of the main DC cable [m]",
        cel: "The distance from the battery to the inverter, one way. The wizard counts the loop there and back; the longer the run, the thicker the cable at the same allowed voltage drop.",
        gdzie: "Measure the planned cable run (with the bends), not the straight-line distance.",
        zakres: "Greater than 0, up to 500 m.",
      },
      temperatura: {
        nazwa: "Ambient temperature of the cable [°C]",
        cel: "The highest temperature of the air (or ground) around the cable. Heat lowers the current the cable may carry.",
        gdzie: "The highest expected temperature where the cable runs (e.g. the attic in summer), not the yearly average.",
        zakres: "The standard table used in the cable engine covers 10–60 °C; outside it the cable is not sized.",
      },
      material: {
        nazwa: "Conductor material",
        cel: "Copper has a lower resistivity than aluminium, so a thinner cable is enough for the same current.",
        gdzie: "The kind of cable you are buying.",
        zakres: "Copper (Cu) or aluminium (Al).",
      },
      ulozenie: {
        nazwa: "Cable installation method",
        cel: "The installation method sets how well the cable cools, and so the allowed current.",
        gdzie: "Your run: freely on a wall, in a conduit, in the ground or in a bundle with other cables.",
        zakres: "The four methods of „Cable cross-section sizing”.",
      },
      spadek: {
        nazwa: "Allowed voltage drop [%]",
        cel: "How many percent of the voltage may be lost on the cable. A smaller drop needs a thicker cable. At a low system voltage the losses grow fast.",
        gdzie: "The inverter manufacturer's requirement or the default of the cable sizing screen.",
        zakres: "Greater than 0, up to 20%. Default {spadek}% for DC circuits.",
      },
    },
  },
}

export const ru: Tlumaczenie<typeof pl> = {
  "twoj-system": {
    migawka: {
      oCoChodzi:
        "Один сценарий от «сколько энергии я потребляю» до одной страницы вердикта: напряжение системы, накопитель, инвертор, панели, предохранитель и главный кабель постоянного тока. Четыре коротких шага, в конце — страница для печати или сохранения в PDF для монтажника.",
      jakDziala:
        "Мастер ничего не считает сам — каждое число даёт движок отдельного экрана: ёмкость батареи из «Подбора ёмкости батареи», мощность инвертора из «Подбора мощности инвертора», напряжение из «Советника по напряжению системы», предохранитель из «Подбора предохранителей и разъединителей», кабель из «Подбора сечения кабеля». Единственная формула мастера — число панелей: нужная суточная энергия, делённая на выработку одного кВт·п в расчётном месяце. Кабель подобран на ток наименьшего предохранителя, чтобы выдержать то, что этот предохранитель пропустит.",
      poCo:
        "Среди 280 отдельных калькуляторов новичок не знает, с чего начать. Здесь он получает согласованный предварительный подбор, где все числа следуют из одних и тех же данных, и список экранов, проверяющих то, чего мастер не видит (напряжение строк зимой, отключающая способность предохранителя). Это предварительный подбор, а не рабочий проект.",
      fizyka:
        "C = E·d / (η·DoD); P_инвертора = P_пик / w; I_DC = P_инвертора / (U·η); предохранитель ≥ 1,25 · I_DC; P_PV = (E/η · (1 + запас)) / выработка. C — номинальная ёмкость (по шильдику): полезная энергия равна C · DoD.",
    },
    pola: {
      zapotrzebowanie: {
        nazwa: "Потребление энергии в сутки [кВт·ч]",
        cel: "Сколько энергии потребители используют за сутки. От этого зависят ёмкость накопителя и мощность панелей. Проектируйте под месяц с наибольшим потреблением.",
        gdzie: "Список потребителей («Потребление по устройствам», кнопка подставляет его сумму), счёт за электричество (месячное потребление ÷ число дней) или счётчик.",
        zakres: "Больше 0, до 1000 кВт·ч/сутки (верхняя граница ловит ввод Вт·ч вместо кВт·ч).",
      },
      mocSzczytowa: {
        nazwa: "Пиковая мощность потребителей [Вт]",
        cel: "Сумма мощностей потребителей, которые могут работать одновременно. По ней мастер подбирает инвертор и рекомендует напряжение системы.",
        gdzie: "Шильдики потребителей. Кнопка под полем подставляет сумму мощностей всего списка потребителей, то есть предположение, что всё работает одновременно — осторожное, поэтому обычно его нужно уменьшить.",
        zakres: "Больше 0, до 200 000 Вт.",
      },
      dniAutonomii: {
        nazwa: "Дни автономии",
        cel: "Сколько дней подряд система должна питать потребителей только от батареи, без солнца и без генератора. Ёмкость накопителя растёт пропорционально этому числу.",
        gdzie: "Ваше решение; экран «Дни автономии» в Модуле 2 помогает его обдумать.",
        zakres: "Больше 0, до 30 дней.",
      },
      dod: {
        nazwa: "Глубина разряда DoD [%]",
        cel: "Какую часть номинальной ёмкости батареи можно использовать. Батарею никогда не разряжают до нуля — чем больше DoD, тем меньше (и дешевле) накопитель, но короче срок службы батареи.",
        gdzie: "Паспорт батареи или рекомендация производителя BMS.",
        zakres: "1–100%. Для LiFePO4 источник приложения указывает обычно {dodMin}–{dodMax}% — подсказка, а не обязательный предел.",
      },
      sprawnosc: {
        nazwa: "КПД инвертора [%]",
        cel: "Какая часть энергии батареи доходит до потребителей. Остальное превращается в тепло в инверторе, поэтому накопитель и панели должны покрыть и её.",
        gdzie: "Паспорт инвертора.",
        zakres: "1–100%. Экран «Подбор ёмкости батареи» предлагает {sprawnosc}% (можно изменить).",
      },
      jednoczesnosc: {
        nazwa: "Коэффициент одновременности",
        cel: "Инвертор подбирают так, чтобы пик потребителей занимал не больше этой доли его длительной мощности. Это запас на пуск двигателей (холодильник, насос).",
        gdzie: "Экран «Подбор мощности инвертора» — та же настройка.",
        zakres: "От 0 до 1; источник экрана инвертора указывает {wsp}.",
      },
      napiecie: {
        nazwa: "Напряжение системы [В]",
        cel: "Напряжение батареи и цепи постоянного тока: 12, 24 или 48 В. Чем оно выше, тем меньше ток при той же мощности, значит тоньше кабели и меньше потери.",
        gdzie: "По умолчанию рекомендация советника по напряжению системы: при пике ниже {prog12} Вт — 12 В, выше {prog48} Вт — 48 В, между ними — 24 В. Можно выбрать другое, например если вы покупаете готовый инвертор на конкретное напряжение.",
        zakres: "12, 24 или 48 В.",
      },
      uzysk: {
        nazwa: "Выработка 1 кВт·п панелей в расчётном месяце [кВт·ч/кВт·п/сутки]",
        cel: "Сколько энергии даёт 1 кВт·п панелей за сутки в месяце, под который вы проектируете, с уже учтёнными потерями системы (PR). От неё зависит число панелей.",
        gdzie: "Калькулятор PVGIS для вашего места, наклона и азимута, предложение монтажника или собственное измерение. Для круглогодичного питания введите значение самого слабого месяца (обычно декабря). Мастер здесь ничего не подсказывает: значение зависит от места, наклона и месяца.",
        zakres: "Больше 0, до 10 кВт·ч/кВт·п/сутки (верхняя граница ловит путаницу единиц).",
      },
      zapas: {
        nazwa: "Запас мощности PV [%]",
        cel: "Дополнительная мощность панелей сверх текущего потребления. За счёт этого излишка батарея подзаряжается после дней без солнца; при 0% панели покрывают только текущее потребление, и батарея не возвращается к полному заряду.",
        gdzie: "Ваше проектное решение. Результат показывает, сколько суток длится подзарядка после исчерпания дней автономии при выбранном запасе.",
        zakres: "0–500%. Это решение, а не физическая константа — источник в репозитории не указывает рекомендуемого значения.",
      },
      mocPanelu: {
        nazwa: "Мощность одной панели [Вт·п]",
        cel: "Пиковая мощность (STC) одной панели. Число панелей — нужная мощность, делённая на неё и округлённая вверх.",
        gdzie: "Шильдик или паспорт панели.",
        zakres: "Больше 0, до 1500 Вт·п.",
      },
      dlugoscTrasy: {
        nazwa: "Длина главного кабеля постоянного тока [м]",
        cel: "Расстояние от батареи до инвертора в одну сторону. Мастер считает петлю туда и обратно; чем длиннее трасса, тем толще кабель при том же допустимом падении напряжения.",
        gdzie: "Измерьте планируемую трассу кабеля (с изгибами), а не расстояние по прямой.",
        zakres: "Больше 0, до 500 м.",
      },
      temperatura: {
        nazwa: "Температура окружающей среды кабеля [°C]",
        cel: "Наибольшая температура воздуха (или грунта) вокруг кабеля. Жара снижает ток, которым можно нагружать кабель.",
        gdzie: "Наибольшая ожидаемая температура в месте прокладки кабеля (например, чердак летом), а не среднегодовая.",
        zakres: "Таблица нормы, используемая движком кабеля, охватывает 10–60 °C; вне этого диапазона кабель не подбирается.",
      },
      material: {
        nazwa: "Материал проводника",
        cel: "У меди удельное сопротивление ниже, чем у алюминия, поэтому для того же тока хватает более тонкого кабеля.",
        gdzie: "Вид кабеля, который вы покупаете.",
        zakres: "Медь (Cu) или алюминий (Al).",
      },
      ulozenie: {
        nazwa: "Способ прокладки кабеля",
        cel: "От способа прокладки зависит охлаждение кабеля, а значит, и допустимый ток.",
        gdzie: "Ваша трасса: свободно на стене, в гофре, в земле или в пучке с другими кабелями.",
        zakres: "Четыре способа из «Подбора сечения кабеля».",
      },
      spadek: {
        nazwa: "Допустимое падение напряжения [%]",
        cel: "Сколько процентов напряжения может потеряться на кабеле. Меньшее падение требует более толстого кабеля. При низком напряжении системы потери быстро растут.",
        gdzie: "Требование производителя инвертора или значение по умолчанию экрана подбора кабеля.",
        zakres: "Больше 0, до 20%. По умолчанию {spadek}% для цепей постоянного тока.",
      },
    },
  },
}
