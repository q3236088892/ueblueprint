import { countBlueprints, createBlueprint } from "./store.js"
import { analyzeBlueprint } from "./analyzer.js"

const SAMPLES = [
  {
    title: "PredictGrenadeArc",
    category: "projectile",
    notes: "示例：手雷投掷轨迹预测（从 ADV_FPS 模板归纳）。按住 G 时每帧调用，画出落点弧线。",
    blueprintText: `Begin Object Class="/Script/BlueprintGraph.K2Node_FunctionEntry" Name="K2Node_FunctionEntry_0"
   FunctionReference=(MemberName="PredictGrenadeArc")
   NodePosX="0"
   NodePosY="0"
   NodeGuid=AAAAAAAA000000000000000000000001
   CustomProperties Pin (PinId=PINEXEC001,PinName="then",Direction="EGPD_Output",PinType.PinCategory="exec",LinkedTo=(K2Node_CallFunction_1 PINEXECIN1,),)
End Object
Begin Object Class="/Script/BlueprintGraph.K2Node_CallFunction" Name="K2Node_CallFunction_1"
   FunctionReference=(MemberParent=/Script/CoreUObject.Class'"/Script/Engine.GameplayStatics"',MemberName="Blueprint_PredictProjectilePath_ByTraceChannel")
   NodePosX="280"
   NodePosY="0"
   NodeGuid=AAAAAAAA000000000000000000000002
   CustomProperties Pin (PinId=PINEXECIN1,PinName="execute",PinType.PinCategory="exec",LinkedTo=(K2Node_FunctionEntry_0 PINEXEC001,),)
   CustomProperties Pin (PinId=PINEXECTHEN1,PinName="then",Direction="EGPD_Output",PinType.PinCategory="exec",LinkedTo=(K2Node_CallFunction_2 PINEXECIN2,),)
End Object
Begin Object Class="/Script/BlueprintGraph.K2Node_CallFunction" Name="K2Node_CallFunction_2"
   FunctionReference=(MemberParent=/Script/CoreUObject.Class'"/Script/Engine.KismetSystemLibrary"',MemberName="DrawDebugCylinder")
   NodePosX="640"
   NodePosY="0"
   NodeGuid=AAAAAAAA000000000000000000000003
   CustomProperties Pin (PinId=PINEXECIN2,PinName="execute",PinType.PinCategory="exec",LinkedTo=(K2Node_CallFunction_1 PINEXECTHEN1,),)
   CustomProperties Pin (PinId=PINEXECTHEN2,PinName="then",Direction="EGPD_Output",PinType.PinCategory="exec",)
End Object
Begin Object Class="/Script/BlueprintGraph.K2Node_VariableGet" Name="K2Node_VariableGet_1"
   VariableReference=(MemberName="GrenadeLaunchVelocity",bSelfContext=True)
   NodePosX="200"
   NodePosY="160"
   NodeGuid=AAAAAAAA000000000000000000000004
   CustomProperties Pin (PinId=PINGET1,PinName="GrenadeLaunchVelocity",Direction="EGPD_Output",PinType.PinCategory="struct",)
End Object
`,
  },
  {
    title: "ThrowGrenade",
    category: "projectile",
    notes: "示例：松开投掷键后脱手并发射手雷。",
    blueprintText: `Begin Object Class="/Script/BlueprintGraph.K2Node_FunctionEntry" Name="K2Node_FunctionEntry_0"
   FunctionReference=(MemberName="ThrowGrenade")
   NodePosX="0"
   NodePosY="0"
   NodeGuid=BBBBBBBB000000000000000000000001
   CustomProperties Pin (PinId=E1,PinName="then",Direction="EGPD_Output",PinType.PinCategory="exec",LinkedTo=(K2Node_CallFunction_1 IN1,),)
End Object
Begin Object Class="/Script/BlueprintGraph.K2Node_CallFunction" Name="K2Node_CallFunction_1"
   FunctionReference=(MemberName="K2_DetachFromActor")
   NodePosX="240"
   NodePosY="0"
   NodeGuid=BBBBBBBB000000000000000000000002
   CustomProperties Pin (PinId=IN1,PinName="execute",PinType.PinCategory="exec",LinkedTo=(K2Node_FunctionEntry_0 E1,),)
   CustomProperties Pin (PinId=T1,PinName="then",Direction="EGPD_Output",PinType.PinCategory="exec",LinkedTo=(K2Node_CallFunction_2 IN2,),)
End Object
Begin Object Class="/Script/BlueprintGraph.K2Node_CallFunction" Name="K2Node_CallFunction_2"
   FunctionReference=(MemberParent=/Script/CoreUObject.Class'"/Script/Engine.GameplayStatics"',MemberName="SuggestProjectileVelocity_CustomArc")
   NodePosX="520"
   NodePosY="0"
   NodeGuid=BBBBBBBB000000000000000000000003
   CustomProperties Pin (PinId=IN2,PinName="execute",PinType.PinCategory="exec",LinkedTo=(K2Node_CallFunction_1 T1,),)
   CustomProperties Pin (PinId=T2,PinName="then",Direction="EGPD_Output",PinType.PinCategory="exec",LinkedTo=(K2Node_CallFunction_3 IN3,),)
End Object
Begin Object Class="/Script/BlueprintGraph.K2Node_CallFunction" Name="K2Node_CallFunction_3"
   FunctionReference=(MemberName="SetSimulatePhysics")
   NodePosX="860"
   NodePosY="0"
   NodeGuid=BBBBBBBB000000000000000000000004
   CustomProperties Pin (PinId=IN3,PinName="execute",PinType.PinCategory="exec",LinkedTo=(K2Node_CallFunction_2 T2,),)
End Object
`,
  },
  {
    title: "WeaponFire_LineTrace",
    category: "combat",
    notes: "示例：武器开火射线 + 枪口特效 + 音效 + 相机震动。",
    blueprintText: `Begin Object Class="/Script/BlueprintGraph.K2Node_FunctionEntry" Name="K2Node_FunctionEntry_0"
   FunctionReference=(MemberName="Fire")
   NodePosX="0"
   NodePosY="0"
   NodeGuid=CCCCCCCC000000000000000000000001
   CustomProperties Pin (PinId=E1,PinName="then",Direction="EGPD_Output",PinType.PinCategory="exec",LinkedTo=(K2Node_IfThenElse_0 INIF,),)
End Object
Begin Object Class="/Script/BlueprintGraph.K2Node_IfThenElse" Name="K2Node_IfThenElse_0"
   NodePosX="200"
   NodePosY="0"
   NodeGuid=CCCCCCCC000000000000000000000002
   CustomProperties Pin (PinId=INIF,PinName="execute",PinType.PinCategory="exec",LinkedTo=(K2Node_FunctionEntry_0 E1,),)
   CustomProperties Pin (PinId=THEN,PinName="then",Direction="EGPD_Output",PinType.PinCategory="exec",LinkedTo=(K2Node_CallFunction_1 IN1,),)
End Object
Begin Object Class="/Script/BlueprintGraph.K2Node_CallFunction" Name="K2Node_CallFunction_1"
   FunctionReference=(MemberName="LineTraceSingle")
   NodePosX="480"
   NodePosY="0"
   NodeGuid=CCCCCCCC000000000000000000000003
   CustomProperties Pin (PinId=IN1,PinName="execute",PinType.PinCategory="exec",LinkedTo=(K2Node_IfThenElse_0 THEN,),)
   CustomProperties Pin (PinId=T1,PinName="then",Direction="EGPD_Output",PinType.PinCategory="exec",LinkedTo=(K2Node_CallFunction_2 IN2,),)
End Object
Begin Object Class="/Script/BlueprintGraph.K2Node_CallFunction" Name="K2Node_CallFunction_2"
   FunctionReference=(MemberName="SpawnEmitterAttached")
   NodePosX="760"
   NodePosY="0"
   NodeGuid=CCCCCCCC000000000000000000000004
   CustomProperties Pin (PinId=IN2,PinName="execute",PinType.PinCategory="exec",LinkedTo=(K2Node_CallFunction_1 T1,),)
   CustomProperties Pin (PinId=T2,PinName="then",Direction="EGPD_Output",PinType.PinCategory="exec",LinkedTo=(K2Node_CallFunction_3 IN3,),)
End Object
Begin Object Class="/Script/BlueprintGraph.K2Node_CallFunction" Name="K2Node_CallFunction_3"
   FunctionReference=(MemberName="SpawnSoundAtLocation")
   NodePosX="1040"
   NodePosY="0"
   NodeGuid=CCCCCCCC000000000000000000000005
   CustomProperties Pin (PinId=IN3,PinName="execute",PinType.PinCategory="exec",LinkedTo=(K2Node_CallFunction_2 T2,),)
   CustomProperties Pin (PinId=T3,PinName="then",Direction="EGPD_Output",PinType.PinCategory="exec",LinkedTo=(K2Node_CallFunction_4 IN4,),)
End Object
Begin Object Class="/Script/BlueprintGraph.K2Node_CallFunction" Name="K2Node_CallFunction_4"
   FunctionReference=(MemberName="PlayCameraShake")
   NodePosX="1320"
   NodePosY="0"
   NodeGuid=CCCCCCCC000000000000000000000006
   CustomProperties Pin (PinId=IN4,PinName="execute",PinType.PinCategory="exec",LinkedTo=(K2Node_CallFunction_3 T3,),)
End Object
`,
  },
  {
    title: "ReloadMontage",
    category: "combat",
    notes: "示例：播放换弹 Montage。",
    blueprintText: `Begin Object Class="/Script/BlueprintGraph.K2Node_FunctionEntry" Name="K2Node_FunctionEntry_0"
   FunctionReference=(MemberName="Reload")
   NodePosX="0"
   NodePosY="0"
   NodeGuid=DDDDDDDD000000000000000000000001
   CustomProperties Pin (PinId=E1,PinName="then",Direction="EGPD_Output",PinType.PinCategory="exec",LinkedTo=(K2Node_CallFunction_1 IN1,),)
End Object
Begin Object Class="/Script/BlueprintGraph.K2Node_CallFunction" Name="K2Node_CallFunction_1"
   FunctionReference=(MemberName="Montage_Play")
   NodePosX="280"
   NodePosY="0"
   NodeGuid=DDDDDDDD000000000000000000000002
   CustomProperties Pin (PinId=IN1,PinName="execute",PinType.PinCategory="exec",LinkedTo=(K2Node_FunctionEntry_0 E1,),)
End Object
Begin Object Class="/Script/BlueprintGraph.K2Node_VariableSet" Name="K2Node_VariableSet_1"
   VariableReference=(MemberName="Reloading",bSelfContext=True)
   NodePosX="280"
   NodePosY="120"
   NodeGuid=DDDDDDDD000000000000000000000003
End Object
`,
  },
  {
    title: "MovementSprintToggle",
    category: "movement",
    notes: "示例：冲刺切换移动速度。",
    blueprintText: `Begin Object Class="/Script/BlueprintGraph.K2Node_InputAction" Name="K2Node_InputAction_0"
   InputActionName="Sprint"
   NodePosX="0"
   NodePosY="0"
   NodeGuid=EEEEEEEE000000000000000000000001
   CustomProperties Pin (PinId=E1,PinName="Pressed",Direction="EGPD_Output",PinType.PinCategory="exec",LinkedTo=(K2Node_VariableSet_1 IN1,),)
End Object
Begin Object Class="/Script/BlueprintGraph.K2Node_VariableSet" Name="K2Node_VariableSet_1"
   VariableReference=(MemberName="isRunning",bSelfContext=True)
   NodePosX="280"
   NodePosY="0"
   NodeGuid=EEEEEEEE000000000000000000000002
   CustomProperties Pin (PinId=IN1,PinName="execute",PinType.PinCategory="exec",LinkedTo=(K2Node_InputAction_0 E1,),)
   CustomProperties Pin (PinId=T1,PinName="then",Direction="EGPD_Output",PinType.PinCategory="exec",LinkedTo=(K2Node_CallFunction_1 IN2,),)
End Object
Begin Object Class="/Script/BlueprintGraph.K2Node_CallFunction" Name="K2Node_CallFunction_1"
   FunctionReference=(MemberName="AddMovementInput")
   NodePosX="560"
   NodePosY="0"
   NodeGuid=EEEEEEEE000000000000000000000003
   CustomProperties Pin (PinId=IN2,PinName="execute",PinType.PinCategory="exec",LinkedTo=(K2Node_VariableSet_1 T1,),)
End Object
Begin Object Class="/Script/BlueprintGraph.K2Node_CallFunction" Name="K2Node_CallFunction_2"
   FunctionReference=(MemberName="VSizeXY")
   NodePosX="560"
   NodePosY="140"
   NodeGuid=EEEEEEEE000000000000000000000004
End Object
`,
  },
]

export function ensureSeedData() {
  if (countBlueprints() > 0) return false
  for (const s of SAMPLES) {
    const analysis = analyzeBlueprint(s.blueprintText, s.title)
    createBlueprint({
      title: s.title,
      category: s.category,
      notes: s.notes,
      blueprintText: s.blueprintText,
      tags: analysis.tags,
      autoSummary: analysis.summary,
      autoCpp: analysis.cpp,
      features: analysis.features,
      stats: analysis.stats,
    })
  }
  return true
}
