import React from "react";

const cjkSegmentPattern =
  /([\u3000-\u303f\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff\uff00-\uffef\uac00-\ud7af]+)/g;
const cjkOnlyPattern =
  /^[\u3000-\u303f\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff\uff00-\uffef\uac00-\ud7af]+$/;

export function InlineCjkText({
  text,
  className = "font-story-cn",
}: {
  text: string;
  className?: string;
}) {
  return (
    <>
      {text.split(cjkSegmentPattern).map((segment, index) =>
        cjkOnlyPattern.test(segment) ? (
          <span key={`${segment}-${index}`} className={className}>
            {segment}
          </span>
        ) : (
          segment
        )
      )}
    </>
  );
}
