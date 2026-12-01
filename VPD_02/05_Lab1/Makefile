SHELL := cmd.exe
.SHELLFLAGS := /D /C
.DEFAULT_GOAL := run-all
.NOTPARALLEL:
CC = gcc
CXX = g++
PYTHON = python
NODE = node
TSC = tsc
JAVA = java
JAVAC = javac
DOTNET = dotnet
GO = go
RUSTC = rustc
BASH = "C:/Program Files/Git/bin/bash.exe"
SWIPL = swipl
OUT = build

.PHONY: run-all c cpp python js ts java csharp fsharp go rust bash prolog asm clean
run-all: c cpp python js ts java csharp fsharp go rust bash prolog asm

$(OUT):
	@if not exist "$(OUT)" mkdir "$(OUT)"

c: | $(OUT)
	@echo ===== C =====
	@$(CC) c/main.c -o $(OUT)/c.exe
	@.\$(OUT)\c.exe

cpp: | $(OUT)
	@echo ===== C++ =====
	@$(CXX) cpp/main.cpp -o $(OUT)/cpp.exe
	@.\$(OUT)\cpp.exe

python:
	@echo ===== Python =====
	@$(PYTHON) python/main.py

js:
	@echo ===== JavaScript =====
	@$(NODE) javascript/main.js

ts: | $(OUT)
	@echo ===== TypeScript =====
	@$(TSC) -p typescript/tsconfig.json --outDir $(OUT)/ts
	@$(NODE) $(OUT)/ts/main.js

java: | $(OUT)
	@echo ===== Java =====
	@$(JAVAC) -encoding UTF-8 -d $(OUT) java/Main.java
	@$(JAVA) -Dfile.encoding=UTF-8 -Dstdout.encoding=UTF-8 -cp $(OUT) Main

csharp: | $(OUT)
	@echo ===== C# =====
	@$(DOTNET) build csharp/csharp.csproj -o $(OUT)/csharp --nologo -v quiet
	@$(DOTNET) $(OUT)/csharp/csharp.dll

fsharp: | $(OUT)
	@echo ===== F# =====
	@$(DOTNET) build fsharp/fsharp.fsproj -o $(OUT)/fsharp --nologo -v quiet
	@$(DOTNET) $(OUT)/fsharp/fsharp.dll

go: | $(OUT)
	@echo ===== Go =====
	@$(GO) build -o $(OUT)/go.exe go/main.go
	@.\$(OUT)\go.exe

rust: | $(OUT)
	@echo ===== Rust =====
	@$(RUSTC) rust/main.rs -o $(OUT)/rust.exe
	@.\$(OUT)\rust.exe

bash:
	@echo ===== Bash =====
	@$(BASH) bash/main.sh

prolog:
	@echo ===== Prolog =====
	@$(SWIPL) -q -s prolog/main.pl -g main

asm: | $(OUT)
	@echo ===== Assembly =====
	@$(CC) asm/assembler.s -o $(OUT)/asm.exe
	@.\$(OUT)\asm.exe

clean:
	@if exist "$(OUT)" rmdir /S /Q "$(OUT)"
	@if exist "csharp/obj" rmdir /S /Q "csharp/obj"
	@if exist "fsharp/obj" rmdir /S /Q "fsharp/obj"
