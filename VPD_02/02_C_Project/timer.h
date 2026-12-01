#ifndef TIMER_H
#define TIMER_H

#include <time.h>

struct Timing {
    time_t wall;
    clock_t cpu;
    double high;
};

struct Timing timer_now(void);
void timer_print(struct Timing start, struct Timing end);

#endif
