#include <stdio.h>

#define COUNT(a) (sizeof(a) / sizeof((a)[0]))
#define SHOW(a) printf("%s: bytes=%zu element=%zu count=%zu\n", #a, sizeof(a), sizeof((a)[0]), COUNT(a))

int main(void)
{
    char chars[304] = {0};
    int integers[25] = {0};
    double reals[25] = {0};

    printf("initial first values: %d %d %.2f\n", chars[0], integers[0], reals[0]);
    SHOW(chars);
    SHOW(integers);
    SHOW(reals);
    for (size_t i = 0; i < COUNT(chars); ++i) {
        chars[i] = "0123456789"[i % 10];
        printf("%c%c", chars[i], (i % 10 == 9 || i + 1 == COUNT(chars)) ? '\n' : ' ');
    }
    for (size_t i = 0; i < COUNT(integers); ++i) {
        integers[i] = (int)(i * i);
        printf("int[%zu] = %d\n", i, integers[i]);
    }
    for (size_t i = 0; i < COUNT(reals); ++i) {
        reals[i] = (double)i / 4;
        printf("double[%zu] = %.2f\n", i, reals[i]);
    }
    return 0;
}
