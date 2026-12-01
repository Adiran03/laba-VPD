	.file	"main.c"
	.text
	.section .rdata,"dr"
	.align 8
.LC0:
	.ascii "Usage: vpd_lab2 [values_per_stage]\12\0"
	.align 8
.LC1:
	.ascii "Invalid count: use 100000 through UINT64_MAX/100\12\0"
	.text
	.def	read_count;	.scl	3;	.type	32;	.endef
	.seh_proc	read_count
read_count:
	pushq	%rbp
	.seh_pushreg	%rbp
	movq	%rsp, %rbp
	.seh_setframe	%rbp, 0
	subq	$48, %rsp
	.seh_stackalloc	48
	.seh_endprologue
	movl	%ecx, 16(%rbp)
	movq	%rdx, 24(%rbp)
	cmpl	$1, 16(%rbp)
	jne	.L2
	movl	$1080000000, %eax
	jmp	.L7
.L2:
	cmpl	$2, 16(%rbp)
	je	.L4
	movl	$2, %ecx
	movq	__imp___acrt_iob_func(%rip), %rax
	call	*%rax
	movq	%rax, %rdx
	leaq	.LC0(%rip), %rax
	movq	%rdx, %r9
	movl	$35, %r8d
	movl	$1, %edx
	movq	%rax, %rcx
	call	fwrite
	movl	$0, %eax
	jmp	.L7
.L4:
	movq	__imp__errno(%rip), %rax
	call	*%rax
	movl	$0, (%rax)
	movq	24(%rbp), %rax
	addq	$8, %rax
	movq	(%rax), %rax
	leaq	-16(%rbp), %rdx
	movl	$10, %r8d
	movq	%rax, %rcx
	call	strtoull
	movq	%rax, -8(%rbp)
	movq	__imp__errno(%rip), %rax
	call	*%rax
	movl	(%rax), %eax
	testl	%eax, %eax
	jne	.L5
	movq	24(%rbp), %rax
	addq	$8, %rax
	movq	(%rax), %rax
	movzbl	(%rax), %eax
	cmpb	$47, %al
	jle	.L5
	movq	24(%rbp), %rax
	addq	$8, %rax
	movq	(%rax), %rax
	movzbl	(%rax), %eax
	cmpb	$57, %al
	jg	.L5
	movq	-16(%rbp), %rax
	movzbl	(%rax), %eax
	testb	%al, %al
	jne	.L5
	cmpq	$99999, -8(%rbp)
	jbe	.L5
	movabsq	$184467440737095516, %rax
	cmpq	-8(%rbp), %rax
	jnb	.L6
.L5:
	movl	$2, %ecx
	movq	__imp___acrt_iob_func(%rip), %rax
	call	*%rax
	movq	%rax, %rdx
	leaq	.LC1(%rip), %rax
	movq	%rdx, %r9
	movl	$49, %r8d
	movl	$1, %edx
	movq	%rax, %rcx
	call	fwrite
	movl	$0, %eax
	jmp	.L7
.L6:
	movq	-8(%rbp), %rax
.L7:
	addq	$48, %rsp
	popq	%rbp
	ret
	.seh_endproc
	.def	process_value;	.scl	3;	.type	32;	.endef
	.seh_proc	process_value
process_value:
	pushq	%rbp
	.seh_pushreg	%rbp
	movq	%rsp, %rbp
	.seh_setframe	%rbp, 0
	.seh_endprologue
	movq	%rcx, 16(%rbp)
	movq	%rdx, 24(%rbp)
	movq	24(%rbp), %rdx
	movq	16(%rbp), %rax
	addq	%rax, %rdx
	movabsq	$-7046029254386353131, %rax
	addq	%rdx, %rax
	movq	%rax, 16(%rbp)
	movq	16(%rbp), %rax
	shrq	$27, %rax
	xorq	%rax, 16(%rbp)
	movq	16(%rbp), %rax
	movabsq	$-4658895280553007687, %rdx
	imulq	%rdx, %rax
	movq	%rax, 16(%rbp)
	movq	16(%rbp), %rax
	shrq	$31, %rax
	xorq	16(%rbp), %rax
	popq	%rbp
	ret
	.seh_endproc
	.section .rdata,"dr"
