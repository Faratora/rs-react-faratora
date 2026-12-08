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
