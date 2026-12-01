#include <stdio.h>

#ifdef PROBE_STATIC
_Static_assert(sizeof(char) == 1, "sizeof(char) must be 1");
#endif

int main(void)
{
#if defined(PROBE_BINARY)
    int value = 0b100110000;
#elif defined(PROBE_AUTO)
    auto value = 304;
#else
    auto int value = 304;
#endif

#ifdef PROBE_FOR
    for (int i = 0; i < 1; ++i) {
        value += i;
    }
#endif
#ifdef PROBE_COMMENT
    // This comment requires C99 or a compiler extension.
#endif
#ifdef __STDC_VERSION__
    printf("__STDC_VERSION__=%ld value=%d\n", (long)__STDC_VERSION__, value);
#else
    printf("__STDC_VERSION__ undefined value=%d\n", value);
#endif
    return 0;
}
