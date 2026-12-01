# Разминка · сборка ЛР1

Makefile запускает C, C++, Python, JavaScript, TypeScript, Java, C#, F#, Go, Rust, Bash, Prolog и Assembly. Использованы копии исходников из найденного на рабочем столе VPD_Lab01. В каталоге Python находилось веб-приложение, поэтому для разминки подготовлена отдельная консольная реализация той же задачи по образцу C. Копии проектов C# и F# переключены с net8.0 на net10.0, который соответствует установленному SDK. Исходный каталог VPD_Lab01 сохранён.

## Запуск в Windows

Нужны MSYS2 UCRT64 с gcc, g++ и mingw32-make, Python, Node.js, TypeScript (tsc), JDK, .NET SDK 10, Go, Rust, Git for Windows с Bash и SWI-Prolog. Для нестандартных путей можно переопределить переменные Makefile, например запустить mingw32-make "TSC=node C:/tools/typescript/lib/tsc.js" ts. Ассемблерный пример рассчитан на Windows x64 и собирается через GCC.

Выполните из 05_Lab1. Для предсказуемого перенаправления используйте CMD, в том числе из терминала VS Code.

~~~cmd
chcp 65001
mingw32-make run-all > laba1_all.txt
mingw32-make run-all >> laba1_all.txt
mingw32-make run-all 2> errors.txt
mingw32-make run-all > all.txt 2>&1
mingw32-make clean
~~~

Для отдельной проверки можно использовать mingw32-make c, mingw32-make ts или другую цель из Makefile. После эксперимента с добавлением строк восстановите однократный журнал через первое перенаправление.
