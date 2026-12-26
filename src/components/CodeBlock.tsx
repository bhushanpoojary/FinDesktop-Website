import { useState, type ReactNode } from 'react';
import Icon from './Icon';
import './CodeBlock.css';

type Language = 'json' | 'javascript' | 'typescript' | 'bash' | 'tsx' | 'css' | 'html';

interface CodeBlockProps {
  code: string;
  language?: Language;
  title?: string;
  showLineNumbers?: boolean;
}

// Each capture group maps to a token class. A single pass means one rule can
// never re-highlight the markup produced by another.
const SCRIPT: [RegExp, string[]] = [
  /(\/\/.*$|\/\*[\s\S]*?\*\/)|('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`)|\b(import|from|const|let|var|function|return|if|else|for|while|class|interface|type|export|default|async|await|new|extends|implements)\b|\b([A-Za-z_$][\w$]*)(?=\()|\b(\d+(?:\.\d+)?)\b/gm,
  ['comment', 'string', 'keyword', 'fn', 'number'],
];

const GRAMMARS: Record<Language, [RegExp, string[]]> = {
  javascript: SCRIPT,
  typescript: SCRIPT,
  tsx: SCRIPT,
  json: [
    /(\/\/.*$)|("(?:\\.|[^"\\\n])*"(?=\s*:))|("(?:\\.|[^"\\\n])*")|\b(true|false|null)\b|(-?\b\d+(?:\.\d+)?\b)/gm,
    ['comment', 'key', 'string', 'keyword', 'number'],
  ],
  bash: [/((?<![^\s])#.*$)|('[^'\n]*'|"[^"\n]*")/gm, ['comment', 'string']],
  css: [/(\/\*[\s\S]*?\*\/)|([\w-]+(?=\s*:))|(#[\da-fA-F]{3,8}\b)/gm, ['comment', 'key', 'number']],
  html: [/(<!--[\s\S]*?-->)|("[^"\n]*")|(<\/?[\w-]+)/gm, ['comment', 'string', 'keyword']],
};

const highlight = (code: string, language: Language): ReactNode[] => {
  const [pattern, classes] = GRAMMARS[language];
  const nodes: ReactNode[] = [];
  let last = 0;

  for (const match of code.matchAll(pattern)) {
    const group = match.slice(1).findIndex((value) => value !== undefined);
    nodes.push(
      code.slice(last, match.index),
      <span key={match.index} className={`tok-${classes[group]}`}>
        {match[0]}
      </span>,
    );
    last = match.index + match[0].length;
  }
  nodes.push(code.slice(last));

  return nodes;
};

const CodeBlock = ({ code, language = 'javascript', title, showLineNumbers = false }: CodeBlockProps) => {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <div className="code-block">
      <div className="code-block__header">
        <span className="code-block__dots" aria-hidden="true" />
        <span className="code-block__title">{title ?? language}</span>
        <button type="button" className="code-block__copy" onClick={copyToClipboard}>
          <Icon name={copied ? 'check' : 'copy'} size={14} />
          <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre tabIndex={0}>
        <code className={`language-${language}`}>
          {showLineNumbers
            ? code.split('\n').map((line, index) => (
                <span key={index} className="code-block__line">
                  {highlight(line, language)}
                  {'\n'}
                </span>
              ))
            : highlight(code, language)}
        </code>
      </pre>
    </div>
  );
};

export default CodeBlock;