.LC2:
	.ascii "\15%-8s [\0"
.LC3:
	.ascii "] %3u%% (%llu/%llu)\0"
	.text
	.def	show_progress;	.scl	3;	.type	32;	.endef
	.seh_proc	show_progress
show_progress:
	pushq	%rbp
	.seh_pushreg	%rbp
	movq	%rsp, %rbp
	.seh_setframe	%rbp, 0
	subq	$48, %rsp
	.seh_stackalloc	48
	.seh_endprologue
	movq	%rcx, 16(%rbp)
	movl	%edx, 24(%rbp)
	movq	%r8, 32(%rbp)
	movq	%r9, 40(%rbp)
	movl	24(%rbp), %eax
	imull	$30, %eax, %eax
	movl	%eax, %eax
	imulq	$1374389535, %rax, %rax
	shrq	$32, %rax
	shrl	$5, %eax
	movl	%eax, -8(%rbp)
	movq	16(%rbp), %rax
	leaq	.LC2(%rip), %rcx
	movq	%rax, %rdx
	call	printf
	movl	$0, -4(%rbp)
	jmp	.L11
.L14:
	movl	-4(%rbp), %eax
	cmpl	-8(%rbp), %eax
	jnb	.L12
	movl	$35, %eax
	jmp	.L13
.L12:
	movl	$45, %eax
.L13:
	movl	%eax, %ecx
	call	putchar
	addl	$1, -4(%rbp)
.L11:
	cmpl	$29, -4(%rbp)
	jbe	.L14
	movq	40(%rbp), %r8
	movq	32(%rbp), %rdx
	movl	24(%rbp), %eax
	leaq	.LC3(%rip), %rcx
	movq	%r8, %r9
	movq	%rdx, %r8
	movl	%eax, %edx
	call	printf
	movl	$1, %ecx
	movq	__imp___acrt_iob_func(%rip), %rax
	call	*%rax
	movq	%rax, %rcx
	call	fflush
	nop
	addq	$48, %rsp
	popq	%rbp
	ret
	.seh_endproc
	.section .rdata,"dr"
	.align 8
.LC4:
	.ascii "sizeof(uint64_t)=%zu; buffer_size=%zu\12\0"
	.align 8
.LC5:
	.ascii "array count=%zu, first=%c, second=%d\12\0"
.LC6:
	.ascii "values per stage=%llu\12\0"
.LC7:
	.ascii "for\0"
.LC8:
	.ascii "while\0"
.LC9:
	.ascii "do-while\0"
.LC10:
	.ascii "checksum=%016llx\12\0"
	.align 8
.LC11:
	.ascii "global_runs=%lu internal_calls=%lu\12\0"
.LC12:
	.ascii "completed=0x%02X bin=\0"
.LC13:
	.ascii "OK\0"
.LC14:
	.ascii "INCOMPLETE\0"
.LC15:
	.ascii " %s\12\0"
	.text
	.globl	main
	.def	main;	.scl	2;	.type	32;	.endef
	.seh_proc	main
main:
	pushq	%rbp
	.seh_pushreg	%rbp
	subq	$592, %rsp
	.seh_stackalloc	592
	leaq	128(%rsp), %rbp
	.seh_setframe	%rbp, 128
	.seh_endprologue
	movl	%ecx, 480(%rbp)
	movq	%rdx, 488(%rbp)
	call	__main
	movq	488(%rbp), %rdx
	movl	480(%rbp), %eax
	movl	%eax, %ecx
	call	read_count
	movq	%rax, 416(%rbp)
	cmpq	$0, 416(%rbp)
	jne	.L16
	movl	$1, %eax
	jmp	.L33
