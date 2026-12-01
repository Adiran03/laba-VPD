#include <stdio.h>
#include <stdlib.h>

int main(void)
{
    int number = 304;
    printf("dec=%d oct=%o hex=%X address=%p\n",
           number, (unsigned)number, (unsigned)number, (void *)&number);
    printf("AAA\tBBB\n");
    printf("first\rSECOND\n");
    const char embedded[] = "one\0two\n";
    printf("%%s: %s\n", embedded);
    printf("byte count including final terminator=%zu, embedded[4]=%c\n",
           sizeof embedded, embedded[4]);
    printf("quote: \"C\", slash: \\, apostrophe: \'\n");
    printf("vertical\vtab; bell\a\n");

    unsigned nonnegative;
    double real;
    fputs("Enter int, unsigned int, double (space-separated): ", stdout);
    fflush(stdout);
    if (scanf("%d", &number) != 1) {
        fputs("Invalid integer input\n", stderr);
        return EXIT_FAILURE;
    }
    if (scanf("%u", &nonnegative) != 1) {
        fputs("Invalid unsigned input\n", stderr);
        return EXIT_FAILURE;
    }
    if (scanf("%lf", &real) != 1) {
        fputs("Invalid double input\n", stderr);
        return EXIT_FAILURE;
    }
    printf("read: %d %u %.3f\n", number, nonnegative, real);
    return EXIT_SUCCESS;
}
