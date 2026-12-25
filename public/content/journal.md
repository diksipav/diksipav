I’m starting this journal on December 23, 2026, to track my work and progress each day. After almost a year and a half without a job, I’ve started to feel low at times, because my applications keep getting rejected, without any intro calls. On the other hand, I can’t put into words how happy I am that I discovered this side of software engineering and decided to take on this challenge. I’ll keep working on my own side projects, research, and blog posts, and keep preparing for interviews. The opportunities I have now come with long hiring processes, plus a visa wait on top (if I pass), so I’d love to work on something concrete while I prepare for interviews. If you think I could be a good fit for your project or team and need someone who can join soon, feel free to reach out. I’m open to full-stack, BE, systems, FDE, DevRel... though my long-term goal is probably a systems role.

#### 23.12.2026.

I actually didn’t work as hard or as much today as I'm used to. I still made quite a few changes to the [Tokio io_uring PR](https://github.com/tokio-rs/tokio/pull/8757), and I read [std vs Tokio mutex by pdiffley.dev](https://pdiffley.dev/blog/rust_tokio_vs_std_mutex). I want to go through that post one more time to make sure I understand everything. I also want to start writing a post on `io_uring`. I’ve learned a lot working on the Tokio PR, and there’s still so much to unpack and understand.

#### 24.12.2026.

Today and tomorrow aren’t great working days either, since I had to travel to Belgrade to finish some things. I only managed to read the System-Level I/O chapter of CS:APP for 2h. For the first time I understood the meaning of `.(dot)` and `..(dot dot)` dir entries. I also found out what the diff is between `size_t` and `ssize_t`, and solidified some other knowledge: Unix I/O model - all I/O on Linux/Unix is modeled as files (regular files, dirs, sockets, pipes, terminals). When an app opens a file, the kernel returns a small nonnegative integer called a file descriptor, which identifies the file in all subsequent operations on it. FD is always the lowest int not already open in that process. Each process starts with three open files: stdin (FD 0), stdout (FD 1), and stderr (FD 2). Types of files ...

#### 25.12.2026.

Continued reading CSA:PP: unbuffered vs buffered reads/writes, `stat/fstat`, `readdir`, `POSIX`, `errnos`.
How kernel represent open files: descriptor table, file table, v-node table. File sharing (multiple simultaneous reads for example, or file sharing/copying between parent and child processes). I/O redirection: `dup2`. Short counts. `stat` file struct (file metadata) retrieved through `stat`, `lstat`, `fstat`.

I made sure to completely be sure about: `POSIX` specifies the interfaces (C APIs, shell and utilities) that a conforming OS must provide. A program that uses only those interfaces has source code that is portable across POSIX systems, once recompiled. POSIX standardized much of the Unix I/O model, and the certified UNIX specification builds on POSIX with extra requirements. POSIX says nothing about implementation details like `ABI`s or `syscalls`. It defines nterfaces, not implementation.

I finished the chapter and through endless chats with AI, I discovered [this post](https://lfg.popovicu.com/series/the-c-layer/why-c-is-the-linux-userspace-interface/). I am super happy as I already knew everything mentioned in the post (from the CS:APP book and previous explorations). I was super happy to see that I knew almost everything it covers (from the CS:APP book and my earlier explorations, the new things were mostly `glibc`, `musl` and `Alpine` and the post clarifies nicely boundaries between Unix, POSIX, and C std). It’s funny how I know by heart what `%rax`, `%rdi`, `%rsi`, and `%rd`x are used for. I’ve spent quite a lot of time reading assembly over the past month or two. I'm very excited about the follow-up posts.

#### 26.12.2026.
