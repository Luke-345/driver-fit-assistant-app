import React from "react";

interface FormattedLineProps {
  text: string;
}

/**
 * Renders inline **bold** segments cleanly without leaving raw markdown asterisks.
 * Keeps each specification readable on its own line.
 */
export const FormattedLine: React.FC<FormattedLineProps> = ({ text }) => {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);

  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
          const inner = part.slice(2, -2);
          return (
            <strong key={idx} className="font-semibold text-[#113022]">
              {inner}
            </strong>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
};
