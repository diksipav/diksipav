import refractor from "refractor";

// Prism has no grammar for GNU assembler / AT&T syntax x86-64 assembly
// (its `nasm` grammar is Intel syntax with `;` comments). This adds one and
// registers it under the names used in the blog posts: ```asm, ```gas, ```att.
//
// Token names map to colours in lib/vsc-dark-plus.ts.

type PrismLike = { languages: Record<string, unknown> };

function gas(Prism: PrismLike) {
  Prism.languages.gas = {
    comment: /#.*/,
    string: /"(?:\\.|[^"\\\r\n])*"/,
    // `acquire:` or `.retry:` at the start of a line
    label: {
      pattern: /(^[ \t]*)[A-Za-z_.$][\w.$]*:/m,
      lookbehind: true,
      greedy: true, // match against whole lines, so only the first word counts
      alias: "function",
    },
    // `.text`, `.globl main`, ...
    directive: {
      pattern: /(^[ \t]*)\.[A-Za-z_]\w*\b/m,
      lookbehind: true,
      greedy: true, // match against whole lines, so only the first word counts
      alias: "property",
    },
    // The instruction, with an optional `lock` / `rep` prefix:
    // `movq`, `lock cmpxchgq`, `jnz`, `pause`, ...
    mnemonic: {
      pattern:
        /(^[ \t]*)(?:(?:lock|rep|repe|repne|repz|repnz)[ \t]+)?[A-Za-z][A-Za-z0-9]*\b(?!:)/m,
      lookbehind: true,
      greedy: true, // match against whole lines, so only the first word counts
      alias: "keyword",
    },
    // `%rax`, `%eax`, `%rip`, ...
    register: {
      pattern: /%[A-Za-z][A-Za-z0-9]*/,
      alias: "variable",
    },
    // `$1`, `$-8`, `$0x10`
    immediate: {
      pattern: /\$-?(?:0x[\da-fA-F]+|\d+)\b/,
      alias: "number",
    },
    // displacements like the `10` in `10(%rax)`
    number: /\b(?:0x[\da-fA-F]+|\d+)\b/,
    punctuation: /[(),]/,
  };
}
gas.displayName = "gas";
gas.aliases = ["asm", "att", "x86asm"];

refractor.register(gas);
// refractor v3 ignores `aliases` on register, so map them explicitly.
refractor.alias("gas", gas.aliases);
