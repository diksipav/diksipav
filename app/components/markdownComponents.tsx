import type { Components } from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import vscDarkPlus from "@/lib/vsc-dark-plus";
import "@/lib/prism-gas"; // AT&T x86-64 assembly highlighting for ```asm blocks

// Shared ReactMarkdown overrides, so blog posts, the journal, and the cover
// letter render tables and code blocks the same way.
const markdownComponents: Components = {
  // Let wide tables scroll sideways on small screens.
  table({ node, ...props }) {
    return (
      <div className="table-wrapper">
        <table {...props} />
      </div>
    );
  },
  // Fenced code blocks with a language get syntax highlighting (and the
  // theme's padding); inline code stays a plain <code>.
  code({ node, className, children, ...props }) {
    const match = /language-(\w+)/.exec(className || "");
    return match ? (
      <SyntaxHighlighter style={vscDarkPlus} language={match[1]} PreTag="div">
        {String(children).replace(/\n$/, "")}
      </SyntaxHighlighter>
    ) : (
      <code className={className} {...props}>
        {children}
      </code>
    );
  },
};

export default markdownComponents;
