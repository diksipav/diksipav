---
id: abc7b1f0-0017-11ea-9149-d386e8a6bf6f
title: Atomics & Memory Ordering Part-1: Your Code Doesn't Run In The Order You Wrote It
date: 2026-12-09
desc: The first post in a series on atomics, locks and memory ordering. It shows how the compiler and the CPU reorder the code you write, and how that can lead to data races, undefined behavior or bugs you didn't expect.
seoDesc: How the compiler and CPU reorder your code, and why that leads to data races and surprising bugs. Part 1 of a series on atomics and memory ordering.
seoTags: 'Atomics, memory ordering, Rust atomics, compiler reordering, CPU reordering, store buffer, data race, race condition, concurrency, multithreading, x86-64'
tags: '#software #rust'
---

Atomics and memory ordering bugged me for a long time, so I set out to do my own research,
and I'd like to share what I've learned. This is the first post in a series where I'll go from
"why do we even need this?" all the way down to the x86-64 instructions that make it work.

Let's start with why we need atomics and memory ordering at all.

You may already know that the code you write isn’t exactly the code that runs on the machine.
Both the **compiler** and the **processor (hardware)** constantly rearrange
our code to make it faster. They can reorder instructions, merge them, and remove them
completely. The only promise they make is that the <mark>**observable behaviour of a single thread
stays the same:**</mark> the program must behave as if it ran in the order you wrote it, from that thread's 
point of view. 

Which reorderings are allowed is defined by a memory model: the rules for what other threads can observe. The compiler follows the memory model of the programming language, and the CPU follows its own hardware memory model, which differs between architectures. The x86 memory model is quite different (stronger) from those of ARM and POWER processors. Russ Cox's [Memory Models](https://research.swtch.com/mm) series is an excellent read and clearly explains the difference between hardware and programming language memory models.

This post is a broad introduction to the surprises that hardware, and even more so compilers, can give us. 
Throughout the series, I’ll mostly use Rust code, AT&T assembly syntax, and pseudocode.

## One thread: reordering you never notice

Let's consider just one thread for now. If we write:

```rust
let mut x = 2;
x = 4;
println!("x: {x}");
```

the compiler can turn this into:

```rust
let x = 4;
println!("x: {x}");
```

The first write is "dead": nobody ever reads `x` while it is 2, so removing it doesn't change
what the program prints. The same reasoning lets the compiler swap two independent statements:

```rust
a = 1; // (1)
b = 2; // (2)
```

Nothing in this thread can tell whether (1) or (2) happened first, so the compiler is free to emit
them in either order, for example to make better use of registers. Compilers also reorder loops
(e.g. swapping inner and outer loops for better cache locality), hoist repeated calculations out of loops,
keep values in registers instead of writing them to memory, and so much more.

The CPU does its own version of this at run time. Modern cores can execute instructions **out of
order**: while one instruction waits for slow memory, the core runs later instructions that
don't depend on it. Again, from the point of view of that single thread, everything looks as if it happened in 
program order.

## Multiple threads: the illusion breaks

Here's the catch: <mark>**the compiler optimises each thread in isolation.**</mark> It is allowed to assume that no other thread touches the memory it's working on, unless you tell it otherwise with atomics or other synchronization. So it treats shared memory like private memory, and <mark>**another thread looking at the same memory can see the effects in a different order.**</mark>

### Example 1: publishing data with a flag

Here's a very common pattern: one thread prepares some data and then sets a flag to say "it's
ready". Written naively (pseudocode, safe Rust won't let you compile this):

```rust
// shared between threads
let mut data = 0;
let mut ready = false;

// Thread A
data = 42;    // (1)
ready = true; // (2)

// Thread B
if ready {
    println!("{data}"); // can this print 0?
}
```

From thread A's point of view, (1) and (2) are independent, so the compiler may swap them.
And even if the compiler keeps the order, on CPUs with a weaker memory model (like ARM, which is
in your phone and in Apple Silicon Macs), the hardware itself may make the write to `ready`
visible to other cores before the write to `data`.

So thread B can see `ready == true` and still read the old value of `data`, 0. Written like this, the 
program has a **data race** (more on that below). In C++ and in unsafe Rust that’s **undefined behaviour**, so formally anything can happen. Safe Rust rejects it at compile time.

We need a way to say: "the write to `ready` must not become visible before the write to `data`."

### Example 2: the loop that never ends

