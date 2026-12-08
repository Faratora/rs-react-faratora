# Decision log — Weather Dashboard (Task 1)

## 2026-12-08 — Выбор useReducer для SavedLocation[]

- **Did:** Определил подход к управлению состоянием коллекции сохранённых локаций с поэлементными статусами
- **Options considered:** useState (массив + сеттер) vs useReducer (объект состояния + dispatch) — критерии: согласованность мутаций, поэлементный FSM, изоляция тестов, размер кода, отладка; чтение: docs/hooks.md (Basic Hooks, Advanced Hooks)
- **Decision & justification:** useReducer — у каждого элемента есть конечный автомат статусов, и я хочу тестировать переходы отдельно от компонента
- **Concepts explained:** разница в подходах к управлению сложным состоянием с FSM на элемент
- **TODO:** реализовать reducer с действиями add/remove/refetch/setStatus
- **Skills used:** /options, /log-decision
