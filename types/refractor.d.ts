// refractor v3 (used internally by react-syntax-highlighter) ships no types.
declare module "refractor" {
  type Syntax = ((prism: { languages: Record<string, unknown> }) => void) & {
    displayName: string;
    aliases: string[];
  };
  const refractor: {
    register(syntax: Syntax): void;
    registered(language: string): boolean;
    alias(name: string, alias: string | string[]): void;
  };
  export default refractor;
}