.L16:
	movq	$304, 408(%rbp)
	movq	408(%rbp), %rdx
	leaq	.LC4(%rip), %rax
	movq	%rdx, %r8
	movl	$8, %edx
	movq	%rax, %rcx
	call	printf
	movl	$1, 460(%rbp)
	leaq	80(%rbp), %rax
	movl	$304, %edx
	movq	%rdx, %r8
	movl	$0, %edx
	movq	%rax, %rcx
	call	memset
	movb	$77, 80(%rbp)
	movzbl	81(%rbp), %eax
	movsbl	%al, %ecx
	movzbl	80(%rbp), %eax
	movsbl	%al, %edx
	leaq	.LC5(%rip), %rax
	movl	%ecx, %r9d
	movl	%edx, %r8d
	movl	$304, %edx
	movq	%rax, %rcx
	call	printf
	orl	$2, 460(%rbp)
	call	device_demo
	orl	$4, 460(%rbp)
	movq	416(%rbp), %rax
	leaq	.LC6(%rip), %rcx
	movq	%rax, %rdx
	call	printf
	leaq	.LC7(%rip), %rax
	movq	%rax, 48(%rbp)
	leaq	.LC8(%rip), %rax
	movq	%rax, 56(%rbp)
	leaq	.LC9(%rip), %rax
	movq	%rax, 64(%rbp)
	movl	$8, 36(%rbp)
	movl	$16, 40(%rbp)
	movl	$32, 44(%rbp)
	movq	$304, 448(%rbp)
	movq	%rbp, %rax
	movq	%rax, %rcx
	call	timer_now
	movl	$0, 444(%rbp)
	jmp	.L18
.L30:
	movq	$0, 432(%rbp)
	movl	444(%rbp), %eax
	movq	48(%rbp,%rax,8), %rax
	movq	416(%rbp), %rcx
	movq	432(%rbp), %rdx
	movq	%rcx, %r9
	movq	%rdx, %r8
	movl	$0, %edx
	movq	%rax, %rcx
	call	show_progress
	movl	$1, 428(%rbp)
	jmp	.L19
.L29:
	movl	428(%rbp), %eax
	imulq	416(%rbp), %rax
	shrq	$2, %rax
	movabsq	$2951479051793528259, %rdx
	mulq	%rdx
	movq	%rdx, %rax
	shrq	$2, %rax
	movq	%rax, 392(%rbp)
	cmpl	$3, 444(%rbp)
	je	.L34
	cmpl	$3, 444(%rbp)
	ja	.L21
	cmpl	$2, 444(%rbp)
	je	.L22
	cmpl	$2, 444(%rbp)
	ja	.L21
	cmpl	$0, 444(%rbp)
	je	.L25
	cmpl	$1, 444(%rbp)
	je	.L27
	jmp	.L21
.L26:
	movq	432(%rbp), %rdx
	movq	448(%rbp), %rax
	movq	%rax, %rcx
	call	process_value
	movq	%rax, 448(%rbp)
	addq	$1, 432(%rbp)
.L25:
	movq	432(%rbp), %rax
	cmpq	392(%rbp), %rax
	jb	.L26
	jmp	.L21
.L28:
	movq	432(%rbp), %rdx
	movq	448(%rbp), %rax
	movq	%rax, %rcx
	call	process_value
	movq	%rax, 448(%rbp)
	addq	$1, 432(%rbp)
.L27:
	movq	432(%rbp), %rax
	cmpq	392(%rbp), %rax
	jb	.L28
	jmp	.L21
.L35:
	nop
.L22:
	movq	432(%rbp), %rdx
	movq	448(%rbp), %rax
	movq	%rax, %rcx
	call	process_value
	movq	%rax, 448(%rbp)
	addq	$1, 432(%rbp)
	movq	432(%rbp), %rax
	cmpq	392(%rbp), %rax
	jb	.L35
	jmp	.L21
.L34:
	nop
