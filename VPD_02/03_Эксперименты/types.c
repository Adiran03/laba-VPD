#include <inttypes.h>
#include <limits.h>
#include <stdint.h>
#include <stdio.h>

#define SHOW(type) printf("sizeof(%s) = %zu\n", #type, sizeof(type))

int main(void)
{
    SHOW(char); SHOW(signed char); SHOW(unsigned char);
    SHOW(short); SHOW(unsigned short); SHOW(int); SHOW(unsigned int);
    SHOW(long); SHOW(unsigned long); SHOW(long long); SHOW(unsigned long long);
    SHOW(float); SHOW(double); SHOW(long double); SHOW(void *);
    SHOW(uint8_t); SHOW(uint16_t); SHOW(uint32_t); SHOW(uint64_t);

    printf("CHAR_BIT=%d INT_MIN=%d INT_MAX=%d UINT_MAX=%u\n",
           CHAR_BIT, INT_MIN, INT_MAX, UINT_MAX);
    printf("UINT8_MAX=%u UINT32_MAX=%" PRIu32 " UINT64_MAX=%" PRIu64 "\n",
           (unsigned)UINT8_MAX, UINT32_MAX, UINT64_MAX);
    unsigned a = 304u, b = 0460u, c = 0x130u;
    printf("304 == 0460 == 0x130: %s\n", a == b && b == c ? "yes" : "no");
    printf("dec=%u oct=%o hex=%X\n", a, a, a);
    for (unsigned n = 0; n <= 20; ++n) {
        printf("2^%u = %" PRIu64 "\n", n, UINT64_C(1) << n);
    }
    printf("2^32 = %" PRIu64 "\n", UINT64_C(1) << 32);
    printf("2^48 = %" PRIu64 "\n", UINT64_C(1) << 48);
    puts("2^64 = 18446744073709551616 (exact decimal text; exceeds uint64_t)");
    return 0;
}
