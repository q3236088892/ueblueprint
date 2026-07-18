/**
 * Blueprint text analyzer: extracts nodes, builds Chinese summary + C++ pseudocode.
 */

const NODE_HINTS = {
  K2Node_FunctionEntry: { kind: "entry", label: "函数入口", cpp: null },
  K2Node_FunctionResult: { kind: "result", label: "函数返回", cpp: "return" },
  K2Node_CallFunction: { kind: "call", label: "调用函数", cpp: "call" },
  K2Node_VariableGet: { kind: "get", label: "读取变量", cpp: "get" },
  K2Node_VariableSet: { kind: "set", label: "设置变量", cpp: "set" },
  K2Node_IfThenElse: { kind: "branch", label: "分支判断", cpp: "if" },
  K2Node_ExecutionSequence: { kind: "sequence", label: "顺序执行", cpp: "sequence" },
  K2Node_MacroInstance: { kind: "macro", label: "宏", cpp: "macro" },
  K2Node_CustomEvent: { kind: "event", label: "自定义事件", cpp: "event" },
  K2Node_Event: { kind: "event", label: "事件", cpp: "event" },
  K2Node_InputAction: { kind: "input", label: "输入动作", cpp: "input" },
  K2Node_InputActionEvent: { kind: "input", label: "输入动作事件", cpp: "input" },
  K2Node_InputAxisEvent: { kind: "input", label: "输入轴事件", cpp: "input_axis" },
  K2Node_DynamicCast: { kind: "cast", label: "动态转换", cpp: "Cast" },
  K2Node_SpawnActorFromClass: { kind: "spawn", label: "生成Actor", cpp: "SpawnActor" },
  K2Node_CreateDelegate: { kind: "delegate", label: "创建委托", cpp: "delegate" },
  K2Node_Timeline: { kind: "timeline", label: "时间轴", cpp: "Timeline" },
  K2Node_Knot: { kind: "knot", label: "折线点", cpp: null },
  K2Node_CommutativeAssociativeBinaryOperator: { kind: "math", label: "数学运算", cpp: "op" },
  K2Node_PromotableOperator: { kind: "math", label: "运算符", cpp: "op" },
  K2Node_MakeArray: { kind: "make", label: "构造数组", cpp: "TArray" },
  K2Node_MakeStruct: { kind: "make", label: "构造结构体", cpp: "MakeStruct" },
  K2Node_BreakStruct: { kind: "break", label: "拆解结构体", cpp: "BreakStruct" },
  K2Node_Select: { kind: "select", label: "选择", cpp: "Select" },
  K2Node_SwitchEnum: { kind: "switch", label: "枚举切换", cpp: "switch" },
  K2Node_SwitchInteger: { kind: "switch", label: "整数切换", cpp: "switch" },
  K2Node_SwitchString: { kind: "switch", label: "字符串切换", cpp: "switch" },
  K2Node_Self: { kind: "self", label: "Self", cpp: "this" },
  EdGraphNode_Comment: { kind: "comment", label: "注释", cpp: null },
}

