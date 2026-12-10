# Decision log — Weather Dashboard (Task 1)

## 2026-12-08 — Выбор useReducer для SavedLocation[]

- **Did:** Определил подход к управлению состоянием коллекции сохранённых локаций с поэлементными статусами
- **Options considered:** useState (массив + сеттер) vs useReducer (объект состояния + dispatch) — критерии: согласованность мутаций, поэлементный FSM, изоляция тестов, размер кода, отладка; чтение: docs/hooks.md (Basic Hooks, Advanced Hooks)
- **Decision & justification:** useReducer — у каждого элемента есть конечный автомат статусов, и я хочу тестировать переходы отдельно от компонента
- **Concepts explained:** разница в подходах к управлению сложным состоянием с FSM на элемент
- **TODO:** реализовать reducer с действиями add/remove/refetch/setStatus
- **Skills used:** /options, /log-decision

## 2026-12-08 — Проектирование экшенов редьюсера и базового каркаса

- **Did:** Спроектировал набор экшенов для `savedLocationsReducer` (`add`, `remove`, `refetchStart`, `fetchSuccess`, `fetchError`) и устранил ошибки линтера/форматирования в стартовых файлах
- **Options considered:** плоский `setStatus` + отдельный `refetch` vs семантические экшены с объединением `refetchStart` и перехода в `loading` — критерии: хранение `weather`/`error` при смене статуса, отсутствие лишнего промежуточного рендера перед `useEffect`
- **Decision & justification:** объединил `refetch` и старт загрузки в один экшен `refetchStart` (ставит `status: 'loading'` и сбрасывает `error`), а для завершения запроса выделил `fetchSuccess` и `fetchError`, чтобы передавать `WeatherData` и текст ошибки
- **Concepts explained:** моделирование экшенов как событий в чистом редьюсере и разделение синхронных переходов состояния с побочными эффектами в `useEffect`
- **TODO:** реализовать кастомный хук `useLocalStorage` (Decision point 2) и связать его с `useReducer`
- **Skills used:** /log-decision

## 2026-12-08 — Выбор кастомного хука useLocalStorage для персистентности

- **Did:** Определил архитектуру сохранения сохранённых локаций в `localStorage` и спроектировал обобщённый хук `useLocalStorage<T>`
- **Options considered:** инлайн-чтение/запись `localStorage` внутри компонента vs переиспользуемый кастомный хук `useLocalStorage<T>` — критерии: переиспользуемость, инкапсуляция сериализации и обработки ошибок (`JSON.parse`, `QuotaExceededError`), изолированное тестирование, соответствие Feature 5
- **Decision & justification:** вынести в отдельный кастомный хук `useLocalStorage<T>` с lazy-инициализацией и поддержкой функционального обновления, так как логика работы с браузерным хранилищем не относится к UI и должна тестироваться отдельно от компонентов
- **Concepts explained:** lazy initialization в `useState`, обработка исключений `localStorage`, функциональные сеттеры `(prev: T) => T` для защиты от устаревших замыканий
- **TODO:** реализовать `src/hooks/useLocalStorage.ts` и связать его с `savedLocationsReducer`
- **Skills used:** /options, /log-decision

## 2026-12-08 — Реализация useLocalStorage и выделение API-слоя (Open-Meteo)

- **Did:** Реализовал кастомный хук `useLocalStorage<T>` с функциональным обновлением и спроектировал отдельный модуль `src/api/weatherApi.ts` для геокодинга и получения погоды
- **Options considered:** сетевые вызовы внутри компонентов через `useCallback` vs выделенный API-модуль с `AbortSignal` — критерии: переиспользование в поиске и карточках списка, отмена устаревших запросов, чистота компонентов и простота мокирования в тестах
- **Decision & justification:** вынес `searchCity` и `fetchWeather` в `src/api/weatherApi.ts`, всегда запрашиваю температуру в Цельсиях (`tempC`), а в Фаренгейты конвертирую только при отображении под выбранный `units` локации
- **Concepts explained:** устранение stale closure в кастомном хуке через функциональный сеттер `setState(prev => ...)`, работа с `AbortSignal` в `fetch` и разделение хранения данных (`tempC`) и их представления (`metric`/`imperial`)
- **TODO:** написать `src/api/weatherApi.ts`, разбить `SavedLocationsList` на список и карточку `SavedLocationItem` с `AbortController` в `useEffect`
- **Skills used:** /log-decision

## 2026-12-08 — Проектирование композиции UI и поднятие состояния в App

- **Did:** Спроектировал декомпозицию интерфейса на компоненты (`SearchBar`, `WeatherCard`, `SavedLocationsList`, `SavedLocationItem`) и определил `App` как единый источник состояния
- **Options considered:** локальный `useReducer` внутри `SavedLocationsList` vs поднятие `locations` (через `useLocalStorage` + `savedLocationsReducer`) в `App` — критерии: обмен данными между карточкой поиска и списком сохранённых локаций, изоляция `useEffect` на уровне отдельной карточки, лимит строк Oxlint (`max-lines-per-function`)
- **Decision & justification:** поднял состояние `locations` в `App`, чтобы `WeatherCard` мог добавлять найденный город в избранное, а `SavedLocationItem` запускал свой `useEffect` с `AbortController` только при собственном `status === 'loading'` без перезапуска соседних запросов
- **Concepts explained:** поднятие состояния (lifting state up) в React, декомпозиция списков для изоляции эффектов и соблюдения порога сложности функций
- **TODO:** реализовать `SearchBar`, `WeatherCard`, выделить `SavedLocationItem` и подключить их в `src/App.tsx`
- **Skills used:** /log-decision

