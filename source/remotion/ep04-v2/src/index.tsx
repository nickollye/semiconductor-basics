import {Composition, registerRoot} from "remotion";
import {Main} from "./Main";
import {Cover, Cover34} from "./Cover";

const Root: React.FC = () => (
  <>
    <Composition id="Ep04V2" component={Main}
      durationInFrames={11287} fps={30} width={1920} height={1080}/>
    <Composition id="Cover43" component={Cover}
      durationInFrames={150} fps={30} width={1600} height={1200}/>
    <Composition id="Cover34" component={Cover34}
      durationInFrames={150} fps={30} width={1200} height={1600}/>
  </>
);

registerRoot(Root);
