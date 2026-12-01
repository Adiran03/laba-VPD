CC = gcc
CFLAGS = -std=c17 -Wall -Wextra -Wpedantic -O0
ifeq ($(OS),Windows_NT)
TARGET = vpd_lab2.exe
else
TARGET = vpd_lab2
endif
OBJ = main.o device.o timer.o

.PHONY: all run clean
all: $(TARGET)

$(TARGET): $(OBJ)
	$(CC) $(LDFLAGS) $^ $(LDLIBS) -o $@

main.o: main.c device.h timer.h
device.o: device.c device.h
timer.o: timer.c timer.h
%.o: %.c
	$(CC) $(CPPFLAGS) $(CFLAGS) -c $< -o $@

run: $(TARGET)
	./$(TARGET) $(N)

clean:
ifeq ($(OS),Windows_NT)
	cmd /C "if exist $(TARGET) del /Q $(TARGET)"
	cmd /C "if exist *.o del /Q *.o"
else
	$(RM) $(TARGET) $(OBJ)
endif
