import {Composition, registerRoot} from "remotion";
import {Main} from "./Main";

const Root: React.FC = () => (
  <>
    <Composition id="Ep07Flow" component={Main}
      durationInFrames={6657} fps={30} width={1920} height={1080}/>
    <Composition id="Test3D" component={Main}
      durationInFrames={300} fps={30} width={1920} height={1080}/>
  </>
);

registerRoot(Root);
