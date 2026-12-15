#include <limits.h>
#include <stdint.h>
#include <stdio.h>
#include <wchar.h>

int main(void)
{
    char a[] = {'H', 'e', 'l', 'l', 'o'};
    short b[] = {'H', 'e', 'l', 'l', 'o'};
    int c[] = {'H', 'e', 'l', 'l', 'o'};
    unsigned long long d[] = {'H', 'e', 'l', 'l', 'o'};

    for (size_t i = 0; i < sizeof(a) / sizeof(a[0]); ++i)
        putchar((unsigned char)a[i]);
    printf(" | char[] = %zu bytes\n", sizeof(a));
    for (size_t i = 0; i < sizeof(b) / sizeof(b[0]); ++i)
        putchar((unsigned char)b[i]);
    printf(" | short[] = %zu bytes\n", sizeof(b));
    for (size_t i = 0; i < sizeof(c) / sizeof(c[0]); ++i)
        putchar((unsigned char)c[i]);
    printf(" | int[] = %zu bytes\n", sizeof(c));
    for (size_t i = 0; i < sizeof(d) / sizeof(d[0]); ++i)
        putchar((unsigned char)d[i]);
    printf(" | unsigned long long[] = %zu bytes\n\n", sizeof(d));

    printf("CHAR_BIT = %d\n", CHAR_BIT);
    printf("int = %zu, long = %zu, long long = %zu bytes\n",
           sizeof(int), sizeof(long), sizeof(long long));
#ifdef UINT8_MAX
    printf("uint8_t = %zu bytes (%zu bits)\n", sizeof(uint8_t), sizeof(uint8_t) * CHAR_BIT);
#endif
#ifdef UINT16_MAX
    printf("uint16_t = %zu bytes (%zu bits)\n", sizeof(uint16_t), sizeof(uint16_t) * CHAR_BIT);
#endif
#ifdef UINT32_MAX
    printf("uint32_t = %zu bytes (%zu bits)\n", sizeof(uint32_t), sizeof(uint32_t) * CHAR_BIT);
#endif
#ifdef UINT64_MAX
    printf("uint64_t = %zu bytes (%zu bits)\n", sizeof(uint64_t), sizeof(uint64_t) * CHAR_BIT);
#endif
    printf("uint_least32_t = %zu, uint_fast32_t = %zu bytes\n\n",
           sizeof(uint_least32_t), sizeof(uint_fast32_t));

    wchar_t wide_ascii[] = L"Hello";
    wchar_t wide_russian[] = L"Привет";
    printf("sizeof(wchar_t) = %zu\n", sizeof(wchar_t));
    printf("Hello: sizeof = %zu, wcslen = %zu\n",
           sizeof(wide_ascii), wcslen(wide_ascii));
    printf("Russian sample: sizeof = %zu, wcslen = %zu\n",
           sizeof(wide_russian), wcslen(wide_russian));
    return 0;
}