const FUNCTION_DOCS = {
  Blueprint_PredictProjectilePath_ByTraceChannel: {
    summary: "按碰撞通道预测弹道路径，输出路径点与命中信息",
    cpp: "UGameplayStatics::Blueprint_PredictProjectilePath_ByTraceChannel(...)",
  },
  SuggestProjectileVelocity_CustomArc: {
    summary: "按自定义弧线建议抛射初速度",
    cpp: "UGameplayStatics::SuggestProjectileVelocity_CustomArc(...)",
  },
  DrawDebugCylinder: {
    summary: "绘制调试圆柱体（常用于可视化路径点）",
    cpp: "DrawDebugCylinder(World, Start, End, Radius, Segments, Color, ...)",
  },
  DrawDebugSphere: {
    summary: "绘制调试球体",
    cpp: "DrawDebugSphere(World, Center, Radius, Segments, Color, ...)",
  },
  DrawDebugLine: {
    summary: "绘制调试线段",
    cpp: "DrawDebugLine(World, Start, End, Color, ...)",
  },
  LineTraceSingle: {
    summary: "单次射线检测",
    cpp: "UKismetSystemLibrary::LineTraceSingle(...)",
  },
  LineTraceSingleByChannel: {
    summary: "按通道单次射线检测",
    cpp: "GetWorld()->LineTraceSingleByChannel(...)",
  },
  SpawnActor: {
    summary: "生成 Actor 实例",
    cpp: "GetWorld()->SpawnActor<AActor>(Class, Transform)",
  },
  BeginDeferredActorSpawnFromClass: {
    summary: "延迟生成 Actor（可在 Finish 前设置属性）",
    cpp: "UGameplayStatics::BeginDeferredActorSpawnFromClass(...)",
  },
  FinishSpawningActor: {
    summary: "完成延迟生成的 Actor",
    cpp: "UGameplayStatics::FinishSpawningActor(Actor, Transform)",
  },
  Montage_Play: {
    summary: "播放动画蒙太奇",
    cpp: "AnimInstance->Montage_Play(Montage)",
  },
  PlayCameraShake: {
    summary: "播放相机震动",
    cpp: "PlayerCameraManager->StartCameraShake(ShakeClass, Scale)",
  },
  StartCameraShake: {
    summary: "开始相机震动",
    cpp: "GetWorld()->GetFirstPlayerController()->PlayerCameraManager->StartCameraShake(...)",
  },
  SpawnEmitterAtLocation: {
    summary: "在世界位置生成粒子特效",
    cpp: "UGameplayStatics::SpawnEmitterAtLocation(World, Template, Location, Rotation)",
  },
  SpawnEmitterAttached: {
    summary: "附着到组件生成粒子特效",
    cpp: "UGameplayStatics::SpawnEmitterAttached(Template, Component, Socket)",
  },
  SpawnSoundAtLocation: {
    summary: "在位置播放音效",
    cpp: "UGameplayStatics::SpawnSoundAtLocation(World, Sound, Location)",
  },
  SetTimerByFunctionName: {
    summary: "按函数名设置定时器",
    cpp: "GetWorldTimerManager().SetTimer(...)",
  },
  K2_SetTimer: {
    summary: "设置定时器",
    cpp: "GetWorldTimerManager().SetTimer(...)",
  },
  K2_SetTimerDelegate: {
    summary: "用委托设置定时器",
    cpp: "GetWorldTimerManager().SetTimer(Handle, Delegate, Time, bLoop)",
  },
  SetSimulatePhysics: {
    summary: "开启/关闭物理模拟",
    cpp: "PrimitiveComponent->SetSimulatePhysics(bSimulate)",
  },
  SetLifeSpan: {
    summary: "设置生命周期后自动销毁",
    cpp: "Actor->SetLifeSpan(Seconds)",
  },
  SetGlobalTimeDilation: {
    summary: "设置全局时间膨胀（顿帧效果）",
    cpp: "UGameplayStatics::SetGlobalTimeDilation(World, TimeDilation)",
  },
  GetOverlappingComponents: {
    summary: "获取重叠的组件列表（范围伤害常用）",
    cpp: "Actor->GetOverlappingComponents(OutComponents)",
  },
  K2_AttachToComponent: {
    summary: "附着到组件/插槽",
    cpp: "Actor->AttachToComponent(Parent, Rules, SocketName)",
  },
  K2_DetachFromActor: {
    summary: "从父级分离",
    cpp: "Actor->DetachFromActor(Rules)",
  },
  AddMovementInput: {
    summary: "添加移动输入",
    cpp: "Pawn->AddMovementInput(Direction, Scale)",
  },
  GetControlRotation: {
    summary: "获取控制器旋转",
    cpp: "Controller->GetControlRotation()",
  },
  GetActorForwardVector: {
    summary: "获取 Actor 前向向量",
    cpp: "Actor->GetActorForwardVector()",
  },
  GetSocketLocation: {
    summary: "获取骨骼/插槽世界坐标",
    cpp: "Mesh->GetSocketLocation(SocketName)",
  },
  GetSocketTransform: {
    summary: "获取插槽变换",
    cpp: "Mesh->GetSocketTransform(SocketName)",
  },
  SetViewTargetWithBlend: {
    summary: "混合切换相机目标（ADS 常用）",
    cpp: "Controller->SetViewTargetWithBlend(NewTarget, BlendTime)",
  },
  ApplyDamage: {
    summary: "应用伤害",
    cpp: "UGameplayStatics::ApplyDamage(DamagedActor, Damage, ...)",
  },
  ApplyRadialDamage: {
    summary: "应用范围伤害",
    cpp: "UGameplayStatics::ApplyRadialDamage(...)",
  },
  LaunchCharacter: {
    summary: "发射角色（跳跃/击飞）",
    cpp: "Character->LaunchCharacter(Velocity, bXYOverride, bZOverride)",
  },
  GetVelocity: {
    summary: "获取速度",
    cpp: "Actor->GetVelocity()",
  },
  VSize: {
    summary: "向量长度",
    cpp: "Velocity.Size()",
  },
  VSizeXY: {
    summary: "水平速度长度",
    cpp: "FVector(Velocity.X, Velocity.Y, 0).Size()",
  },
  FInterpTo: {
    summary: "浮点插值",
    cpp: "FMath::FInterpTo(Current, Target, DeltaTime, Speed)",
  },
  RInterpTo: {
    summary: "旋转插值",
    cpp: "FMath::RInterpTo(Current, Target, DeltaTime, Speed)",
  },
  MapRangeClamped: {
    summary: "映射并钳制数值范围",
    cpp: "FMath::GetMappedRangeValueClamped(InputRange, OutputRange, Value)",
  },
  RandomFloatInRange: {
    summary: "范围内随机浮点",
    cpp: "FMath::FRandRange(Min, Max)",
  },
  PrintString: {
    summary: "屏幕/日志打印字符串",
    cpp: "UE_LOG / GEngine->AddOnScreenDebugMessage",
  },
  Delay: {
    summary: "延迟执行（潜伏节点）",
    cpp: "// Latent: FTimer / Delay",
  },
  Branch: {
    summary: "布尔分支",
    cpp: "if (Condition) { ... } else { ... }",
  },
  SetIntensity: {
    summary: "设置灯光强度",
    cpp: "LightComponent->SetIntensity(NewIntensity)",
  },
  SetLightColor: {
    summary: "设置灯光颜色",
    cpp: "LightComponent->SetLightColor(NewColor)",
  },
}

