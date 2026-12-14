Hi, I am a software engineer with 8 yoe, primarily in FE and full-stack development, and I’m now transitioning into systems and backend engineering. Over the past year, I have deliberately built the foundations for this transition through intensive study of computer architecture, operating systems, data structures and algorithms, alongside hands-on work with Rust, C, and systems-oriented projects. That said, I’m also happy to continue with full-stack work for some more time. My main goal was to deepen my understanding of how systems work under the hood, which makes me a better engineer in any role. [Skip the intro and jump to Recent Focus ↓](#recent-focus)

My background combines product-oriented software experience with an early foundation in electronics. I graduated from a specialized mathematics high school in Belgrade with a 4.75/5 average and earned a degree in Electronics from the University of Belgrade with a 9/10 average, achieved while dealing with double vision and a difficult family situation. Before moving into software in 2017, I worked for 2 years as a silicon designer.

I enjoy understanding how software interacts with the OS and the hardware beneath it. I am particularly interested in compilers, operating systems, infrastructure, distributed systems, databases, developer tools, performance, and embedded systems, and I am open to exploring other areas where my background and interests would be a strong fit.

In my most recent role at Gel, a database startup building a modern data platform on top of PostgreSQL, I worked as a tooling and AI engineer. I built SDKs and AI-related solutions in TypeScript and Python, while working closely with a product whose core involved database, query language, client libraries, and developer tooling. Working in that environment deepened my interest in systems engineering, motivated me to learn Rust, and led me to become actively involved in open source.

Although much of my prior experience was in JS and TS, I've spent the past year closing foundational gaps. I initially focused on Rust roles, but I realized that my core interest is not a particular language. What I enjoy most is understanding complex systems, reasoning about their design, and helping drive their development.

As I have deepened my understanding, I have come to see programming languages primarily as tools. What interests me about them is how runtimes work, why languages are designed the way they are, what are pros and cons of different paradigms...

Previously, I had a problem with JavaScript because I felt that too much is abstracted away. For a long time, I looked for a JS book or course that would explain what a socket or port is, or how the file system works. Finally, I realised this isn't a JS book responsibility. I appreciate JS, Node, and the vast world of the web and browsers much more now. That said, I still believe that systems work will make me a stronger engineer (well `libuv` is still written in C).

I am naturally curious, but I also recognize the importance of choosing a direction and growing deeply within it. I am now looking for a role where I can apply my product-engineering experience, continue deepening my systems knowledge, and contribute to challenging infrastructure or backend problems.

## Recent Focus

- Practising algorithms and data structures daily. Also system design.
- Completed the [Rust Book](https://rust-book.cs.brown.edu/), [Async Rust](https://rust-lang.github.io/async-book/intro.html), and first 2 chapters of [Rust Atomics and Locks](https://marabos.nl/atomics/).
- Mara Bos's book is such a gem, but I realised in order to trully mentalise it I lack many other concepts which got me into `CS:APP` and `OSTEP`. For the past few months, I’ve been trying to read these every morning for a few hours.
- Before these I read [Designing Data-Intensive Applications (Kleppmann)](https://www.amazon.com/Designing-Data-Intensive-Applications-Reliable-Maintainable/dp/1449373321). Looking back, I think I should have read `CS:APP` firsty. The good news is that a new edition of Kleppmann’s book is on the way, and I definitely plan to reread it. For anyone who does not know, a refreshed edition of `CS:APP` is also expected in 2027.
- Regularly following engineering blogs. I find it difficult to commit upfront to a single specialization, but I expect my expertise to develop naturally as I find a role that aligns with my interests.

## Exploration & Contributions

Recently created my first [Tokio PR](https://github.com/tokio-rs/tokio/pull/8757).

Researched [Meilisearch](https://www.meilisearch.com/), [Zed editor](https://zed.dev/), [SlateDB](https://slatedb.io/) projects and rust language itself. 

Researched Rust compiler internals, incremental compilation, autodiff, hierarchy of Sized traits... Paused this for now as I have to focus on finding a job.

## Key projects

**Rust**: A small [priority auction marketplace for VM compute hours](https://github.com/diksipav/vmbid) where users can send HTTP requests to buy VM hours, and providers can send requests to sell resources. The system matches buyers with available supply, always prioritizing those willing to pay the highest price. It is designed to handle high concurrency, and if multiple buyers submit requests at the same price, the system serves them in the order their requests were received, using an atomic sequence counter to ensure fairness.

**Go**:[e-commerce-webhooks](https://github.com/diksipav/e-commerce-webhooks) is a webhooks delivery service, that allows merchants to subscribe to events happening in their store (e.g., orders, shipments). Merchants can register webhooks with a URL and a list of events they want to receive, and this service will deliver notifications to those URLs when the events occur.

**Node**: WIP. Started building an [Instagram-like](https://github.com/diksipav/my-insta) app for fun. The goal is to gradually expand this project and make it increasingly production-ready while learning through practical decisions and trade-offs. Planned areas include session-based authentication, PostgreSQL for persistent data, media storage with Amazon S3 using multipart uploads and presigned URLs... I may implement performance-critical components in Rust.
