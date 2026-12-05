import { createCn } from "cn/config";

// Teach class merging about the DESIGN.md type scale so `text-label` (size)
// and `text-ch1` (color) never cancel each other out.
export const cn = createCn({
  extend: {
    classGroups: {
      "font-size": [
        { text: ["display", "h2", "h3-lg", "h3", "stat", "body-lg", "body", "small", "label"] },
      ],
    },
  },
});