## 2026-12-08 — Реализация UI-компонентов и сборка главного экрана в App

- **Did:** Реализовал `SearchBar`, `WeatherCard`, `SavedLocationItem`, обновил `SavedLocationsList` и собрал приложение в `src/App.tsx` через кастомные хуки `useSavedLocations` и `useWeatherSearch`
- **Options considered:** единый `useEffect` на весь массив локаций vs изолированный `useEffect` с `AbortController` внутри `SavedLocationItem`, а также запуск `setSearch` внутри `useEffect` vs в обработчике события — критерии: отсутствие дублирующих запросов, соблюдение правила React 19 `set-state-in-effect` и лимита строк Oxlint (`max-lines-per-function`)
- **Decision & justification:** перенёс `useEffect` с `AbortController` в `SavedLocationItem`, вынес логику поиска в `useWeatherSearch` со сменой статуса на `'loading'` в обработчике события `startSearch`, а состояние списка — в `useSavedLocations`
- **Concepts explained:** очистка эффектов через `AbortController`, предотвращение каскадных рендеров (`set-state-in-effect`), семантический тег `<output>` вместо `role="status"`
- **TODO:** реализовать `ErrorBoundary` (Feature 7) с тестовой кнопкой ошибки и написать unit-тесты (Feature 8)
- **Skills used:** /log-decision

## 2026-12-09 — Реализация ErrorBoundary и тестового триггера ошибки

- **Did:** Реализовал классовый компонент `ErrorBoundary` с fallback UI и кнопкой сброса, а также компонент `BuggyTrigger` для демонстрации перехвата ошибок рендера
- **Options considered:** перехват ошибки напрямую в `onClick` vs изменение флага состояния для выброса исключения при следующем рендере — критерии: специфика работы React Error Boundaries (перехватывают только ошибки рендера, методов жизненного цикла и конструкторов дочерних компонентов)
- **Decision & justification:** вынес триггер в `BuggyTrigger`, где клик переводит `shouldThrow` в `true` и выбрасывает `Error` во время рендера, а `ErrorBoundary` логирует ошибку в `componentDidCatch` и отображает fallback UI с восстановлением
- **Concepts explained:** границы применимости Error Boundaries в React, жизненный цикл `getDerivedStateFromError` и `componentDidCatch`, почему `ErrorBoundary` остаётся классовым компонентом
- **TODO:** обсудить и зафиксировать стратегию тестирования (Decision Point 3) перед написанием unit-тестов (Feature 8)
- **Skills used:** /log-decision

## 2026-12-09 — Выбор стратегии тестирования (Decision Point 3)

- **Did:** Определил стратегию тестирования перед написанием unit- и интеграционных тестов (Feature 8)
- **Options considered:** тестирование деталей реализации (внутренний стейт, структура тегов, CSS-классы) vs тестирование поведения пользователя и контрактов модулей — критерии: устойчивость тестов к рефакторингу, соответствие философии React Testing Library и требованиям Feature 8
- **Decision & justification:** тестирую пользовательские сценарии через доступные роли и видимый текст (`getByRole`, `getByLabelText`, `findByText`) с мокированием сети на уровне `fetch` / API, а редьюсер и `useLocalStorage` — как чистые контракты «вход → выход»
- **Concepts explained:** отличие user-visible behavior от implementation details в React Testing Library, мокирование асинхронных запросов без обращения к реальной сети
- **TODO:** написать unit-тесты для `savedLocationsReducer`, `useLocalStorage`, `ErrorBoundary` и компонентов (`SearchBar`, `WeatherCard`, `SavedLocationsList`, `App`) с покрытием ≥80% statements
- **Skills used:** /options, /log-decision

## 2026-12-09 — Реализация unit- и интеграционных тестов (Feature 8)

- **Did:** Написал тесты для `savedLocationsReducer`, `useLocalStorage`, `weatherApi` и пользовательских сценариев в `App` (поиск в metric/imperial, сохранение, refetch, обработка ошибок и перехват в `ErrorBoundary`)
- **Options considered:** реальные сетевые запросы vs мокирование `globalThis.fetch` через `vi.spyOn` — критерии: детерминированность тестов, проверка ветвей ошибок и пустых ответов, выполнение требования Feature 8 (отсутствие сети в тестах)
- **Decision & justification:** замокировал `globalThis.fetch` на уровне ответов Open-Meteo, что позволило проверить весь цикл `idle → loading → success/error` и превысить порог покрытия ≥80% statements / ≥50% branches, functions, lines
- **Concepts explained:** мокирование глобального `fetch` в Vitest (`mockResolvedValueOnce`), тестирование кастомных хуков через `renderHook` и `act`, асинхронные запросы `findByText` / `findByRole` в React Testing Library
- **TODO:** проверить итоговую сборку (`pnpm build`), задеплоить приложение и открыть Pull Request в ветку `functional-components`
- **Skills used:** /log-decision
