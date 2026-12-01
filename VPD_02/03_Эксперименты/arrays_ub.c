/* Intentionally invalid example. Compile for diagnostics only. */
#include <stdio.h>

int main(void)
{
    char chars[304];
    int integers[25];
    double reals[25];
    printf("%d %d %f\n", chars[0], integers[0], reals[0]);
    return 0;
}
