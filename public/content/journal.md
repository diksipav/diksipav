I’m starting this journal on December 23, 2026, to track my work and progress each day. After almost a year and a half without a job, I’ve started to feel low at times, because my applications keep getting rejected, without any intro calls. On the other hand, I can’t put into words how happy I am that I discovered this side of software engineering and decided to take on this challenge. I’ll keep working on my own side projects, research, and blog posts, and keep preparing for interviews. The opportunities I have now come with long hiring processes, plus a visa wait on top (if I pass), so I’d love to work on something concrete while I prepare for interviews. If you think I could be a good fit for your project or team and need someone who can join soon, feel free to reach out. I’m open to full-stack, BE, systems, FDE, DevRel... though my long-term goal is probably a systems role.

#### 23.12.2026.

I actually didn’t work as hard or as much today as I'm used to. I still made quite a few changes to the [Tokio io_uring PR](https://github.com/tokio-rs/tokio/pull/8757), and I read [std vs Tokio mutex by pdiffley.dev](https://pdiffley.dev/blog/rust_tokio_vs_std_mutex). I want to go through that post one more time to make sure I understand everything. I also want to start writing a post on `io_uring`. I’ve learned a lot working on the Tokio PR, and there’s still so much to unpack and understand.

---

#### 24.12.2026.

Today and tomorrow aren’t great working days either, since I had to travel to Belgrade to finish some things. I only managed to read the System-Level I/O chapter of CS:APP for 2h. For the first time I understood the meaning of `.(dot)` and `..(dot dot)` dir entries. I also found out what the diff is between `size_t` and `ssize_t`, and solidified some other knowledge: Unix I/O model - all I/O on Linux/Unix is modeled as files - seq of bites (regular files, dirs, sockets, pipes, terminals). When an app opens a file, the kernel returns a small nonnegative integer called a file descriptor, which identifies the file in all subsequent operations on it. Fd is always the lowest int not already open in that process. Each process starts with three open files: stdin (fd 0), stdout (fd 1), and stderr (fd 2). Types of files ...

---

#### 25.12.2026.

Continued reading CSA:PP: unbuffered vs buffered reads/writes, `stat/fstat`, `readdir`, `POSIX`, `errnos`.
How kernel represent open files: descriptor table, file table, v-node table. File sharing (multiple simultaneous reads for example, or file sharing/copying between parent and child processes). I/O redirection: `dup2(oldfd, newfd)`. Short counts. `stat` file struct (file metadata) retrieved through `stat`, `lstat`, `fstat`.

I made sure to completely be sure about: `POSIX` specifies the interfaces (C APIs, shell and utilities) that a conforming OS must provide. A program that uses only those interfaces has source code that is portable across POSIX systems, once recompiled. POSIX standardized much of the Unix I/O model, and the certified UNIX specification builds on POSIX with extra requirements. POSIX says nothing about implementation details like `ABI`s or `syscalls`. It defines nterfaces, not implementation.

