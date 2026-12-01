#include <stdio.h>

#define SYMBOLS 'M', 'A', 'I', '3', '0', '4'
#define PRINT(a) do { \
    for (size_t i = 0; i < sizeof(a) / sizeof((a)[0]); ++i) { \
        printf("%c", (int)(a)[i]); \
    } \
    printf(" sizeof=%zu\n", sizeof(a)); \
} while (0)

int main(void)
{
    char a[] = {SYMBOLS};
    short b[] = {SYMBOLS};
    int c[] = {SYMBOLS};
    unsigned long long d[] = {SYMBOLS};
    PRINT(a);
    PRINT(b);
    PRINT(c);
    PRINT(d);

    char az[] = {SYMBOLS, '\0'};
    short bz[] = {SYMBOLS, '\0'};
    int cz[] = {SYMBOLS, '\0'};
    unsigned long long dz[] = {SYMBOLS, '\0'};
    printf("valid %%s: %s\n", az);
    printf("with terminators: %zu %zu %zu %zu bytes\n",
           sizeof az, sizeof bz, sizeof cz, sizeof dz);
#ifdef INVALID_FORMAT_EXPERIMENT
    /* Compile with warnings; passing these argument types to %s is UB. */
    printf("%s %s %s\n", bz, cz, dz);
#endif
    return 0;
}
