#include <stdio.h>
#include <stdlib.h>

#define RANDOM_DIGITS 100000u

int main(int argc, char **argv)
{
    const char first_name[] = "Adrian";
    const char last_name[] = "Chnvayan";
    char name[sizeof(first_name) + sizeof(last_name)];
    char marker[3 * sizeof(name)];
    size_t used = 0;

    // Fixed default seed makes the submitted input reproducible on this runtime.
    unsigned int seed = 304;
    if (argc > 1)
        seed = (unsigned int)strtoul(argv[1], NULL, 10);
    srand(seed);

    snprintf(name, sizeof(name), "%s %s", first_name, last_name);
    for (size_t i = 0; name[i] != '\0'; ++i) {
        int written = snprintf(marker + used, sizeof(marker) - used, "%u",
                               (unsigned int)(unsigned char)name[i]);
        if (written < 0 || (size_t)written >= sizeof(marker) - used)
            return EXIT_FAILURE;
        used += (size_t)written;
    }

    fputs(marker, stdout);
    for (size_t i = 0; i < RANDOM_DIGITS; ++i) {
        if (i == RANDOM_DIGITS / 2)
            fputs(marker, stdout);
        putchar('0' + rand() % 10);
    }
    fputs(marker, stdout);
    return fflush(stdout) == EOF || ferror(stdout) ? EXIT_FAILURE : EXIT_SUCCESS;
}