.L21:
	movl	444(%rbp), %eax
	movq	48(%rbp,%rax,8), %rax
	movq	416(%rbp), %r8
	movq	432(%rbp), %rcx
	movl	428(%rbp), %edx
	movq	%r8, %r9
	movq	%rcx, %r8
	movq	%rax, %rcx
	call	show_progress
	addl	$1, 428(%rbp)
.L19:
	cmpl	$100, 428(%rbp)
	jbe	.L29
	movl	$10, %ecx
	call	putchar
	call	device_tick
	movl	444(%rbp), %eax
	movl	36(%rbp,%rax,4), %eax
	orl	%eax, 460(%rbp)
	addl	$1, 444(%rbp)
.L18:
	cmpl	$2, 444(%rbp)
	jbe	.L30
	leaq	-32(%rbp), %rax
	movq	%rax, %rcx
	call	timer_now
	movq	448(%rbp), %rax
	leaq	.LC10(%rip), %rcx
	movq	%rax, %rdx
	call	printf
	call	device_internal_calls
	movl	%eax, %edx
	movq	.refptr.global_runs(%rip), %rax
	movl	(%rax), %eax
	leaq	.LC11(%rip), %rcx
	movl	%edx, %r8d
	movl	%eax, %edx
	call	printf
	movl	$63, 404(%rbp)
	movl	460(%rbp), %eax
	andl	404(%rbp), %eax
	cmpl	%eax, 404(%rbp)
	sete	%al
	movzbl	%al, %eax
	movl	%eax, 400(%rbp)
	movl	460(%rbp), %eax
	leaq	.LC12(%rip), %rcx
	movl	%eax, %edx
	call	printf
	movl	460(%rbp), %eax
	movzbl	%al, %eax
	movl	%eax, %ecx
	call	print_binary8
	cmpl	$0, 400(%rbp)
	je	.L31
	leaq	.LC13(%rip), %rax
	jmp	.L32
.L31:
	leaq	.LC14(%rip), %rax
.L32:
	leaq	.LC15(%rip), %rcx
	movq	%rax, %rdx
	call	printf
	movq	0(%rbp), %rax
	movq	8(%rbp), %rdx
	movq	%rax, -64(%rbp)
	movq	%rdx, -56(%rbp)
	movq	16(%rbp), %rax
	movq	%rax, -48(%rbp)
	movq	-32(%rbp), %rax
	movq	-24(%rbp), %rdx
	movq	%rax, -96(%rbp)
	movq	%rdx, -88(%rbp)
	movq	-16(%rbp), %rax
	movq	%rax, -80(%rbp)
	leaq	-96(%rbp), %rdx
	leaq	-64(%rbp), %rax
	movq	%rax, %rcx
	call	timer_print
	cmpl	$0, 400(%rbp)
	sete	%al
	movzbl	%al, %eax
.L33:
	addq	$592, %rsp
	popq	%rbp
	ret
	.seh_endproc
	.def	__main;	.scl	2;	.type	32;	.endef
	.ident	"GCC: (Rev5, Built by MSYS2 project) 16.1.0"
	.def	fwrite;	.scl	2;	.type	32;	.endef
	.def	strtoull;	.scl	2;	.type	32;	.endef
	.def	printf;	.scl	2;	.type	32;	.endef
	.def	putchar;	.scl	2;	.type	32;	.endef
	.def	fflush;	.scl	2;	.type	32;	.endef
	.def	memset;	.scl	2;	.type	32;	.endef
	.def	device_demo;	.scl	2;	.type	32;	.endef
	.def	timer_now;	.scl	2;	.type	32;	.endef
	.def	device_tick;	.scl	2;	.type	32;	.endef
	.def	device_internal_calls;	.scl	2;	.type	32;	.endef
	.def	print_binary8;	.scl	2;	.type	32;	.endef
	.def	timer_print;	.scl	2;	.type	32;	.endef
	.section	.rdata$.refptr.global_runs, "dr"
	.p2align	3, 0
	.globl	.refptr.global_runs
	.linkonce	discard
.refptr.global_runs:
	.quad	global_runs
