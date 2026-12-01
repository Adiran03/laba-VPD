#include "device.h"
#include "timer.h"

#include <errno.h>
#include <inttypes.h>
#include <stdio.h>
#include <stdlib.h>

#define BUFFER_SIZE 304
#define DEFAULT_COUNT UINT64_C(1080000000)
#define MIN_COUNT 100000

enum LabStage { STAGE_FOR, STAGE_WHILE, STAGE_DO_WHILE, STAGE_COUNT };
enum LabFlag {
    FLAG_TYPES = 1u << 0,
    FLAG_ARRAYS = 1u << 1,
    FLAG_BITS = 1u << 2,
    FLAG_FOR = 1u << 3,
    FLAG_WHILE = 1u << 4,
    FLAG_DO = 1u << 5
};

static uint64_t read_count(int argc, char *argv[])
{
    if (argc == 1) {
        return DEFAULT_COUNT;
    }
    if (argc != 2) {
        fputs("Usage: vpd_lab2 [values_per_stage]\n", stderr);
        return 0;
    }

    char *end;
    errno = 0;
    unsigned long long count = strtoull(argv[1], &end, 10);
    if (errno != 0 || argv[1][0] < '0' || argv[1][0] > '9' ||
        *end != '\0' || count < MIN_COUNT || count > UINT64_MAX / 100) {
        fputs("Invalid count: use 100000 through UINT64_MAX/100\n", stderr);
        return 0;
    }
    return (uint64_t)count;
}

static uint64_t process_value(uint64_t state, uint64_t index)
{
    /* Mix the old checksum with the current step using unsigned arithmetic. */
    state += index + UINT64_C(0x9E3779B97F4A7C15);
    state ^= state >> 27;
    state *= UINT64_C(0xBF58476D1CE4E5B9);
    return state ^ (state >> 31);
}

static void show_progress(const char *name, unsigned percent, uint64_t count, uint64_t total)
{
    unsigned filled = percent * 30 / 100;
    printf("\r%-8s [", name);
    for (unsigned i = 0; i < 30; ++i) {
        putchar(i < filled ? '#' : '-');
    }
    printf("] %3u%% (%" PRIu64 "/%" PRIu64 ")", percent, count, total);
    fflush(stdout);
}

int main(int argc, char *argv[])
{
    uint64_t total = read_count(argc, argv);
    if (total == 0) {
        return EXIT_FAILURE;
    }

    const size_t buffer_size = BUFFER_SIZE;
    printf("sizeof(uint64_t)=%zu; buffer_size=%zu\n", sizeof(uint64_t), buffer_size);
    unsigned completed = FLAG_TYPES;

    char buffer[BUFFER_SIZE] = {0};
    buffer[0] = 'M';
    printf("array count=%zu, first=%c, second=%d\n",
           sizeof buffer / sizeof buffer[0], buffer[0], buffer[1]);
    completed |= FLAG_ARRAYS;
    device_demo();
    completed |= FLAG_BITS;
    printf("values per stage=%" PRIu64 "\n", total);

    const char *const names[STAGE_COUNT] = {"for", "while", "do-while"};
    const unsigned flags[STAGE_COUNT] = {FLAG_FOR, FLAG_WHILE, FLAG_DO};
    uint64_t checksum = 304;
    struct Timing start = timer_now();
    for (enum LabStage stage = STAGE_FOR; stage < STAGE_COUNT; ++stage) {
        uint64_t i = 0;
        show_progress(names[stage], 0, i, total);

        /* Do one percent of the work, then redraw. Each chunk is nonempty. */
        for (unsigned percent = 1; percent <= 100; ++percent) {
            uint64_t limit = total * percent / 100;
            switch (stage) {
            case STAGE_FOR:
                for (; i < limit; ++i) {
                    checksum = process_value(checksum, i);
                }
                break;
            case STAGE_WHILE:
                while (i < limit) {
                    checksum = process_value(checksum, i);
                    ++i;
                }
                break;
            case STAGE_DO_WHILE:
                do {
                    checksum = process_value(checksum, i);
                    ++i;
                } while (i < limit);
                break;
            case STAGE_COUNT:
                break;
            }
            show_progress(names[stage], percent, i, total);
        }
        putchar('\n');
        device_tick();
        completed |= flags[stage];
    }
    struct Timing end = timer_now();

    printf("checksum=%016" PRIx64 "\n", checksum);
    printf("global_runs=%lu internal_calls=%lu\n", global_runs, device_internal_calls());
    const unsigned required = FLAG_TYPES | FLAG_ARRAYS | FLAG_BITS | FLAG_FOR | FLAG_WHILE | FLAG_DO;
    int passed = (completed & required) == required;
    printf("completed=0x%02X bin=", completed);
    print_binary8((uint8_t)completed);
    printf(" %s\n", passed ? "OK" : "INCOMPLETE");
    timer_print(start, end);
    return passed ? EXIT_SUCCESS : EXIT_FAILURE;
}
