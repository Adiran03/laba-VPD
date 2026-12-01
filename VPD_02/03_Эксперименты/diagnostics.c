int main(void)
{
#ifdef RESERVED_WORD
    int switch = 1;
    return switch;
#elif defined(INTERNAL_SYMBOL)
    extern unsigned long internal;
    return internal != 0;
#else
    return 0;
#endif
}
