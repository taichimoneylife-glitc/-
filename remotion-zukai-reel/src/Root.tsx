import { ShogakuTalk, SHOGAKU_TALK_FRAMES } from "./shogaku/ShogakuTalk";
import { TalkTelopDemo, TALK_DEMO_FRAMES } from "./telop/TalkTelopDemo";
import { DecoTest } from "./telop/DecoTest";
import { Composition } from "remotion";
import { MoneyReel } from "./MoneyReel";
import { NisaReel } from "./NisaReel";
import { NisaMindMap } from "./scenes/NisaMindMap";
import { CarLoanReel, CAR_TOTAL_FRAMES } from "./CarLoanReel";
import { CarMindMap, CAR_MINDMAP_FRAMES } from "./scenes/CarMindMap";
import { SampleSlide, SAMPLE_FRAMES } from "./scenes/SampleSlide";
import { CarReel, CAR_REEL_FRAMES } from "./CarReel";
import { BoxTree, BOXTREE_FRAMES } from "./scenes/BoxTree";
import { CarDiagramReel, CAR_DIAGRAM_FRAMES } from "./CarDiagramReel";
import { CarSyncReel, CAR_SYNC_FRAMES } from "./CarSyncReel";
import { CarReelV2, CAR_V2_FRAMES } from "./CarReelV2";
import { CarReelV3, CAR_V3_FRAMES } from "./CarReelV3";
import { CarReelV4, CAR_V4_FRAMES } from "./CarReelV4";
import { CarReelV5, CAR_V5_FRAMES } from "./CarReelV5";
import { ToushiReel, TOUSHI_FRAMES } from "./ToushiReel";
import { TalkReel, TALK_FRAMES } from "./TalkReel";
import { GanReel, GAN_FRAMES } from "./GanReel";
import { GanReel2, GAN2_FRAMES } from "./GanReel2";
import { NenmatsuReel, NEN_FRAMES } from "./NenmatsuReel";
import { AeOverlayReel, AE_FRAMES } from "./AeOverlayReel";
import { IgTreeReel, IG_FRAMES } from "./IgTreeReel";
import { KabeReel, KABE_FRAMES } from "./KabeReel";
import { InfureReel, INFURE_FRAMES } from "./InfureReel";
import { TalkMotionLand, LAND_FRAMES } from "./TalkMotionLand";
import { TalkReelTaichi, TALKT_FRAMES } from "./TalkReelTaichi";
import { NisaSozokuDesign, NISA_DESIGN_FRAMES } from "./NisaSozokuDesign";
import { NisaSozokuReel, NISA_FRAMES } from "./NisaSozokuReel";
import { Hatarakizon, HATARAKIZON_FRAMES } from "./Hatarakizon";
import { KabeBranch, KABEBRANCH_FRAMES } from "./KabeBranch";
import { FlowPractice, FLOW_FRAMES } from "./FlowPractice";
import { CorridorRunner, CORRIDOR_FRAMES } from "./CorridorRunner";
import { LaunchFilm, LAUNCH_FRAMES } from "./LaunchFilm";
import { TalkLaunch, TALKLAUNCH_FRAMES } from "./TalkLaunch";
import { RefClone, REFCLONE_FRAMES } from "./RefClone";
import { TalkRefStyle, TALKREF_FRAMES } from "./TalkRefStyle";
import { Proto, PROTO_FRAMES } from "./Proto";
import { MilePlaneFlyTest, MILEFLY_FRAMES } from "./MilePlaneFlyTest";
import { TalkOverlayTest, TALKOV_FRAMES } from "./TalkOverlayTest";
import { PaperCraftDemo, PAPER_FRAMES } from "./PaperCraftDemo";
import { MileReel, MILE_FRAMES } from "./MileReel";
import { MileStickerReel, MILE_STICKER_FRAMES } from "./MileStickerReel";
import { MileReel3, MILE3_FRAMES } from "./MileReel3";
import { MileReel4, MILE4_FRAMES } from "./MileReel4";
import { MileLifePlan, MILE_LP_FRAMES } from "./MileLifePlan";
import { MileZukai, MILE_Z_FRAMES } from "./MileZukai";
import { BourakuReel, BOURAKU_FRAMES } from "./BourakuReel";
import { NenchoReel, NENCHO_FRAMES } from "./NenchoReel";
import { NenchoMock } from "./NenchoMock";
import { MarkeRepro, MARKE_FRAMES } from "./MarkeRepro";
import { SbiReel, SBI_FRAMES } from "./SbiReel";
import { RakutenReel, RAKUTEN_FRAMES } from "./RakutenReel";
import { BoardDemo, BOARD_DEMO_FRAMES } from "./BoardDemo";
import { Marke2Repro, MARKE2_FRAMES } from "./Marke2Repro";
import { NisaBondReel, NisaBondReelT, NISABOND_FRAMES, NISABOND_T_FRAMES } from "./NisaBondReel";
import { NisaBondNight, NISABOND_NIGHT_FRAMES } from "./NisaBondNight";
import { HeadPreview } from "./HeadPreview";
import { AmexMap, AMEXMAP_FRAMES } from "./AmexMap";
import { AmexBars, AMEXBARS_FRAMES } from "./AmexBars";
import { AmexTree, AMEXTREE_FRAMES } from "./AmexTree";
import { AmexReel, AMEX_FRAMES } from "./AmexReel";
import { CompareDemo, COMPAREDEMO_FRAMES } from "./CompareDemo";
import { RateLoanReel, RATELOAN_FRAMES } from "./RateLoanReel";
import { LoanTaisakuStills, LOAN_TAISAKU_STILL_FRAMES } from "./LoanTaisakuReel";
import { LoanTaisaku2Reel, LOANTAISAKU2_FRAMES } from "./LoanTaisaku2Reel";
import { CarFamilyReel, CARFAMILY_FRAMES } from "./CarFamilyReel";
import { Ref12Repro, REF12_FRAMES } from "./Ref12Repro";
import { KodomoProto, KODOMO_PROTO_FRAMES } from "./KodomoProto";
import { KodomoProto2, KODOMO_PROTO2_FRAMES } from "./KodomoProto2";
import { KodomoReel, KODOMO_REEL_FRAMES } from "./KodomoReel";
import { BondReel, BOND_FRAMES } from "./BondReel";
import { BondReel2, BOND2_FRAMES } from "./BondReel2";
import { PapaReel, PAPA_FRAMES } from "./PapaReel";
import { MoshiHouseReel, MOSHI_HOUSE_FRAMES } from "./moshi/HouseReel";
import { MoshiHouseZukaiReel, MOSHI_HOUSE_ZUKAI_FRAMES } from "./moshi/HouseZukaiReel";
import { KuriageReel, KURIAGE_FRAMES } from "./moshi/KuriageReel";
import { BuffettReel, BUFFETT_FRAMES } from "./moshi/BuffettReel";
import { IzokuReel, IZOKU_FRAMES } from "./IzokuReel";
import { RetireReel, RETIRE_FRAMES } from "./RetireReel";
import { KodomoNisaReel, KODOMO_NISA_FRAMES } from "./moshi/KodomoNisaReel";
import { KodomoNisaV2, KODOMO_NISA_V2_FRAMES } from "./moshi/KodomoNisaV2";
import { KodomoNisaBara, KODOMO_NISA_BARA_FRAMES } from "./moshi/KodomoNisaBara";
import { SouzokuReel, SOUZOKU_FRAMES } from "./moshi/SouzokuReel";
import { SouzokuSplit, SOUZOKU_SPLIT_FRAMES } from "./moshi/SouzokuSplit";
import { IzokuReel2028, IZOKU2028_FRAMES } from "./moshi/IzokuReel2028";
import { ZairokuReel, ZAIROKU_FRAMES } from "./moshi/ZairokuReel";
import { TsumaHook, TSUMA_HOOK_FRAMES } from "./nenkin/TsumaHook";
import { NenkinTsuma3Reel, NT3_FRAMES, NenkinTsumaZukai, NTZ_FRAMES } from "./nenkin/NenkinTsuma3Reel";
import { ZairokuHook, ZAIROKU_HOOK_FRAMES, ZairokuIntro, ZAIROKU_INTRO_FRAMES } from "./moshi/ZairokuHook";
import { Taishoku3Reel, TAISHOKU3_FRAMES } from "./moshi/Taishoku3Reel";
import { GanMama2Reel, GANMAMA2_FRAMES } from "./moshi/GanMama2Reel";
import { Kyoiku3Reel, KYOIKU3_FRAMES } from "./moshi/Kyoiku3Reel";
import { Kyoiku3Pop, K3POP_FRAMES } from "./moshi/Kyoiku3Pop";
import { Kyoiku3Pop2, K3POP2_FRAMES } from "./moshi/Kyoiku3Pop2";
import { BgSample } from "./moshi/BgSample";
import { OpeningIdeas } from "./moshi/OpeningIdeas";
import { Kyoiku3Pop3, K3POP3_FRAMES } from "./moshi/Kyoiku3Pop3";
import { Kyoiku3Pop4, K3POP4_FRAMES } from "./moshi/Kyoiku3Pop4";
import { Kyoiku3Pop5, K3POP5_FRAMES } from "./moshi/Kyoiku3Pop5";
import { Kyoiku3Pop6, K3POP6_FRAMES } from "./moshi/Kyoiku3Pop6";
import { Kyoiku3Pop7, K3POP7_FRAMES } from "./moshi/Kyoiku3Pop7";
import { NenkinTsumaReel, NENKIN_TSUMA_FRAMES } from "./nenkin/NenkinTsumaReel";
import { IkukyuReel, IKUKYU_FRAMES } from "./ikukyu/IkukyuReel";
import { IkukyuTrial, IKT_FRAMES } from "./ikukyu/IkukyuTrial";
import { CanvasStudy, CANVAS_STUDY_FRAMES } from "./canvas/CanvasStudy";
import { ShogakuTree2, SHOGAKU_TREE2_FRAMES } from "./shogaku/ShogakuTree2";
import { GinkoReel, GINKO_FRAMES } from "./ginko/GinkoReel";
import { GinkoUsual, GINKO_U_FRAMES } from "./ginko/GinkoUsual";
import { GinkoHybrid, GINKO_H_FRAMES } from "./ginko/GinkoHybrid";
import { GinkoR4, GINKO_R4_FRAMES } from "./ginko/GinkoR4";
import { FurusatoReel, FURUSATO_FRAMES } from "./furusato/FurusatoReel";
import { GensenReel4, GS4_FRAMES } from "./gensen/GensenReel4";
import { GensenReel3, GS3_FRAMES } from "./gensen/GensenReel3";
import { FurusatoReel8, FR8_FRAMES } from "./furusato/FurusatoReel8";
import { GensenReel, GENSEN_FRAMES } from "./gensen/GensenReel";
import { TaichiFxDemo, TFX_FRAMES } from "./kit/taichiFx";
import { TaichiMotionBook, MOTIONBOOK_FRAMES, TaichiMotionBookStill, MOTIONBOOK_PAGES } from "./kit/motionBook";
import { ShogakuToy, SHOGAKU_TOY_FRAMES } from "./shogaku/ShogakuToy";
import { ToyStudy3D, TOY_STUDY_FRAMES } from "./canvas/ToyStudy3D";
import { ShogakuTree, SHOGAKU_TREE_FRAMES } from "./shogaku/ShogakuTree";
import { ShogakuKaisetsu, SHOGAKU_KAISETSU_FRAMES } from "./shogaku/ShogakuKaisetsu";
import { ShogakuHook, SHOGAKU_HOOK_FRAMES } from "./shogaku/ShogakuHook";
import { ShogakuReel, SHOGAKU_FRAMES } from "./shogaku/ShogakuReel";
import { Kyoiku3Pop8, K3POP8_FRAMES } from "./moshi/Kyoiku3Pop8";
import { Xmas1224, XMAS1224_FRAMES } from "./xmas/Xmas1224";
import { RetireV3, RETIRE_V3_FRAMES } from "./RetireV3";
import { RetireReport, RETIRE_REPORT_FRAMES } from "./RetireReport";
import { RetireRiver, RETIRE_RIVER_FRAMES } from "./RetireRiver";
import { RetirePhone, RETIRE_PHONE_FRAMES } from "./RetirePhone";
import { RetireGame, RETIRE_GAME_FRAMES } from "./RetireGame";
import { RetireBaraVoice, RetireBaraPaper, RetireBaraNeon, RetireBaraGreen, RETIRE_BARA_FRAMES } from "./RetireBara";
import { TashiReel, TASHI_FRAMES } from "./TashiReel";
import { EffectsPractice, EFFECTS_FRAMES } from "./EffectsPractice";
import { JidouFull, JIDOU_FULL_FRAMES, JidouHookOnly, JIDOU_HOOK_FRAMES } from "./JidouHook";
import { JidouTreeReel, JIDOU_TREE_FRAMES } from "./JidouTreeReel";
import { JidouReel, JIDOU_REEL_FRAMES } from "./JidouReel";
import { KoshinReel, KOSHIN_REEL_FRAMES } from "./KoshinReel";
import { MotionCatalog, MOTION_CATALOG_FRAMES } from "./MotionCatalog";
import { TransitionDemo, TRANSITION_DEMO_FRAMES } from "./TransitionDemo";
import { FxDemo, FXDEMO_FRAMES } from "./FxDemo";
import { CommentCtaDemo, CTA_DEMO_FRAMES } from "./components/ctaComment";
import { Ref03Repro, REF03_FRAMES } from "./Ref03Repro";
import { MileV2, MILE_V2_FRAMES } from "./MileV2";
import { MileLifeChart, MILE_LC_FRAMES } from "./MileLifeChart";
import { FPS, TOTAL_FRAMES } from "./config";

