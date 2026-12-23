/**
 * Outlines of the two icons of the copy button. They are drawn here instead of coming from an icon font, because a font
 * for two icons costs a request, and without it the button looks empty.
 */
const OUTLINES = {
  copy: "M9 9h10v10H9zM5 15V5h10",
  check: "M5 12.5l4.5 4.5L19 7.5",
};

/**
 * Icon of the copy button. It turns into a check mark right after the link is copied.
 *
 * @param props.copied - Whether the link has just been copied.
 * @returns The rendered SVG, hidden from screen readers because the button already has a title.
 */
export const CopyIcon = ({ copied }: Readonly<{ copied: boolean }>) => {
  const icon = copied ? "check" : "copy";

  return (
    <svg
      data-icon={icon}
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={OUTLINES[icon]} />
    </svg>
  );
};
