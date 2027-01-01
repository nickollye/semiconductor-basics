import {Composition, registerRoot} from "remotion";
import {Main} from "./Main";

const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* 半导体基础 01 · 晶体与晶格（横屏完整版 1920x1080） */}
      <Composition
        id="Ep01Full"
        component={Main}
        durationInFrames={5780}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};

registerRoot(RemotionRoot);