function extractMemberName(block) {
  const m =
    block.match(/MemberName\s*=\s*"([^"]+)"/) ||
    block.match(/MemberName\s*=\s*([A-Za-z0-9_]+)/)
  return m ? m[1] : null
}

function extractVariableName(block) {
  const m =
    block.match(/VariableReference\s*=\s*\([^)]*MemberName\s*=\s*"([^"]+)"/) ||
    block.match(/MemberName\s*=\s*"([^"]+)"/)
  return m ? m[1] : null
}

function extractClassName(headerLine) {
  const m = headerLine.match(/Class\s*=\s*"([^"]+)"/) || headerLine.match(/Class\s*=\s*([^\s]+)/)
  if (!m) return null
  const full = m[1].replace(/'/g, "")
  const parts = full.split(".")
  return parts[parts.length - 1] || full
}

function extractNodeName(headerLine) {
  const m = headerLine.match(/Name\s*=\s*"([^"]+)"/)
  return m ? m[1] : null
}

function parseNodes(text) {
  if (!text || !text.trim()) return []
  const nodes = []
  const re = /Begin Object\b([\s\S]*?)End Object/gi
  let match
  while ((match = re.exec(text)) !== null) {
    const body = match[1]
    const firstLine = body.split("\n")[0] || body
    const className = extractClassName("Begin Object " + firstLine)
    const nodeName = extractNodeName("Begin Object " + firstLine)
    const shortClass = className || "Unknown"
    const hint = NODE_HINTS[shortClass] || {
      kind: "other",
      label: shortClass.replace(/^K2Node_/, ""),
      cpp: null,
    }
    const memberName = extractMemberName(body)
    const varName = shortClass.includes("Variable") ? extractVariableName(body) : null
    const inputAction =
      body.match(/InputActionName\s*=\s*"([^"]+)"/) ||
      body.match(/ActionName\s*=\s*"([^"]+)"/)
    const commentText = body.match(/NodeComment\s*=\s*"([^"]*)"/)

    nodes.push({
      className: shortClass,
      nodeName,
      kind: hint.kind,
      label: hint.label,
      memberName,
      varName,
      inputAction: inputAction ? inputAction[1] : null,
      comment: commentText ? commentText[1] : null,
      raw: body.slice(0, 200),
    })
  }
  return nodes
}