This one is interesting. Imagine a worker thread that spins until another thread tells it
to stop (pseudocode again, can't happen in safe Rust, in other languages it compiles but it’s a data race):

```rust
// shared
let mut stop = false;

// Worker thread
while !stop {
    do_some_work();
}

// Main thread, later
stop = true;
```

The compiler looks at the worker's loop and sees that nothing inside it writes to `stop`. So,
reasoning about this thread alone, `stop` can never change, and it's allowed to read it only once:

```rust
if !stop {
    loop {
        do_some_work(); // stop is never checked again
    }
}
```

The main thread sets `stop = true`, and the worker never notices. No reordering of two lines,
just one load removed from a loop, and the program hangs.

## The hardware: store buffers

Now let's look at a case where the compiler doesn't change anything, but the hardware still
surprises us.

Memory is slow compared to the CPU. A load from main memory can take hundreds of cycles, so
hardware designers put a lot of effort into hiding that latency, and caches take up a big part of
a modern CPU chip. The good news is that caches are kept **coherent** by the hardware (with
protocols like [MESI](https://en.wikipedia.org/wiki/MESI_protocol)): once a write reaches a core's L1 
cache, other cores won't keep seeing an old value of that location from their own caches.

The trouble starts **before the cache**. On x86 each core has a small **store buffer**. When a core performs a write, it puts the write in the store buffer and moves on immediately with other work, instead of waiting until the write reaches the cache. The buffered writes then flush to the cache in the background. Without this, every write would stall the core. The core that made the write sees its own buffered writes. **Other cores don't**, until the write leaves the buffer.

Now consider two threads, each trying to enter a critical section. This is the core idea of
classic locking algorithms like [Dekker's](https://en.wikipedia.org/wiki/Dekker%27s_algorithm) and [Peterson's](https://en.wikipedia.org/wiki/Peterson%27s_algorithm) (pseudocode):

```rust
// shared, both start as 0
let mut flag1 = 0;
let mut flag2 = 0;

// Thread 1                       
flag1 = 1;              // (1)    
if flag2 != 0 {         // (2)    
    // resolve contention
} else {
    // enter critical section
}

// Thread 2
flag2 = 1;              // (3)
if flag1 != 0 {         // (4)
    // resolve contention
} else {
    // enter critical section
}
```

Intuitively, at least one thread must see the other's flag: whichever thread writes second should
see the first thread's write. But here's what can actually happen:

| Thread 1 (core 1)                           | Thread 2 (core 2)                           |
|---------------------------------------------|---------------------------------------------|
| `flag1 = 1` goes into core 1's store buffer | `flag2 = 1` goes into core 2's store buffer |
| reads `flag2` from cache: **0**             | reads `flag1` from cache: **0**             |
| enters critical section                     | enters critical section                     |
| (store buffer drains later)                 | (store buffer drains later)                 |


Both threads read 0, and both enter the critical section. Each core did its write before its
read, but to the other core it looks as if the read happened first. In effect, the store was
reordered after a later load.

This isn't theoretical. This is the one reordering that even x86, with its strong memory model,
allows, and Jeff Preshing [caught it happening on real hardware](https://preshing.com/20120515/memory-reordering-caught-in-the-act/). We'll dig into store buffers and x86's memory model in a later post.

## Atomicity: no torn or lost updates

Ordering is only half of the story. The other half is that some operations that look like one step
aren't one step for the hardware.

`counter += 1` looks like one step, but it isn't. The CPU doesn't do arithmetic on values directly in memory. It loads the value into a register, updates it there, and stores it back into memory. 
In x86-64 assembly (AT&T syntax: `src, dest`, `%` marks a register, `$` a constant), it looks like this (you don't have to understand exactly how it all works, just realise how 3 hardware instructions happen under the hood):

```asm
movq counter(%rip), %rax    # 1. load:  copy counter from memory into register rax
addq $1, %rax               # 2. add:   rax = rax + 1
movq %rax, counter(%rip)    # 3. store: copy rax back into counter in memory
```

Each thread has its own registers, but `counter` lives in shared memory. If two threads run this
at the same time, both can load `5`, both compute `6`, and both store `6`. Two increments happened,
but the counter only moved by one. That's a **lost update**.

x86 can also write this as a single instruction, `addq $1, counter(%rip)`, but that doesn't help:
inside the CPU it's still split into the same **read-modify-write flow**, and another core can slip in
between them. We'll see how x86 makes it truly atomic later. If you want to understand how the CPU, 
registers and memory work together, read [CS:APP](https://csapp.cs.cmu.edu/). Imo it's one of 
the best books on computer architecture.

Similarly, a value that is too big for the CPU to write in one go (for example a 128-bit value, or a
64-bit value on a 32-bit CPU) can be written in two halves, so another thread may read half old,
half new: **a torn read**.

**Atomic** operations solve this: <mark>an atomic operation happens as one indivisible step, so no other thread can observe it half-done</mark>. Under the hood, a read-modify-write atomic operation still involves a load, a modification, and a store, but the hardware guarantees that no other core can interleave a conflicting read or write between those steps. 

On x86, for example, a locked instruction ensures exclusive access to the affected memory for the duration 
of the operation; on modern Intel CPUs, this is commonly implemented through cache-line locking and cache 
coherency rather than by asserting a bus lock. We will look at the hardware mechanisms in a later post.

## Data races vs race conditions

It's worth being precise about what exactly is dangerous. Here is the definition C++ uses, and Rust inherits it. 
A **data race** happens when:

- two threads access the same memory location,
- at least one of the accesses is a write,
- at least one of the accesses is not atomic,
- and the accesses are not ordered by synchronization.

In C, C++ and Rust, a data race is **undefined behaviour**. Safe Rust prevents data races at compile
time through ownership and borrowing: you can't share a `&mut` across threads, and types like
`Cell` aren't `Sync`. That's why examples above are pseudocode. Unsafe code must uphold the
same rules manually.

A **race condition** is a broader thing: the result of the program depends on the timing of threads.
**Safe Rust does not prevent those**. For example, if two threads each do
`if BALANCE.load(..) >= 100 { BALANCE.fetch_sub(100, ..) }`, every single operation is atomic, so
there's no data race, but both threads can pass the check before either subtracts. The logic is
still broken.

So: <mark>atomics remove data races, but they don't automatically make your algorithm correct.</mark> For
that you also need the right memory ordering, and sometimes a lock.

## What we need: atomicity and ordering

So there are two separate problems, and we need a tool for each:

- **Atomicity**: an operation must happen as one indivisible step, so updates can't be lost or
   torn. Languages like Rust and C provide atomic types and atomic operations (e.g. `AtomicUsize`
   and `fetch_add` in Rust, `atomic_int` and `atomic_fetch_add` in C), and the compiler turns them
   into the CPU's atomic instructions.
- **Ordering**: we need to control which reorderings other threads can observe, so that "data is
   written" really does become visible before "ready is set". That's what the `Ordering` argument
   on every atomic operation is for.

## "Only one thread" doesn't always mean "no concurrency"

Let’s wrap up with one last surprise: even a single-threaded program can be interrupted at any 
instruction by other code:

- **Signal handlers** (Unix). The OS can pause your thread at any point and run a signal handler on
  the same thread, for example when you press Ctrl+C. If the handler sets a flag that your main loop
  reads, you have exactly the problem from example 2: the compiler may keep the flag in a register
  and never re-read it, so the loop never notices the signal.
- **Interrupts** (embedded). On a microcontroller, an interrupt handler (ISR) can run between any two
  instructions of `main` and touch the same variables. If `main` is halfway through updating a value
  when the interrupt fires, the handler sees it half-updated, or its own write gets overwritten when
  `main` continues.
- **Hardware devices**. With memory-mapped I/O and DMA, a device can read or write memory that your
  program also uses. The compiler doesn't know the device exists. As far as it can tell, nothing
  else touches that memory, so it may remove reads it considers redundant, merge or reorder writes,
  or drop writes nobody seems to read, and the device never sees what you meant it to see.

Each of these has its own tools and solutions, we may look at them in a later post.


## Learn more

- Russ Cox [Memory Models](https://research.swtch.com/mm)
- Mara Bos [*Rust Atomics and Locks*](https://marabos.nl/atomics/)
- Herb Sutter [C++ and beyond: atomic weapons](https://www.youtube.com/watch?v=A8eCGOqgvH4)
- Bryant & O'Hallaron [*Computer Systems: A Programmer's Perspective*](https://csapp.cs.cmu.edu/)
- Jeff Preshing [Memory Ordering at Compile Time](https://preshing.com/20120625/memory-ordering-at-compile-time/)
- Jeff Preshing [Memory Reordering Caught in the Act](https://preshing.com/20120515/memory-reordering-caught-in-the-act/)