// Remotion Studio / render はここに登録された Composition を読む。
// 同じ中身を、用途に合わせて複数のサイズ／バリエーションで登録している。
export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* マイル④ ライフプラン練習（画像差し込み前提） */}
      <Composition id="MileLifePlan" component={MileLifePlan} durationInFrames={MILE_LP_FRAMES} fps={FPS} width={1080} height={1920} />
      <Composition id="MileLifeChart" component={MileLifeChart} durationInFrames={MILE_LC_FRAMES} fps={FPS} width={1080} height={1920} />
      <Composition id="MileV2" component={MileV2} durationInFrames={MILE_V2_FRAMES} fps={FPS} width={1080} height={1920} />
      <Composition id="NisaBondReelT" component={NisaBondReelT} durationInFrames={NISABOND_T_FRAMES} fps={FPS} width={1080} height={1920} />
      <Composition id="Ref03Repro" component={Ref03Repro} durationInFrames={REF03_FRAMES} fps={FPS} width={1080} height={1920} />
      <Composition id="CommentCtaDemo" component={CommentCtaDemo} durationInFrames={CTA_DEMO_FRAMES} fps={FPS} width={1080} height={1920} />
      {(["pill", "sticky", "badge", "tab"] as const).map((k) => <Composition key={k} id={`HeadPreview-${k}`} component={HeadPreview} defaultProps={{ kind: k }} durationInFrames={NISABOND_FRAMES} fps={FPS} width={1080} height={1920} />)}
      <Composition id="FxDemo" component={FxDemo} durationInFrames={FXDEMO_FRAMES} fps={FPS} width={1080} height={1920} />
      <Composition id="AmexTree" component={AmexTree} durationInFrames={AMEXTREE_FRAMES} fps={FPS} width={1080} height={1920} />
      <Composition id="RateLoanReel" component={RateLoanReel} durationInFrames={RATELOAN_FRAMES} fps={FPS} width={1080} height={1920} />
      <Composition id="LoanTaisakuStills" component={LoanTaisakuStills} durationInFrames={LOAN_TAISAKU_STILL_FRAMES} fps={FPS} width={1080} height={1920} />
      <Composition id="LoanTaisaku2Reel" component={LoanTaisaku2Reel} durationInFrames={LOANTAISAKU2_FRAMES} fps={FPS} width={1080} height={1920} />
      <Composition id="TransitionDemo" component={TransitionDemo} durationInFrames={TRANSITION_DEMO_FRAMES} fps={FPS} width={1080} height={1920} />
      <Composition id="MotionCatalog" component={MotionCatalog} durationInFrames={MOTION_CATALOG_FRAMES} fps={FPS} width={1080} height={1920} />
      <Composition id="BondReel2" component={BondReel2} durationInFrames={BOND2_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="PapaReel" component={PapaReel} durationInFrames={PAPA_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="MoshiHouseReel" component={MoshiHouseReel} durationInFrames={MOSHI_HOUSE_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="MoshiHouseZukaiReel" component={MoshiHouseZukaiReel} durationInFrames={MOSHI_HOUSE_ZUKAI_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="KuriageReel" component={KuriageReel} durationInFrames={KURIAGE_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="BuffettReel" component={BuffettReel} durationInFrames={BUFFETT_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="IzokuReel" component={IzokuReel} durationInFrames={IZOKU_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="NenkinTsumaZukai" component={NenkinTsumaZukai} durationInFrames={NTZ_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="NenkinTsuma3" component={NenkinTsuma3Reel} durationInFrames={NT3_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="TsumaHook" component={TsumaHook} durationInFrames={TSUMA_HOOK_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="ZairokuHook" component={ZairokuHook} durationInFrames={ZAIROKU_HOOK_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Taishoku3" component={Taishoku3Reel} durationInFrames={TAISHOKU3_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="GanMama2" component={GanMama2Reel} durationInFrames={GANMAMA2_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Kyoiku3" component={Kyoiku3Reel} durationInFrames={KYOIKU3_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Kyoiku3Pop" component={Kyoiku3Pop} durationInFrames={K3POP_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Kyoiku3Pop7" component={Kyoiku3Pop7} durationInFrames={K3POP7_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="NenkinTsumaReel" component={NenkinTsumaReel} durationInFrames={NENKIN_TSUMA_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="IkukyuReel" component={IkukyuReel} durationInFrames={IKUKYU_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="ShogakuTree" component={ShogakuTree} durationInFrames={SHOGAKU_TREE_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="IkukyuTrial" component={IkukyuTrial} durationInFrames={IKT_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="ShogakuTree2" component={ShogakuTree2} durationInFrames={SHOGAKU_TREE2_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="GinkoReel" component={GinkoReel} durationInFrames={GINKO_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="GinkoUsual" component={GinkoUsual} durationInFrames={GINKO_U_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="GinkoHybrid" component={GinkoHybrid} durationInFrames={GINKO_H_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="GinkoR4" component={GinkoR4} durationInFrames={GINKO_R4_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="FurusatoReel" component={FurusatoReel} durationInFrames={FURUSATO_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="GensenReel" component={GensenReel} durationInFrames={GENSEN_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="FurusatoReel8" component={FurusatoReel8} durationInFrames={FR8_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="GensenReel3" component={GensenReel3} durationInFrames={GS3_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="GensenReel4" component={GensenReel4} durationInFrames={GS4_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="ShogakuToy" component={ShogakuToy} durationInFrames={SHOGAKU_TOY_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="ToyStudy3D" component={ToyStudy3D} durationInFrames={TOY_STUDY_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="CanvasStudy" component={CanvasStudy} durationInFrames={CANVAS_STUDY_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="ShogakuReel" component={ShogakuReel} durationInFrames={SHOGAKU_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="ShogakuHook" component={ShogakuHook} durationInFrames={SHOGAKU_HOOK_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="ShogakuTalk" component={ShogakuTalk} durationInFrames={SHOGAKU_TALK_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="ShogakuKaisetsu" component={ShogakuKaisetsu} durationInFrames={SHOGAKU_KAISETSU_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="ShogakuDictTest" component={ShogakuKaisetsu} defaultProps={{ kimiAnim: "D3", kaisetsuAnim: "D4" }} durationInFrames={SHOGAKU_KAISETSU_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="ShogakuKaisetsuTelop" component={ShogakuKaisetsu} defaultProps={{ telopOnly: true }} durationInFrames={SHOGAKU_KAISETSU_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Kyoiku3Pop8" component={Kyoiku3Pop8} durationInFrames={K3POP8_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Kyoiku3Pop6" component={Kyoiku3Pop6} durationInFrames={K3POP6_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Kyoiku3Pop5" component={Kyoiku3Pop5} durationInFrames={K3POP5_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Kyoiku3Pop4" component={Kyoiku3Pop4} durationInFrames={K3POP4_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Kyoiku3Pop3" component={Kyoiku3Pop3} durationInFrames={K3POP3_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="OpeningIdeas" component={OpeningIdeas} durationInFrames={30} fps={30} width={1080} height={1920} defaultProps={{ v: "lane" as const, k: 0 }} />
      <Composition id="BgSample" component={BgSample} durationInFrames={60} fps={30} width={1080} height={1920} defaultProps={{ v: "note" as const }} />
      <Composition id="Kyoiku3Pop2" component={Kyoiku3Pop2} durationInFrames={K3POP2_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Xmas1224" component={Xmas1224} durationInFrames={XMAS1224_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="ZairokuIntro" component={ZairokuIntro} durationInFrames={ZAIROKU_INTRO_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Zairoku2026" component={ZairokuReel} durationInFrames={ZAIROKU_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Izoku2028" component={IzokuReel2028} durationInFrames={IZOKU2028_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="SouzokuSplit" component={SouzokuSplit} durationInFrames={SOUZOKU_SPLIT_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="SouzokuMoshi" component={SouzokuReel} durationInFrames={SOUZOKU_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="KodomoNisaBara" component={KodomoNisaBara} durationInFrames={KODOMO_NISA_BARA_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="KodomoNisaV2" component={KodomoNisaV2} durationInFrames={KODOMO_NISA_V2_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="KodomoNisaMoshi" component={KodomoNisaReel} durationInFrames={KODOMO_NISA_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="RetireV3" component={RetireV3} durationInFrames={RETIRE_V3_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="RetireReel" component={RetireReel} durationInFrames={RETIRE_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="RetireReport" component={RetireReport} durationInFrames={RETIRE_REPORT_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="RetireRiver" component={RetireRiver} durationInFrames={RETIRE_RIVER_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="RetirePhone" component={RetirePhone} durationInFrames={RETIRE_PHONE_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="RetireGame" component={RetireGame} durationInFrames={RETIRE_GAME_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="RetireBaraVoice" component={RetireBaraVoice} durationInFrames={RETIRE_BARA_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="RetireBaraPaper" component={RetireBaraPaper} durationInFrames={RETIRE_BARA_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="RetireBaraNeon" component={RetireBaraNeon} durationInFrames={RETIRE_BARA_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="RetireBaraGreen" component={RetireBaraGreen} durationInFrames={RETIRE_BARA_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="TashiReel" component={TashiReel} durationInFrames={TASHI_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="BondReel" component={BondReel} durationInFrames={BOND_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="EffectsPractice" component={EffectsPractice} durationInFrames={EFFECTS_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="JidouHookOnly" component={JidouHookOnly} durationInFrames={JIDOU_HOOK_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="JidouFull" component={JidouFull} durationInFrames={JIDOU_FULL_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="JidouTreeReel" component={JidouTreeReel} durationInFrames={JIDOU_TREE_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="JidouReel" component={JidouReel} durationInFrames={JIDOU_REEL_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="KoshinReel" component={KoshinReel} durationInFrames={KOSHIN_REEL_FRAMES} fps={FPS} width={1080} height={1920} />
      <Composition id="KodomoReel" component={KodomoReel} durationInFrames={KODOMO_REEL_FRAMES} fps={FPS} width={1080} height={1920} />
      <Composition id="KodomoProto2" component={KodomoProto2} durationInFrames={KODOMO_PROTO2_FRAMES} fps={FPS} width={1080} height={1920} />
      <Composition id="KodomoProto" component={KodomoProto} durationInFrames={KODOMO_PROTO_FRAMES} fps={FPS} width={1080} height={1920} />
      <Composition id="Ref12Repro" component={Ref12Repro} durationInFrames={REF12_FRAMES} fps={FPS} width={1080} height={1920} />
      <Composition id="CarFamilyReel" component={CarFamilyReel} durationInFrames={CARFAMILY_FRAMES} fps={FPS} width={1080} height={1920} />
      <Composition id="CompareDemo" component={CompareDemo} durationInFrames={COMPAREDEMO_FRAMES} fps={FPS} width={1080} height={1920} />
      <Composition id="AmexReel" component={AmexReel} durationInFrames={AMEX_FRAMES} fps={FPS} width={1080} height={1920} />
      <Composition id="AmexBars" component={AmexBars} durationInFrames={AMEXBARS_FRAMES} fps={FPS} width={1080} height={1920} />
      <Composition id="AmexMap" component={AmexMap} durationInFrames={AMEXMAP_FRAMES} fps={FPS} width={1080} height={1920} />
      <Composition id="NisaBondNight" component={NisaBondNight} durationInFrames={NISABOND_NIGHT_FRAMES} fps={FPS} width={1080} height={1920} />
      <Composition id="NisaBondReel" component={NisaBondReel} durationInFrames={NISABOND_FRAMES} fps={FPS} width={1080} height={1920} />
      <Composition id="Marke2Repro" component={Marke2Repro} durationInFrames={MARKE2_FRAMES} fps={FPS} width={1080} height={1920} />
      <Composition id="BoardDemo" component={BoardDemo} durationInFrames={BOARD_DEMO_FRAMES} fps={FPS} width={1080} height={1920} />
      <Composition id="RakutenReel" component={RakutenReel} durationInFrames={RAKUTEN_FRAMES} fps={FPS} width={1080} height={1920} />
      <Composition id="SbiReel" component={SbiReel} durationInFrames={SBI_FRAMES} fps={FPS} width={1080} height={1920} />
      <Composition id="MarkeRepro" component={MarkeRepro} durationInFrames={MARKE_FRAMES} fps={FPS} width={1080} height={1920} />
      <Composition id="NenchoMock" component={NenchoMock} durationInFrames={3} fps={FPS} width={1080} height={1920} />
      <Composition id="NenchoReel" component={NenchoReel} durationInFrames={NENCHO_FRAMES} fps={FPS} width={1080} height={1920} />
      <Composition id="BourakuReel" component={BourakuReel} durationInFrames={BOURAKU_FRAMES} fps={FPS} width={1080} height={1920} />
      <Composition id="MileZukai" component={MileZukai} durationInFrames={MILE_Z_FRAMES} fps={FPS} width={1080} height={1920} />

      {/* マイル図解リール v4（分析4 緑×金 設計図） */}
      <Composition id="MileReel4" component={MileReel4} durationInFrames={MILE4_FRAMES} fps={FPS} width={1080} height={1920} />

      {/* マイル図解リール v3（太一ブランド×ノートの型） */}
      <Composition id="MileReel3" component={MileReel3} durationInFrames={MILE3_FRAMES} fps={FPS} width={1080} height={1920} />

      {/* マイル図解リール v2（方眼紙×ステッカー）※不採用 */}
      <Composition id="MileStickerReel" component={MileStickerReel} durationInFrames={MILE_STICKER_FRAMES} fps={FPS} width={1080} height={1920} />

      {/* マイル図解リール（大枠・新録音） */}
      <Composition
        id="MileReel"
        component={MileReel}
        durationInFrames={MILE_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
      />

      {/* 縦型 9:16（リール / Shorts / TikTok）＝メイン */}
      <Composition
        id="MoneyReel"
        component={MoneyReel}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ footageIntro: false }}
      />

      {/* 冒頭を実写クリップ（public/intro.mp4）に差し替えた版 */}
      <Composition
        id="MoneyReel-Footage"
        component={MoneyReel}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ footageIntro: true }}
      />

      {/* 正方形 1:1（フィード投稿向け） */}
      <Composition
        id="MoneyReel-Square"
        component={MoneyReel}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={1080}
        height={1080}
        defaultProps={{ footageIntro: false }}
      />

      {/* 横型 16:9（YouTube 等） */}
      <Composition
        id="MoneyReel-Wide"
        component={MoneyReel}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={1920}
        height={1080}
        defaultProps={{ footageIntro: false }}
      />

      {/* ── 別テーマの実例：新NISA解説（同じ部品で台本だけ差し替え） ── */}
      <Composition
        id="NisaReel"
        component={NisaReel}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
      />

      {/* ── 動線アニメの実例：マインドマップを線でつなぎながら順番に出す ── */}
      <Composition
        id="NisaMindMap"
        component={NisaMindMap}
        durationInFrames={210}
        fps={FPS}
        width={1080}
        height={1920}
      />

      {/* ── 台本→図解の実例：ページ切替アニメ(スライド)つき「車 現金 vs ローン」 ── */}
      <Composition
        id="CarLoanReel"
        component={CarLoanReel}
        durationInFrames={CAR_TOTAL_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
      />

      {/* ── 本命：前提条件(固定ゾーン＋基準文字)＋塗り込みイラストのフラット図解リール ── */}
      <Composition
        id="CarReel"
        component={CarReel}
        durationInFrames={CAR_REEL_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
      />

      {/* ── 本命リール：台本を連結図解ページ×6でリール化 ── */}
      <Composition
        id="CarDiagramReel"
        component={CarDiagramReel}
        durationInFrames={CAR_DIAGRAM_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
      />

      <Composition id="CarReelV4" component={CarReelV4} durationInFrames={CAR_V4_FRAMES} fps={FPS} width={1080} height={1920} />
      <Composition id="CarReelV5" component={CarReelV5} durationInFrames={CAR_V5_FRAMES} fps={FPS} width={1080} height={1920} />

      {/* ── 投資の三大原則（図解9ページ・仮組み） ── */}
      <Composition id="ToushiReel" component={ToushiReel} durationInFrames={TOUSHI_FRAMES} fps={FPS} width={1080} height={1920} />

      {/* ── がん① 図解リール(本番) ── */}
      <Composition id="GanReel" component={GanReel} durationInFrames={GAN_FRAMES} fps={FPS} width={1080} height={1920} />
      <Composition id="GanReel2" component={GanReel2} durationInFrames={GAN2_FRAMES} fps={FPS} width={1080} height={1920} />

      {/* ── 年末調整リール完全再現（参考スタイルのテンプレ・白背景＋積み上げ連結＋青テロップ） ── */}
      <Composition id="NenmatsuReel" component={NenmatsuReel} durationInFrames={NEN_FRAMES} fps={FPS} width={1080} height={1920} />

      {/* ── AI自動編集リールの「周りのアニメーション」再現デモ ── */}
      <Composition id="AeOverlayReel" component={AeOverlayReel} durationInFrames={AE_FRAMES} fps={FPS} width={1080} height={1920} />

      {/* ── Instagram攻略リールの図解パート再現（薄グレー積み上げツリー） ── */}
      <Composition id="IgTreeReel" component={IgTreeReel} durationInFrames={IG_FRAMES} fps={FPS} width={1080} height={1920} />

      {/* ── 年収の壁(2025改正) 叩き台：白1画面×枝ごと展開→クリア ── */}
      <Composition id="KabeReel" component={KabeReel} durationInFrames={KABE_FRAMES} fps={FPS} width={1080} height={1920} />
      {/* ── インフレ／お金の置き場リール（録音ナレ74.0sに同期） ── */}
      <Composition id="InfureReel" component={InfureReel} durationInFrames={INFURE_FRAMES} fps={FPS} width={1080} height={1920} defaultProps={{ audio: "full" as const }} />
      {/* ── トーク台本のモーショングラフィック（横1920×1080・声に同期） ── */}
      <Composition id="TalkMotionLand" component={TalkMotionLand} durationInFrames={LAND_FRAMES} fps={FPS} width={1920} height={1080} />
      {/* ── トークリール（資産運用・実写＋オーバーレイ／本線） ── */}
      <Composition id="TalkReelTaichi" component={TalkReelTaichi} durationInFrames={TALKT_FRAMES} fps={FPS} width={1080} height={1920} defaultProps={{ audio: true }} />
      {/* ── NISA相続 図解設計図（静止画レビュー用・pageで1枚ずつ） ── */}
      <Composition id="NisaSozokuDesign" component={NisaSozokuDesign} durationInFrames={NISA_DESIGN_FRAMES} fps={FPS} width={1080} height={1920} defaultProps={{ page: 2 }} />
      {/* ── NISA相続 図解パート本番（アフレコ99.1sに同期） ── */}
      <Composition id="NisaSozokuReel" component={NisaSozokuReel} durationInFrames={NISA_FRAMES} fps={FPS} width={1080} height={1920} defaultProps={{ audio: true, sfx: true }} />
      {/* 1.1倍にした動画用：効果音のみ・タイミングを1.1倍速に詰めた版（90.5s） */}
      <Composition id="NisaSozokuSfx11" component={NisaSozokuReel} durationInFrames={Math.round(NISA_FRAMES / 1.1)} fps={FPS} width={1080} height={1920} defaultProps={{ audio: false, sfx: true, rate: 1.1 }} />
      <Composition id="FlowPractice" component={FlowPractice} durationInFrames={FLOW_FRAMES} fps={FPS} width={1080} height={1920} />
      {/* ── 年収の壁の締め：働き損の谷グラフ（本編まとめの後ろに繋げる予定・モック） ── */}
      <Composition id="Hatarakizon" component={Hatarakizon} durationInFrames={HATARAKIZON_FRAMES} fps={FPS} width={1080} height={1920} />
      <Composition id="KabeBranch" component={KabeBranch} durationInFrames={KABEBRANCH_FRAMES} fps={FPS} width={1080} height={1920} />

      {/* ── トークリール自動編集（実写＋オーバーレイ／完コピ試作） ── */}
      <Composition id="TalkReel" component={TalkReel} durationInFrames={TALK_FRAMES} fps={FPS} width={1080} height={1920} />

      {/* ── Opus5.5ローンチフィルム完コピ ── */}
      <Composition id="LaunchFilm" component={LaunchFilm} durationInFrames={LAUNCH_FRAMES} fps={FPS} width={1080} height={1920} />

      {/* ── トーク×ローンチフィルム風（投資三大原則） ── */}
      <Composition id="TalkLaunch" component={TalkLaunch} durationInFrames={TALKLAUNCH_FRAMES} fps={FPS} width={1080} height={1920} />

      {/* ── 自分の喋り×参考編集スタイル ── */}
      <Composition id="TalkRefStyle" component={TalkRefStyle} durationInFrames={TALKREF_FRAMES} fps={FPS} width={1080} height={1920} />

      {/* ── 参考トークリール完コピ ── */}
      <Composition id="RefClone" component={RefClone} durationInFrames={REFCLONE_FRAMES} fps={FPS} width={1080} height={1920} />

      {/* ── 第1関門POC：ボクセル3Dランナー（インプット誘惑） ── */}
      <Composition id="CorridorRunner" component={CorridorRunner} durationInFrames={CORRIDOR_FRAMES} fps={FPS} width={1080} height={1920} />

      {/* ── ★★★本番V3(画像＋音声同期＋効果音・参考A準拠) ── */}
      <Composition id="CarReelV3" component={CarReelV3} durationInFrames={CAR_V3_FRAMES} fps={FPS} width={1080} height={1920} />

      {/* ── 参考A準拠・1から作り直し(画像なし試作) ── */}
      <Composition
        id="CarReelV2"
        component={CarReelV2}
        durationInFrames={CAR_V2_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
      />

      {/* ── ★本命(音声同期・白背景・全8シーン)：作り直し版 ── */}
      <Composition
        id="CarSyncReel"
        component={CarSyncReel}
        durationInFrames={CAR_SYNC_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
      />

      {/* ── パンチ型スタイル試作（米国債5% / 子育て計画的） ── */}
      <Composition
        id="Proto"
        component={Proto}
        durationInFrames={PROTO_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
      />

      {/* ── 紙工作スタイル AさんBさんストーリー デモ ── */}
      <Composition id="PaperCraftDemo" component={PaperCraftDemo} durationInFrames={PAPER_FRAMES} fps={FPS} width={1080} height={1920} />

      {/* ── トークリール・オーバーレイ編集テスト（実写＋語同期字幕＋カード） ── */}
      <Composition id="TalkOverlayTest" component={TalkOverlayTest} durationInFrames={TALKOV_FRAMES} fps={FPS} width={1080} height={1920} />

      {/* ── マイル：飛行機フライスルー転換 試作（モーション検証） ── */}
      <Composition id="MilePlaneFlyTest" component={MilePlaneFlyTest} durationInFrames={MILEFLY_FRAMES} fps={FPS} width={1080} height={1920} />

      {/* ── 最終目的：箱を線でつないで1画面に組み上げる連結図解 ── */}
      <Composition
        id="BoxTree"
        component={BoxTree}
        durationInFrames={BOXTREE_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
      />

      {/* ── 前提条件サンプル：固定ゾーン＋基準文字サイズ＋塗り込みイラスト ── */}
      <Composition
        id="SampleSlide"
        component={SampleSlide}
        durationInFrames={SAMPLE_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
      />

      {/* ── 高密度・1枚積み上げ版：線でつなぎながら1画面で完成させる ── */}
      <Composition
        id="CarMindMap"
        component={CarMindMap}
        durationInFrames={CAR_MINDMAP_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition id="TaichiFxDemo" component={TaichiFxDemo} durationInFrames={TFX_FRAMES} fps={FPS} width={1080} height={1920} />
      <Composition id="TaichiMotionBookStill" component={TaichiMotionBookStill} durationInFrames={MOTIONBOOK_PAGES} fps={FPS} width={1080} height={1920} />
      <Composition id="TalkTelopDemo" component={TalkTelopDemo} durationInFrames={TALK_DEMO_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="DecoTest" component={DecoTest} durationInFrames={6} fps={30} width={1080} height={1920} />
      <Composition id="TaichiMotionBook" component={TaichiMotionBook} durationInFrames={MOTIONBOOK_FRAMES} fps={FPS} width={1080} height={1920} />
    </>
  );
};
