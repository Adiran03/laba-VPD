# ВПД · лабораторная работа № 2

Откройте **Шпаргалка.html** в браузере. В ней есть маршрут защиты, теория, результаты, тренажёр битового регистра и вопросы с раскрывающимися ответами.

| Папка | Содержимое |
| --- | --- |
| 01_Методичка | Исходный файл VPD_02.pdf |
| 02_C_Project | Многофайловая программа, Makefile и CMakeLists.txt |
| 03_Эксперименты | Отдельные программы для типов, массивов, форматов, операторов, макросов, стандартов C и сравнения C/C++ |
| 04_Отчёт | Отчёт.html и журналы реальных запусков |
| 05_Lab1 | Копии исходников разминки, Makefile и журнал запуска |

## С чего начать разбор

В main.c три вида циклов стоят рядом. Все три обновляют checksum одной функцией. После каждого процента программа перерисовывает полоску. device.c показывает изменения битов и считает законченные стадии, timer.c измеряет время. Начните с main(), затем откройте функции, которые она вызывает.

## Быстрый показ в терминале VS Code

Проверено под Windows x64, GCC 16.1.0 и GNU Make 4.4.1 из MSYS2 UCRT64. Убедитесь, что C:\msys64\ucrt64\bin есть в PATH. Команды ниже предназначены для PowerShell.

~~~powershell
cd 02_C_Project
gcc --version
mingw32-make --version
mingw32-make run N=100000
mingw32-make run
~~~

Первый запуск показывает работу программы быстро. Без аргумента обрабатывается 1 080 000 000 значений на каждую из трёх стадий. Для короткой проверки ожидаются checksum b0397052f5e629e7 и completed=0x3F. Для полного объёма ожидается checksum 16e3d61489e23aeb. Файлы исходников C лежат в каталоге с латинским именем из-за поведения генератора MinGW Makefiles с кириллицей в пути.

## Сборка вручную и сравнение -O0 / -O2

Выполните из 02_C_Project.

~~~powershell
New-Item -ItemType Directory -Force build-manual | Out-Null
gcc -std=c17 -E main.c -o build-manual/main.i
gcc -std=c17 -E -P main.c -o build-manual/main_no_lines.i
gcc -std=c17 -S main.c -o build-manual/main.s
gcc -std=c17 -Wall -Wextra -Wpedantic -c main.c -o build-manual/main.o
gcc -std=c17 -Wall -Wextra -Wpedantic -c device.c -o build-manual/device.o
gcc -std=c17 -Wall -Wextra -Wpedantic -c timer.c -o build-manual/timer.o
gcc build-manual/main.o build-manual/device.o build-manual/timer.o -o build-manual/vpd_lab2.exe
.\build-manual\vpd_lab2.exe 100000

gcc -std=c17 -Wall -Wextra -Wpedantic -O0 main.c device.c timer.c -o build-manual/lab_O0.exe
gcc -std=c17 -Wall -Wextra -Wpedantic -O2 main.c device.c timer.c -o build-manual/lab_O2.exe
.\build-manual\lab_O0.exe 1080000000
.\build-manual\lab_O2.exe 1080000000
Get-Item .\build-manual\lab_O0.exe, .\build-manual\lab_O2.exe | Select-Object Name,Length
~~~

Для пересборки через Make после смены CFLAGS сначала выполните mingw32-make clean. Make отслеживает файлы и их времена изменения, а параметры сборки в этом проекте в граф зависимостей не входят.

## CMake

Конфигурация проверена с переносимым CMake 4.4.5 и генератором MinGW Makefiles. Для команды cmake в своём PowerShell добавьте каталог установленного CMake в PATH либо вызывайте cmake.exe по полному пути. Сборка проходит в отдельном каталоге. На этом ПК проверенный переносимый cmake.exe находится в C:/Users/user/Documents/Codex/2026-11-29/html-x20/work/cmake-runtime/cmake/data/bin/.

~~~powershell
cmake -S . -B build -G "MinGW Makefiles" -DCMAKE_BUILD_TYPE=Release
cmake --build build
.\build\vpd_lab2.exe 100000
~~~

## Отдельные эксперименты

Выполните из 03_Эксперименты.

~~~powershell
gcc -std=c17 -Wall -Wextra -Wpedantic types.c -o types.exe
.\types.exe
gcc -std=c17 -Wall -Wextra -Wpedantic io.c -o io.exe
'304 42 3.5' | .\io.exe
'oops 42 3.5' | .\io.exe
gcc -std=c17 -Wall -Wextra -Wpedantic -O0 -c arrays_ub.c -o arrays_ub.o
gcc -std=c17 -Wall -Wextra -Wpedantic -O2 -c arrays_ub.c -o arrays_ub.o
gcc -std=c17 -pedantic-errors -DPROBE_AUTO standard_probe.c -o probe.exe
gcc -std=c23 -pedantic-errors -DPROBE_AUTO standard_probe.c -o probe.exe
.\probe.exe
g++ -std=c++17 -Wall -Wextra -Wpedantic foreach.cpp -o foreach_cpp.exe
.\foreach_cpp.exe
~~~

Первый вызов с PROBE_AUTO должен завершиться ошибкой, второй — успешно. Для остальных проб подставляйте PROBE_COMMENT, PROBE_FOR, PROBE_STATIC или PROBE_BINARY, по одному за запуск. Отдельные запуски примеров с UB записаны в invalid_runs.txt. Эти наблюдения не являются эталонными результатами.
