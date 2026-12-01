#include "timer.h"

#include <stdio.h>

#ifdef _WIN32
#include <windows.h>
#else
#include <sys/time.h>
#endif

static double highres_seconds(void)
{
#ifdef _WIN32
    LARGE_INTEGER frequency, counter;
    if (!QueryPerformanceFrequency(&frequency) || !QueryPerformanceCounter(&counter)) {
        return -1.0;
    }
    return (double)counter.QuadPart / (double)frequency.QuadPart;
#else
    struct timeval now;
    if (gettimeofday(&now, NULL) != 0) {
        return -1.0;
    }
    return (double)now.tv_sec + (double)now.tv_usec / 1000000.0;
#endif
}

struct Timing timer_now(void)
{
    struct Timing result;
    result.wall = time(NULL);
    result.cpu = clock();
    result.high = highres_seconds();
    return result;
}

void timer_print(struct Timing start, struct Timing end)
{
    if (start.wall != (time_t)-1 && end.wall != (time_t)-1) {
        printf("time/difftime: %.0f s\n", difftime(end.wall, start.wall));
    } else {
        puts("time/difftime unavailable");
    }
    if (start.cpu != (clock_t)-1 && end.cpu != (clock_t)-1) {
        printf("clock/CLOCKS_PER_SEC: %.6f s\n", ((double)end.cpu - (double)start.cpu) / CLOCKS_PER_SEC);
    } else {
        puts("clock unavailable");
    }
    if (start.high >= 0.0 && end.high >= 0.0) {
        printf("high-resolution: %.6f s\n", end.high - start.high);
    } else {
        puts("high-resolution timer unavailable");
    }
}
