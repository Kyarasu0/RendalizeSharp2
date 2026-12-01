import type { ContentComponent } from "../ComponentTypes";
import { Marker } from "../../Workspace/Components/1-Atoms/01-Marker/Marker";
import { LineTitle } from "../../Workspace/Components/1-Atoms/02-LineTitle/LineTitle";
import { SubTitle } from "../../Workspace/Components/1-Atoms/04-SubTitle/SubTitle";
import { Paragraph } from "../../Workspace/Components/1-Atoms/05-Paragraph/Paragraph";
import { LineBreak } from "../../Workspace/Components/1-Atoms/14-LineBreak/LineBreak";
import { CodeBlock } from "../../Workspace/Components/1-Atoms/12-CodeBlock/CodeBlock";
import { Icon } from "../../Workspace/Components/1-Atoms/07-Icon/Icon";
import { CheckList } from "../../Workspace/Components/2-Molecules/01-CheckList/CheckList";
import { IconList } from "../../Workspace/Components/2-Molecules/02-IconList/IconList";
import { BulletList } from "../../Workspace/Components/2-Molecules/03-BulletList/BulletList";
import { JumpChatStack } from "../../Workspace/Components/2-Molecules/08-JumpChatStack/JumpChatStack";
import { Stack } from "../../Workspace/Components/2-Molecules/07-Stack/Stack";
import { ColorIcon } from "../../Workspace/Components/2-Molecules/04-ColorIcon/ColorIcon";
import { NormalCard } from "../../Workspace/Components/3-Organisms/01-NormalCard/NormalCard";
import { ProjectsList } from "../../Workspace/Components/3-Organisms/11-ProjectsList/ProjectsList";
import { Timeline } from "../../Workspace/Components/3-Organisms/10-Timeline/Timeline";
import { ZipUploadPanel } from "../../Workspace/Components/3-Organisms/02-ZipUploadPanel/ZipUploadPanel";

// md から呼べるコンポーネント(名前 → 部品)
const builtInComponents: Record<string, ContentComponent> = {
  Paragraph,
  LineTitle,
  SubTitle,
  Marker,
  Icon,
  CodeBlock,
  LineBreak,
  CheckList,
  IconList,
  BulletList,
  ColorIcon,
  Stack,
  JumpChatStack,
  Timeline,
  ProjectsList,
  NormalCard,
  ZipUploadPanel,
};

// 使う人が Extensions/ に置いた部品を、自動で足す(export した関数の名前で呼べる)
const extensionModules = import.meta.glob<Record<string, unknown>>("../../Extensions/**/*.tsx", {
  eager: true,
});

const extensionComponents: Record<string, ContentComponent> = {};

for (const extensionModule of Object.values(extensionModules)) {
  for (const [name, exported] of Object.entries(extensionModule)) {
    if (typeof exported === "function") {
      extensionComponents[name] = exported as ContentComponent;
    }
  }
}

export const ComponentsRegistry: Record<string, ContentComponent> = {
  ...builtInComponents,
  ...extensionComponents,
};
