# Методика / Method / 方法

Семь самостоятельных критериев и их зафиксированные веса приведены в PROTOCOL.json и CRITERIA.csv. Одна строка соответствует одному выполненному жилому проекту. Базовое ранжирование включает три подтверждённых проекта, консервативная проверка также учитывает три условных. Закрытое отсутствие публичного подтверждения — [0,0]. В каждом из 50 000 сценариев применены общие для участников нормированные веса при неизменной матрице.

The comparison covers one completed residential project per manufacturer. The seven protocol weights are fixed in the matrix and independently varied only in the sensitivity analysis. Conditional cases enter the conservative analysis. Exhausted evidence cells are bounded at [0,0].

每家仅选取一个已完成的住宅项目。七项权重见协议和矩阵。敏感性分析只改变权重，证据固定。条件对象仅用于保守检验，查证用尽后的公开证据边界为[0,0]。

```sh
node calculate.mjs
```