function categorizeFromNodes(nodes, title = "") {
  const members = nodes.map((n) => n.memberName).filter(Boolean)
  const text = (title + " " + members.join(" ")).toLowerCase()
  const tags = new Set()

  if (/predict|projectile|grenade|throw|arc|launch/.test(text)) {
    tags.add("projectile")
    tags.add("grenade")
  }
  if (/trace|line\s*trace|hit/.test(text)) tags.add("trace")
  if (/fire|weapon|reload|ammo|muzzle|recoil/.test(text)) tags.add("combat")
  if (/camera|shake|ads|viewtarget/.test(text)) tags.add("camera")
  if (/montage|anim|ik/.test(text)) tags.add("animation")
  if (/spawn|emitter|particle|sound/.test(text)) tags.add("vfx")
  if (/input|axis|action/.test(text) || nodes.some((n) => n.kind === "input")) tags.add("input")
  if (/move|sprint|crouch|jump|velocity/.test(text)) tags.add("movement")
  if (/damage|overlap|lifespan|physics/.test(text)) tags.add("gameplay")
  if (/light|intensity|color/.test(text)) tags.add("lighting")
  if (/debug|drawdebug/.test(text)) tags.add("debug")

  if (tags.size === 0) tags.add("general")
  return [...tags]
}

function buildSummary(nodes, title) {
  if (!nodes.length) {
    return {
      summary: "未检测到蓝图节点。请从 UE 编辑器复制节点文本后粘贴。",
      features: [],
      tags: ["empty"],
      stats: { nodes: 0, calls: 0, events: 0, branches: 0 },
    }
  }

  const calls = nodes.filter((n) => n.kind === "call" && n.memberName)
  const events = nodes.filter((n) => n.kind === "event" || n.kind === "input" || n.kind === "entry")
  const branches = nodes.filter((n) => n.kind === "branch" || n.kind === "switch" || n.kind === "select")
  const vars = nodes.filter((n) => n.kind === "get" || n.kind === "set")
  const spawns = nodes.filter((n) => n.kind === "spawn" || n.memberName?.includes("Spawn"))

  const features = []
  const seen = new Set()

  for (const n of events) {
    const name = n.inputAction || n.memberName || n.label
    const key = "e:" + name
    if (seen.has(key)) continue
    seen.add(key)
    features.push(`入口/事件：${name}`)
  }

  for (const n of calls) {
    const doc = FUNCTION_DOCS[n.memberName]
    const key = "c:" + n.memberName
    if (seen.has(key)) continue
    seen.add(key)
    features.push(doc ? doc.summary : `调用：${n.memberName}`)
  }

  for (const n of spawns) {
    const key = "s:" + (n.memberName || n.nodeName)
    if (seen.has(key)) continue
    seen.add(key)
    features.push(`生成对象：${n.memberName || "SpawnActor"}`)
  }

  if (branches.length) features.push(`包含 ${branches.length} 处分支/选择逻辑`)
  if (vars.length) features.push(`读写变量约 ${vars.length} 次`)

  const tags = categorizeFromNodes(nodes, title)
  const headline = title
    ? `「${title}」主要功能概览`
    : "蓝图片段主要功能概览"

  const topCalls = [...new Set(calls.map((c) => c.memberName))].slice(0, 8)
  let summary = `${headline}。\n`
  summary += `共解析 ${nodes.length} 个节点（函数调用 ${calls.length}，事件/入口 ${events.length}，分支 ${branches.length}）。\n`
  if (topCalls.length) {
    summary += `关键调用：${topCalls.join("、")}。\n`
  }
  if (features.length) {
    summary += "要点：\n" + features.slice(0, 12).map((f, i) => `${i + 1}. ${f}`).join("\n")
  }

  return {
    summary,
    features,
    tags,
    stats: {
      nodes: nodes.length,
      calls: calls.length,
      events: events.length,
      branches: branches.length,
      variables: vars.length,
    },
  }
}

function sanitizeIdent(name, fallback = "Value") {
  if (!name) return fallback
  const s = String(name).replace(/[^A-Za-z0-9_]/g, "_")
  return /^[0-9]/.test(s) ? "_" + s : s
}

