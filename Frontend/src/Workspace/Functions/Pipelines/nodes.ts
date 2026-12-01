import type { ComponentNode, ContentNode, Props, TextNode } from "../../../Core/Types";

export const createTextNode = (text: string): TextNode => ({ kind: "text", text });

export const createComponentNode = (
  name: string,
  props: Props,
  children: ContentNode[],
  items: ContentNode[][] | null = null,
): ComponentNode => ({ kind: "component", name, props, children, items });
