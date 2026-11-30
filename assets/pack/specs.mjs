// A paired field is [Japanese, English]. The catalog still exposes per-locale records.
export function entry(id, family, fields) {
  function locale(index) {
    const { name, summary, problem, flow, complete, reconsider, guard } = Object.fromEntries(
      Object.entries(fields).map(([key, pair]) => [key, pair[index]]),
    )
    const ja = index === 0
    return {
      name,
      summary,
      problem,
      flow,
      reconsider,
      guard,
      request: ja
        ? `既存画面に「${name}」を追加してください。${flow}`
        : `Add a ${name.toLowerCase()} to the existing screen. ${flow}`,
      measure: ja
        ? `start は初めて操作したとき。complete は${complete}とき。どちらも表示中に各1回。cta_click は結果から次の手順を開くたび。`
        : `Emit start on the first interaction and complete ${complete}, once each per view. Emit cta_click when opening the next step from the result.`,
    }
  }
  return { id, family, ja: locale(0), en: locale(1) }
}
