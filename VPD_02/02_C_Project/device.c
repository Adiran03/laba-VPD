#include "device.h"

#include <stdio.h>

unsigned long global_runs = 0;
static unsigned long internal = 0;

void device_tick(void)
{
    static unsigned long calls = 0;
    ++global_runs;
    internal = ++calls;
}

unsigned long device_internal_calls(void)
{
    return internal;
}

void print_binary8(uint8_t value)
{
    for (int bit = 7; bit >= 0; --bit) {
        putchar((value & (1u << bit)) != 0 ? '1' : '0');
    }
}

static void print_register(const char *action, uint8_t reg)
{
    printf("%-14s dec=%2u hex=%02X bin=", action, (unsigned)reg, (unsigned)reg);
    print_binary8(reg);
    putchar('\n');
}

void device_demo(void)
{
    uint8_t reg = 0;
    reg |= REG_POWER | REG_READY;
    print_register("set PWR,READY", reg);
    reg &= (uint8_t)~REG_READY;
    print_register("clear READY", reg);
    reg ^= REG_TX;
    print_register("toggle TX", reg);
    printf("test TX=%d ERROR=%d\n", (reg & REG_TX) != 0, (reg & REG_ERROR) != 0);
}
