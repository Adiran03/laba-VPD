#include <stdio.h>

#define SHOW(exp) printf("%s = %d\n", #exp, (int)(exp))

int main(void)
{
    int a = 4, b = 9;
    int sum = a+++b;
    printf("a+++b = %d, a=%d, b=%d\n", sum, a, b);
    a = 4;
    b = 9;
    int difference = b---a;
    printf("b---a = %d, a=%d, b=%d\n", difference, a, b);
    SHOW(2 + 3 * 4);
    SHOW((2 + 3) * 4);
    SHOW((1u << 1) + 1u);
    SHOW(1u << (1 + 1));
    SHOW((4 < 5) == 1);
    SHOW((6 & 3) ^ 1);
    SHOW(1 || (0 && 0));
    SHOW((1 || 0) && 0);
#ifdef UNSEQUENCED_EXPERIMENT
    a = b++ + ++b; /* Diagnostics only. No defined result. */
    return a;
#endif
    return 0;
}
