#include <stddef.h>
#include <stdio.h>

#define BUFFER_SIZE 304
#define BAD_SQUARE(x) x * x
#define GOOD_SQUARE(x) ((x) * (x))
#define STRINGIFY(x) #x
#define EXPAND_AND_STRINGIFY(x) STRINGIFY(x)
#define CONCAT(a, b) a##b

#ifdef DEBUG
#define DEBUG_LOG(msg) fprintf(stderr, "DEBUG: %s\n", (msg))
#else
#define DEBUG_LOG(msg) ((void)0)
#endif

static int square(int x)
{
    return x * x;
}

int main(void)
{
    const size_t buffer_size = BUFFER_SIZE;
    int CONCAT(lab, 304) = 304;
    int i = 5;
    int result = square(i++);
    printf("buffer=%zu BAD=%d GOOD=%d\n", buffer_size, BAD_SQUARE(2 + 3), GOOD_SQUARE(2 + 3));
    printf("# argument=%s, expanded=%s, pasted=%d, function=%d i=%d\n",
           STRINGIFY(BUFFER_SIZE), EXPAND_AND_STRINGIFY(BUFFER_SIZE), lab304, result, i);
    DEBUG_LOG("compiled with -DDEBUG");
#ifdef UNSEQUENCED_EXPERIMENT
    return GOOD_SQUARE(i++); /* Expands to two unsequenced updates. */
#endif
    return 0;
}