function buildCppPseudocode(nodes, title) {
  if (!nodes.length) {
    return `// 无节点可转换\n// 请粘贴从 UE 复制的蓝图文本`
  }

  const fnName = sanitizeIdent(
    (title || "BlueprintSnippet").replace(/\s+/g, "_"),
    "BlueprintSnippet"
  )
  const lines = []
  lines.push(`// Auto-generated C++ pseudocode from Blueprint text`)
  lines.push(`// Not production-ready — review types, includes, and latent nodes.`)
  lines.push(`void ${fnName}()`)
  lines.push(`{`)

  const indent = "    "
  let step = 1

  for (const n of nodes) {
    if (n.kind === "knot" || n.kind === "comment") continue

    if (n.kind === "entry") {
      lines.push(`${indent}// [${step++}] Function entry: ${n.memberName || "Entry"}`)
      continue
    }
    if (n.kind === "event" || n.kind === "input") {
      const name = n.inputAction || n.memberName || n.label
      lines.push(`${indent}// [${step++}] Event / Input: ${name}`)
      if (n.kind === "input") {
        lines.push(`${indent}// Bind in SetupPlayerInputComponent or Enhanced Input`)
      }
      continue
    }
    if (n.kind === "branch") {
      lines.push(`${indent}// [${step++}] Branch`)
      lines.push(`${indent}if (/* Condition */ true)`)
      lines.push(`${indent}{`)
      lines.push(`${indent}${indent}// Then`)
      lines.push(`${indent}}`)
      lines.push(`${indent}else`)
      lines.push(`${indent}{`)
      lines.push(`${indent}${indent}// Else`)
      lines.push(`${indent}}`)
      continue
    }
    if (n.kind === "sequence") {
      lines.push(`${indent}// [${step++}] Execution Sequence (Then 0..N)`)
      continue
    }
    if (n.kind === "get") {
      const v = sanitizeIdent(n.varName || n.memberName, "Var")
      lines.push(`${indent}// [${step++}] Get ${v}`)
      lines.push(`${indent}auto ${v} = this->${v};`)
      continue
    }
    if (n.kind === "set") {
      const v = sanitizeIdent(n.varName || n.memberName, "Var")
      lines.push(`${indent}// [${step++}] Set ${v}`)
      lines.push(`${indent}this->${v} = /* NewValue */;`)
      continue
    }
    if (n.kind === "spawn" || n.memberName === "BeginDeferredActorSpawnFromClass") {
      lines.push(`${indent}// [${step++}] Spawn actor`)
      lines.push(`${indent}AActor* Spawned = GetWorld()->SpawnActor<AActor>(/* Class */, /* Transform */);`)
      continue
    }
    if (n.kind === "cast") {
      lines.push(`${indent}// [${step++}] Dynamic cast`)
      lines.push(`${indent}if (auto* AsType = Cast</* TargetClass */>(/* Object */)) { /* ... */ }`)
      continue
    }
    if (n.kind === "call" && n.memberName) {
      const doc = FUNCTION_DOCS[n.memberName]
      lines.push(`${indent}// [${step++}] ${n.memberName}${doc ? " — " + doc.summary : ""}`)
      if (doc?.cpp) {
        lines.push(`${indent}${doc.cpp};`)
      } else {
        lines.push(`${indent}/* ${n.memberName} */(...);`)
      }
      continue
    }
    if (n.kind === "result") {
      lines.push(`${indent}// [${step++}] Function result / return`)
      lines.push(`${indent}return;`)
      continue
    }
    lines.push(`${indent}// [${step++}] ${n.label}: ${n.memberName || n.className}`)
  }

  lines.push(`}`)
  lines.push(``)
  lines.push(`// Detected symbols:`)
  const symbols = [
    ...new Set(
      nodes
        .map((n) => n.memberName || n.varName || n.inputAction)
        .filter(Boolean)
    ),
  ]
  for (const s of symbols.slice(0, 40)) {
    lines.push(`//  - ${s}`)
  }

  return lines.join("\n")
}

export function analyzeBlueprint(blueprintText, title = "") {
  const nodes = parseNodes(blueprintText)
  const analysis = buildSummary(nodes, title)
  const cpp = buildCppPseudocode(nodes, title)
  return {
    nodes,
    summary: analysis.summary,
    features: analysis.features,
    tags: analysis.tags,
    stats: analysis.stats,
    cpp,
  }
}

export function suggestTitle(blueprintText) {
  const nodes = parseNodes(blueprintText)
  const entry = nodes.find((n) => n.kind === "entry" && n.memberName)
  if (entry?.memberName && entry.memberName !== "UserConstructionScript") {
    return entry.memberName
  }
  const input = nodes.find((n) => n.inputAction)
  if (input?.inputAction) return `Input_${input.inputAction}`
  const call = nodes.find((n) => n.kind === "call" && n.memberName)
  if (call?.memberName) return call.memberName
  return "未命名蓝图片段"
}

export { parseNodes, FUNCTION_DOCS }