I finished the chapter and through endless chats with AI, I discovered [this post](https://lfg.popovicu.com/series/the-c-layer/why-c-is-the-linux-userspace-interface/). I was super happy to see that I knew almost everything it covers (from the CS:APP book and my earlier explorations, the new things were mostly `glibc`, `musl` and `Alpine` and the post clarifies nicely boundaries between Unix, POSIX, and C std). It’s funny how I know by heart what `%rax`, `%rdi`, `%rsi`, and `%rdx` are used for. I’ve spent quite a lot of time reading assembly over the past month or two. 

---

#### 26.12.2026.

I reread the [std vs Tokio mutex](https://pdiffley.dev/blog/rust_tokio_vs_std_mutex) post:

Tokio’s mutex uses a std mutex internally and adds its own overhead on top, so the std mutex is probably always faster. But speed isn’t the main reason to prefer it. Blocking briefly on a std mutex is fine, and it makes more sense than using Tokio’s mutex, which would add task switching for such a short wait.

The real difference shows up when a lock is held across an `.await`. Locking a std mutex blocks the whole thread until the lock is acquired. If a task holds the lock and then hits an `.await`, task will be suspended while holding the lock, and any other task that tries to lock the same mutex blocks its entire thread, possibly for a long time. Tokio’s `lock()` instead returns a future: while waiting for the lock, the task yields, so the thread can keep running other tasks.

The post shows how holding std lock over `.await` can cause a deadlock. Say there’s only one thread, and two tasks hold the same std mutex across an `.await`. The first task takes the lock and yields at the `.await`. The second task then tries to lock and blocks the only thread. The first task can never resume to release the lock, so both are stuck forever.

The compiler by default doesn’t always catch this. A std `MutexGuard` isn’t `Send`. Tokio’s multi-threaded runtime can resume a task on a different thread after any `.await`, so everything a future holds across an `.await` has to be `Send`, and `tokio::spawn` requires the whole future to be `Send`. Holding a std guard across an `.await` makes the future `!Send`, so spawning it fails to compile. But when a future never has to move between threads the same code compiles.

To make it an error everywhere, there’s the [must_not_suspend](https://doc.rust-lang.org/nightly/nightly-rustc/rustc_lint/builtin/static.MUST_NOT_SUSPEND.html) lint on nightly, and on stable there’s Clippy’s [await_holding_lock](https://rust-lang.github.io/rust-clippy/master/index.html#await_holding_lock), which can be denied in `Cargo.toml`:

```toml
[lints.clippy]
await_holding_lock = "deny"
```

The advice: use the std mutex by default, and configure the lint so holding it across an `.await` is always an error. That way you reach for Tokio’s mutex only when you really need to hold a lock across an `.await`.

---

Fixed few things in Tokio [io_uring](https://github.com/tokio-rs/tokio/pull/8757/changes/12240828faf25a0de3a5b459d5c09a1a34be49cd) PR.

---

Finished the last 25% of [rustlings](https://github.com/diksipav/rustlings).

---

Read [Async programming under Linux](https://unixism.net/loti/async_intro.html) post. 
I also went through the `read`, `select`, `poll`, and `epoll` man pages. I spent quite a while making sure I really understood the following.

`read` and `write` block by default. On sockets and pipes you can set `O_NONBLOCK`, so they return `EAGAIN` instead of blocking when the operation can't proceed immediately. 

`select`, `poll`, and `epoll` are I/O multiplexing calls, meaning that you can use one thread to handle many fds. They monitor a set of file descriptors and tell you when one or more are ready for I/O. For a ready fd, read/write won't block.

`select` and `poll` scale poorly. You pass the whole set of fds on every call and the kernel scans each one, so the cost grows with the number of fds. On Linux, `select` can't handle fd numbers >= 1024 ()! `epoll` keeps the interest list in the kernel, registered with `epoll_ctl`, and `epoll_wait` returns only the ready fds.

Regular files are a limitation though. `select` and `poll` always report them as ready, even though a read may still block on disk, and `epoll_ctl` fails with `EPERM` for them. Readiness API can be explained as: for sockets, pipes and ttys, a read depends on someone else sending data, **which may never happen**. A write depends on someone else consuming data. The kernel buffer can fill up if the peer reads slowly or never reads, and then the write has to wait for space. With regular files, neither side depends on a peer. The data to read is always there, though fetching it from disk can take time, and writes normally go into the page cache and complete right away, with the kernel flushing to disk later. That is why readiness API is meaningful for sockets, pipes and ttys, and not for regular files.

---

#### 27.12.2026.

Read Error Handling chapter of [Programming Rust](https://www.oreilly.com/library/view/programming-rust-2nd/9781492052586/) book, I needed to add some context to errors in my Tokio PR, so now was a good moment to spend a bit more time on this. Some of my notes follow.

Panic is per thread. There is a way to **catch stack unwinding**, allowing the thread to survive and continue running (Rust tests use this). Aborting happens on stack overflow, double panic (a `Drop` panics while the thread is already unwinding), allocation failure, and when `panic = "abort"` is set. The first thing a panicking thread does, before unwinding or aborting, is call the panic hook. The default hook writes the message and location to `stderr`, plus a backtrace if `RUST_BACKTRACE` is set. Use `std::panic::set_hook()` to replace it, for example to log panics through the tracing crate.

Std's error types implement `std::error::Error` trait. Rust doesn't have exceptions, instead it uses the `Result` type. Result is `#[must_use]`, so the compiler warns if we ignore one. Use `err.downcast_ref::<T>()` on a `dyn Error` or `anyhow` error to check whether an error is a specific type T.

The main function can return any type that implements the `std::process::Termination` trait. This trait has a single `report()` method, returning an `ExitCode`, that Rust calls on main's return value when main finishes. 

Use `anyhow` mainly in apps, avoid in libs. Custom errors vs `thiserror`.

---

Read the half of [Data intensive applications](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/) 1st chapter: `OLTP` vs `OLAP` (traditional OLAP vs real-time analytics like ClickHouse): different queries, different use cases, different optimizations needed. Data warehouses. `ETL`( `extract-transform-load`). It is common that in microservice arch there is a separate DB per microservice. Data lakes (Avro, Parquet file formats): centralised data repos consisting of raw data in any format. Data lakes don't impose any schema, file formats etc, can be implemented with object stores. Warehouses are optimized for analytical queries that scan and aggregate huge amounts of data.

Cloud services vs self-hosted systems (self-hosted systems often run off-the-shelf software instead of building everything custom). Loads vary over time, especially in analytical systems, where running a query needs lots of resources at once and then they can all sit idle. Vendor lock-in is an issue with cloud services, as there are no API standards. Cloud-native systems are often multitenant. Spark is a distributed analytics framework. Snowflake is a cloud-based analytical DB (data warehouse).

I still have many questions, like: What exactly is RAID? What are virtual disks and when/where are they used?

---

Rebased on master and fixed conflicts for [Tokio io_uring PR](https://github.com/tokio-rs/tokio/pull/8757?overview=false).

Up until now, I’d been viewing Tokio files in the Zed editor on my Mac, so all the Linux-only code (the code I was working on) was grayed out as inactive, since rust-analyzer analyzes code for the platform it runs on. I did use an OrbStack Linux VM to run tests and some mini examples to check my Tokio changes. I finally set everything up, and now I’m opening the Tokio repo in Zed as a remote project. I can see all the magic the language server brings! Sadly, I can’t explain how all this works yet. AI helped a lot.


#### 28.12.2026.

Read [select, poll, epoll](https://jvns.ca/blog/2017/06/03/async-io-on-linux--select--poll--and-epoll/#signal-driven-i-o-is-this-a-thing-people-use) by Julia Evans and checked deeper with AI and web search the following stuff.

`Epoll` supports two completely different ways of telling your application that I/O is available: `level-triggered (LT)` and `edge-triggered (ET)`.

**Level-trigerred Notification** tells you about I/O state: `epoll_wait()` reports a file descriptor as ready as long as data is available to read (or space is available to write). Every call to `epoll_wait()` will keep telling you the fd is ready until you drain the data. As long as data sits unread in the buffer, every `epoll_wait()` keeps returning that fd as ready. It is safe to read partial data and use blocking fds.

**Edge-Triggered Notification (EPOLLET)** tells you about I/O event: `epoll_wait()` reports a file descriptor as ready only when a new I/O event occurs since the previous `epoll_wait()`. If data arrived and you did not read it all, `epoll_wait()` will NOT notify you again — unless more data arrives. If you read only part of the data on the first ready notification, the rest is silently stuck in the buffer with no more notifications. This means with edge-triggered mode, when you get a ready notification, you must read all available data immediately — keep reading until the system call returns `EAGAIN` or `EWOULDBLOCK`. That’s the signal that the buffer is empty. In ET mode, always wrap your read/write calls in a while() loop and break only when you get `EAGAIN` or `EWOULDBLOCK`. Any other exit from the loop (like reading a fixed number of bytes) risks leaving data in the buffer with no notification. With LT you never have to drain the fd in a loop, so you never make the extra read that would find an empty buffer and block.

---

Read Beej's [What is a socket?](https://beej.us/guide/bgnet/html/split/what-is-a-socket.html) chapter.
There are many types of sockets. He talked here about **Internet Sockets**, which can further be classified as 
**Stream sockets** (they use TCP) or **Datagram sockets** (connectionless, they use UDP) (there are more variants of internet sockets).

---

Opened a Tokio PR documenting a busy-loop in [UnixDatagram::send_to](https://github.com/tokio-rs/tokio/pull/9003). I spent a good part of the day tracing and understanding the system calls with `strace` on Linux, running the same repro on macOS, and reading the kernel's [unix_dgram_poll](https://github.com/torvalds/linux/blob/master/net/unix/af_unix.c#L3176) to see why an unconnected `UnixDatagram` keeps the CPU busy while a connected one sleeps: 

On Linux, when an unconnected `UnixDatagram` sends to a receiver that doesn't read, the receiver's queue fills up. The underlying `sendto` call then fails with `EAGAIN`. Tokio waits for readiness, but `epoll_pwait` immediately reports `EPOLLOUT` again, because `unix_dgram_poll` only checks whether the sender's own buffer has space. An unconnected socket has no fixed peer, since the destination is given per call, so the kernel can't check the receiver's queue. The next `sendto` fails with `EAGAI`N again, and this cycle keeps the CPU busy.

With connect followed by send, the socket has a fixed peer. `unix_dgram_poll` then also checks the peer's queue, so the socket isn't reported as writable until the receiver reads and makes room, and the task sleeps meanwhile.

---

Read 25% of [Tokio tutorial](https://tokio.rs/tokio/tutorial): Tasks in Tokio are very lightweight. Under the hood, they require only a single allocation and **64 bytes** of memory.
- **Bounded by 'static (T: 'static)**:  It says the type holds no borrowed references that expire sooner than the end of the program. So a value of that type would be fine to keep around forever, though it doesn't have to be.
- **Annotated by 'static (&'static T)**: reference to sth that is never freed (a string literal, a static item, a leaked mem).

---

#### 29.12.2026.

Started the day with Niko Matsakis [2027 will be a pivotal year for Rust](https://smallcultfollowing.com/babysteps/blog/2026/12/21/reflecting-on-2026/) post. Whenever I see Niko's name I get into the dreaming mode of how beautiful is if your job is to design programming languages. Rust embraices pragmatism over purity. Interesting: [Verify Rust Standard Library Effort](https://model-checking.github.io/verify-rust-std/).

---

Practised [Rate limiter system design](https://www.hellointerview.com/learn/system-design/problem-breakdowns/distributed-rate-limiter): "fail-open" vs "fail-closed". `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`, `Retry-After`. Prefixing non-standard HTTP headers with `X-` is deprecated. Clients: ID, IP, API key. Algorithms:
- fixed window counter (downside: boundary effects),
- sliding window log (downside is mem usage),
- sliding window counter (2 counters per client: for the prev and the curr window, downside: approximation and using math),
- token bucket (tokens, last_refill_time).

Redis has automatic cleanup (`EXPIRE`) and atomic operations (`MULTI/EXEC`), is highly available, and includes replication for its sharded instances. Scale to multiple Redis instances with **consistent hashing** or use **Redis Cluster** (16,384 hash slots). To minimize latency overhead, the API gateway could maintain a pool of persistent TCP connections. Hot keys. Dynamic rule configuration: a dedicated DB and a poll-based approach (the gateway periodically queries the DB), or `ZooKeeper` (or `Redis` pub/sub) and a push-based approach.

Also read Cloudflare [Global rate limiting](https://blog.cloudflare.com/global-rate-limiting/) (and [this](https://blog.cloudflare.com/rate-limiting/), and [this](https://blog.cloudflare.com/counting-things-a-lot-of-different-things)): Cloudflare edge servers used to run on `NGINX`, now they run on [Pingora](https://github.com/cloudflare/pingora). Pingora eliminates use of `Lua` scripting. Cloudflare RL uses sliding window aproximate algorithm and memcached. To further optimize they update counters asynchronously and only store/check a map of blocked clients to see if specific client is blocked at the moment, this map can be stored on each server and asynchronously updated. Rate limiting based on IP always hit the same data center in Cloudflare anycast, in this case rate limit counters work independently per data centers. 

**Global rate limiting** works across data centers. There is hierarchy of counters: local counters in servers, they are aggregated in counters per data center, and these are forwarded to the region tier which are then shared between regions. Only some local counters become global, and they subscribe to higher tiers to get updated to aggregated values.

---

Read 30% of Chapter 19 (Concurrency) of the [Programming Rust](https://www.oreilly.com/library/view/programming-rust-2nd/9781492052586/) book. Panics are safe and per-thread: a panic in one thread doesn’t crash the others, and the parent sees it as an `Err` from `join()`. `Rayon` uses work-stealing and a pool of worker threads across which it balances work. A parallel call like `reduce_with` returns only after all of its parallel work has finished, so the closures can safely borrow local data.

Channels transfer ownership of data from the sender thread to the receiver thread. Message passing means no need for shared memory and locks. Rust channels are fast because sending just moves a value (a shallow copy of a few bytes); heap data is never copied. Rust channels are carefully optimized, and the underlying queues are mostly lock-free. A problem can arise if the sender sends data much faster than the receiver can consume it: an unbounded `mpsc::channel()` grows uncontrollably and can use up all the system’s memory. That’s why `mpsc::sync_channel(cap)` exists: similarly to Unix pipes, when the channel is full, the sender blocks until there is space in it.

#### 30.12.2026. and 31.12.2026.

I tried to understand how async Rust works, both at a high level and under the hood. I'll need a few more days (or weeks) on it. I want to build my own Future and executor and read through Tokio's code so it all clicks. I still need to build better understanding of it all in order to be able to write anything.

I also had a few rough days because my dad drinks, often from the moment he wakes up. Over the past year I've been living in my hometown with him to save money. I spent 20 years doing my best to avoid this place, which is widely known for its sheer abundance of utterly awful people, and my childhood here was anything but nice. At least I've come to completely understand why some people decide to move to the woods, away from society. The nature here is superb, tho.

#### 01.01.2027.

It's a New Year! I was reading today about async and also spent time on understaing `io_uring` better, how it works under the hood and how `mmap` works as my understanding of virtual mem is still not solid. `io_uring` best plus is due to avoiding many system calls. Under the hood it uses 2 shared queues (submission and completion q). `io_uring_enter()` syscall is used to notify kernel if one or more `SQE` are added to the submission q. This syscall doesn't need to be called after every push to the queue. This is great but it can be even greater! Kernel is able to poll and check the submission q for new entries, so `io_uring_enter()` can completely be avoided. These 2 queues are shared `mmap`ed between kernel and processes.
