import {Composition, registerRoot} from "remotion";
import {Main} from "./Main";
import {Demo04} from "./Demo04";
import {DemoPro} from "./DemoPro";
import {Cover05, Cover34v5} from "./Cover05";
import {CoverV2_34, CoverV2_43} from "./CoverV2";

const Root: React.FC = () => (
  <>
    <Composition id="CoverV2v" component={CoverV2_34}
      durationInFrames={150} fps={30} width={1200} height={1600}/>
    <Composition id="CoverV2h" component={CoverV2_43}
      durationInFrames={150} fps={30} width={1600} height={1200}/>
    <Composition id="Cover05" component={Cover05}
      durationInFrames={150} fps={30} width={1600} height={1200}/>
    <Composition id="Cover34v5" component={Cover34v5}
      durationInFrames={150} fps={30} width={1200} height={1600}/>
    <Composition id="DemoPro" component={DemoPro}
      durationInFrames={660} fps={30} width={1920} height={1080}/>
    <Composition id="Demo04" component={Demo04}
      durationInFrames={330} fps={30} width={1920} height={1080}/>
    <Composition id="Ep05MOS" component={Main}
    durationInFrames={11741} fps={30} width={1920} height={1080}/>
  </>
);

registerRoot(Root);
