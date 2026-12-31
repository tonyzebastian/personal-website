// Your green highlight link, for links inside running text.
export default function HighlightLink({ href, children, onClick }) {
  return (
    <a
      href={href}
      onClick={onClick}
      target="_blank"
      rel="noopener noreferrer"
      // Takes the size of the text it sits in (base styles fix links at 15px).
      className="rounded-sm bg-highlight text-[length:inherit] px-1 text-highlight-ink transition-colors hover:bg-highlight-strong"
    >
      {children}
    </a>
  );
}
