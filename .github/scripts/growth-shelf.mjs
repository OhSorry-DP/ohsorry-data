var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};

// i18n/docs.js
var init_docs = __esm({
  "i18n/docs.js"() {
  }
});

// i18n/grid.js
var init_grid = __esm({
  "i18n/grid.js"() {
  }
});

// i18n/analysis.js
var init_analysis = __esm({
  "i18n/analysis.js"() {
  }
});

// i18n/sp-recs.js
var spRecsEntries, spRecsMessages;
var init_sp_recs = __esm({
  "i18n/sp-recs.js"() {
    spRecsEntries = [
      ["dp.HANDS", "\uC591\uC190", "\u4E21\u624B", "Both hands"],
      ["dp.KEIMA", "\uACC4\uB9C8", "\u6842\u99AC\u62BC\u3057", "Knight Moves"],
      ["dp.STAIR_UP", "\uC67C\uC190 \uBC16\u2192\uC548 \uACC4\uB2E8 / \uC624\uB978\uC190 \uC548\u2192\uBC16 \uACC4\uB2E8", "\u5DE6\u624B \u5916\u2192\u5185\u968E\u6BB5 / \u53F3\u624B \u5185\u2192\u5916\u968E\u6BB5", "Left Inward Stairs / Right Outward Stairs"],
      ["dp.STAIR_DN", "\uC67C\uC190 \uC548\u2192\uBC16 \uACC4\uB2E8 / \uC624\uB978\uC190 \uBC16\u2192\uC548 \uACC4\uB2E8", "\u5DE6\u624B \u5185\u2192\u5916\u968E\u6BB5 / \u53F3\u624B \u5916\u2192\u5185\u968E\u6BB5", "Left Outward Stairs / Right Inward Stairs"],
      ["dp.HSTAIR_ONE", "\uD55C\uC190\uACC4\uB2E8", "\u7247\u624B\u968E\u6BB5", "One-hand Stairs"],
      ["dp.HSTAIR_ONEHAND_L", "\uC67C\uC190 \uD55C\uC190\uACC4\uB2E8", "\u5DE6\u624B\u306E\u7247\u624B\u968E\u6BB5", "Left-hand One-hand Stairs"],
      ["dp.HSTAIR_ONEHAND_R", "\uC624\uB978\uC190 \uD55C\uC190\uACC4\uB2E8", "\u53F3\u624B\u306E\u7247\u624B\u968E\u6BB5", "Right-hand One-hand Stairs"],
      ["dp.weakAxisEasierRange", "\uC57D\uC810 \uCD95\uC774\uB77C \uD55C \uB2E8\uACC4 \uC26C\uC6B4 \uBC94\uC704 \uC801\uC6A9 \uC911", "\u82E6\u624B\u8EF8\u306E\u305F\u30811\u6BB5\u968E\u6613\u3057\u3044\u7BC4\u56F2\u3092\u9069\u7528\u4E2D", "One-step easier range applied for weak axis"],
      ["dp.HSTAIR_TWIN", "\uC30D\uACC4\uB2E8", "\u4E21\u624B\u968E\u6BB5", "Both-hand Stairs"],
      ["dp.SPIRAL", "\uB098\uC120\uACC4\uB2E8", "\u87BA\u65CB\u968E\u6BB5", "Spiral Scales"],
      ["dp.SCR_KENSEI", "\uB3C4\uC57D\uC2A4\uD06C", "\u9375\u76E4+\u76BF\u306E\u8907\u5408", "Scratch-Key Hybrid"],
      ["dp.HANDS_LHAND", "\uC67C\uC190\uC8FC\uB3C4", "\u5DE6\u624B\u4E3B\u5C0E", "Left-Hand Dominant"],
      ["dp.HANDS_RHAND", "\uC624\uB978\uC190\uC8FC\uB3C4", "\u53F3\u624B\u4E3B\u5C0E", "Right-Hand Dominant"],
      ["dp.HANDS_SAME", "\uB300\uCE6D\uACC4\uB2E8", "\u5BFE\u79F0\u968E\u6BB5", "Symmetrical Stairs"],
      ["dp.HANDS_DIFF", "\uBE44\uB300\uCE6D\uACC4\uB2E8", "\u975E\u5BFE\u79F0\u968E\u6BB5", "Asymmetrical Stairs"],
      ["dp.HANDS_CROSS", "\uAD50\uCC28", "\u4EA4\u5DEE", "Crossing"],
      ["dp.HANDS_INDEP", "\uC591\uC190\uB3C5\uB9BD", "\u4E21\u624B\u72EC\u7ACB", "Hand independence"],
      ["dp.HANDS_ROLE", "\uC5ED\uD560\uBD84\uB9AC", "\u5F79\u5272\u5206\u62C5", "Separate roles"],
      ["feature.NOTES", "\uBC00\uB3C4", "\u7269\u91CF", "Density"],
      ["feature.CHORD", "\uB3D9\uCE58", "\u540C\u6642\u62BC\u3057", "Chords"],
      ["feature.PEAK", "\uD53C\uD06C", "\u30D4\u30FC\u30AF", "Peak Density"],
      ["feature.CHARGE", "\uCC28\uC9C0", "\u30C1\u30E3\u30FC\u30B8", "Charge"],
      ["feature.SCRATCH", "\uC2A4\uD06C\uB798\uCE58", "\u76BF", "Scratch"],
      ["feature.SOF-LAN", "\uC18C\uD504\uB780", "\u30BD\u30D5\u30E9\u30F3", "Soflan"],
      ["feature.PHRASE", "\uACC4\uB2E8", "\u968E\u6BB5", "Scales"],
      ["feature.JACK", "\uC5F0\uD0C0", "\u9023\u6253", "Jacks"],
      ["feature.TRILL", "\uD2B8\uB9B4", "\u30C8\u30EA\u30EB", "Trills"],
      ["feature.RAND", "\uB09C\uD0C0", "\u4E71\u6253", "Stream"],
      ["group.speed", "\uC18D\uB3C4 \uC138\uBD80", "\u901F\u5EA6\u306E\u8A73\u7D30", "Speed details"],
      ["group.layout", "\uBC30\uCE58 \uC138\uBD80", "\u914D\u7F6E\u306E\u8A73\u7D30", "Layout details"],
      ["group.trill", "\uC911\uC559 \uD2B8\uB9B4", "\u4E2D\u592E\u30C8\u30EA\u30EB", "Center trills"],
      ["group.fingering", "\uC6B4\uC9C0 \uAF2C\uC784", "\u904B\u6307\u306E\u7D61\u307F", "Awkward fingering"],
      ["group.charge", "\uCC28\uC9C0 \uC138\uBD80", "\u30C1\u30E3\u30FC\u30B8\u306E\u8A73\u7D30", "Charge details"],
      ["group.tendency", "\uC131\uD5A5 \uC138\uBD80", "\u50BE\u5411\u306E\u8A73\u7D30", "Tendency details"],
      ["axis.TRILL_SPEED", "\uD2B8\uB9B4\uC18D\uB3C4", "\u30C8\u30EA\u30EB\u901F\u5EA6", "Trill speed"],
      ["axis.JACK_SPEED", "\uB2E8\uD0C0\uC18D\uB3C4", "\u5358\u9375\u9023\u6253\u901F\u5EA6", "Single-key jack speed"],
      ["axis.AXIS_SPEED", "\uCD95\uC5F0\uD0C0\uC18D\uB3C4", "\u8EF8\u9023\u6253\u901F\u5EA6", "Anchor jack speed"],
      ["axis.STREAM_SPEED", "\uC2A4\uD2B8\uB9BC\uC18D\uB3C4", "\u30B9\u30C8\u30EA\u30FC\u30E0\u901F\u5EA6", "Stream speed"],
      ["axis.SPEED_MIX", "\uC18D\uB3C4\uD63C\uD569", "\u901F\u5EA6\u6DF7\u5408", "Mixed Speed"],
      ["axis.SCR_ROLL_SPEED", "\uC2A4\uD06C\uB864\uC18D\uB3C4", "\u76BF\u56DE\u3057\u306E\u901F\u5EA6", "Roll Speed"],
      ["axis.JUMP_WIDE", "\uB3C4\uC57D", "\u8DF3\u8E8D", "Wide jumps"],
      ["axis.DOUBLE_STAIR", "\uACB9\uACC4\uB2E8", "\u4E8C\u91CD\u968E\u6BB5", "Double Stairs"],
      ["axis.SPIRAL_UP", "\uC624\uB978\uB098\uC120", "\u53F3\u87BA\u65CB", "Right Spiral"],
      ["axis.SPIRAL_DN", "\uC67C\uB098\uC120", "\u5DE6\u87BA\u65CB", "Left Spiral"],
      ["axis.PHRASE_LOOP", "\uBC18\uBCF5\uD504\uB808\uC774\uC988", "\u53CD\u5FA9\u30D5\u30EC\u30FC\u30BA", "Repeated phrases"],
      ["axis.PHRASE_LOOP_FAST", "\uACE0\uC18D\uBC18\uBCF5", "\u9AD8\u901F\u53CD\u5FA9", "Fast repetition"],
      ["axis.PEAK_CHORD_SIZE", "\uCD5C\uB300\uB3D9\uC2DC", "\u6700\u5927\u540C\u6642\u62BC\u3057", "Largest chord"],
      ["axis.TRILL_K4", "3\xB74\uBC88", "3\u30FB4\u756A\u9375", "Keys 3\u20134"],
      ["axis.TRILL_K35", "3\xB75\uBC88", "3\u30FB5\u756A\u9375", "Keys 3 & 5"],
      ["axis.TRILL_K24", "2\xB74\uBC88", "2\u30FB4\u756A\u9375", "Keys 2 & 4"],
      ["axis.MISFINGER_K12", "1\xB72\uBC88 \uC2A4\uD06C", "1\u30FB2\u9375\u30B9\u30AF\u30E9\u30C3\u30C1", "Keys 1\u20132 Scratch"],
      ["axis.MISFINGER_K67", "6\xB77\uBC88 \uC2A4\uD06C", "6\u30FB7\u9375\u30B9\u30AF\u30E9\u30C3\u30C1", "Keys 6\u20137 Scratch"],
      ["axis.MISFINGER_RAND", "\uBD88\uADDC\uCE59 \uC2A4\uD06C", "\u4E0D\u898F\u5247\u30B9\u30AF\u30E9\u30C3\u30C1", "Irregular Scratch"],
      ["axis.CN_SOLO", "\uB2E8\uB3C5\uCC28\uC9C0", "\u5358\u72EC\u30C1\u30E3\u30FC\u30B8", "Standalone charge"],
      ["axis.CN_CHORD", "\uCC28\uC9C0\uB3D9\uC2DC", "\u30C1\u30E3\u30FC\u30B8\u540C\u6642\u62BC\u3057", "Charge chords"],
      ["axis.CN_MIX", "\uCC28\uC9C0\uD63C\uC7AC", "\u30C1\u30E3\u30FC\u30B8\u6DF7\u5728", "Mixed charge"],
      ["axis.CN_REPEAT", "\uCC28\uC9C0\uC5F0\uD0C0", "\u30C1\u30E3\u30FC\u30B8\u9023\u6253", "Charge jacks"],
      ["axis.CN_SHAPE", "\uCC28\uC9C0\uC774\uB3D9", "\u30C1\u30E3\u30FC\u30B8\u79FB\u52D5", "Charge movement"],
      ["axis.CN_HOLD", "\uB204\uB978\uCC44\uCC98\uB9AC", "\u62BC\u3057\u306A\u304C\u3089\u51E6\u7406", "Hold and tap"],
      ["axis.DELAY", "\uB51C\uB808\uC774", "\u30C7\u30A3\u30EC\u30A4", "Delay"],
      ["axis.ZURE", "\uC988\uB808", "\u30BA\u30EC", "Zure"],
      ["axis.GACHI", "\uAC00\uCE58\uC624\uC2DC", "\u30AC\u30C1\u62BC\u3057", "Gachi-oshi"],
      ["axis.DOUBLE_TRILL", "\uC774\uC911\uD2B8\uB9B4", "\u4E8C\u91CD\u30C8\u30EA\u30EB", "Double trill"],
      ["axis.DENIM", "\uB370\uB2D8", "\u30C7\u30CB\u30E0", "Denim"],
      ["axis.CN_MULTI", "\uB2E4\uC911\uCC28\uC9C0", "CN\u591A\u91CD", "Multiple CN"],
      ["axis.CN_OFFSET", "\uC2DC\uAC04\uCC28\uCC28\uC9C0", "CN\u6642\u9593\u5DEE", "Staggered CN"],
      ["sub.SCR_KENSEI", "\uACAC\uC81C\uC2A4\uD06C", "\u9375\u76E4+\u76BF\u306E\u8907\u5408", "Scratch-Key Hybrid"],
      ["sub.SCR_FAST", "\uACE0\uC18D\uC2A4\uD06C", "\u9AD8\u901F\u76BF", "High-speed scratch"],
      ["sub.SCR_ULTRA", "\uCD08\uACE0\uC18D\uC2A4\uD06C", "\u8D85\u9AD8\u901F\u76BF", "Hyper-speed scratch"],
      ["sub.SCR_MIX", "\uD63C\uD569\uC2A4\uD06C", "\u6DF7\u5408\u76BF", "Mixed scratch"],
      ["sub.JACK_SPEED", "\uB2E8\uC77C\uD0A4", "\u5358\u9375", "Single key"],
      ["sub.AXIS_SPEED", "\uCD95\uC5F0\uD0C0", "\u8EF8\u9023\u6253", "Anchor jacks"],
      ["sub.JUMP_WIDE", "\uC190\uC774\uB3D9", "\u624B\u306E\u79FB\u52D5", "Hand movement"],
      ["sub.SCR_ROLL_SPEED", "\uC21C\uC218\uC2A4\uD06C", "\u76BF\u306E\u307F", "Pure scratch"],
      ["sub.TRILL_K4", "4\uBC88\uD0A4\uD2B8\uB9B4", "4\u756A\u9375\u30C8\u30EA\u30EB", "Key 4 trills"],
      ["sub.TRILL_K35", "3\xB75\uBC88\uD0A4\uD2B8\uB9B4", "3\u30FB5\u756A\u9375\u30C8\u30EA\u30EB", "Keys 3 & 5 trills"],
      ["sub.TRILL_K24", "2\xB74/4\xB76\uD2B8\uB9B4", "2\u30FB4/4\u30FB6\u30C8\u30EA\u30EB", "2&4 / 4&6 trills"],
      ["sub.MISFINGER_K12", "1\xB72\uBC88 \uC2A4\uD06C", "1\u30FB2\u9375\u30B9\u30AF\u30E9\u30C3\u30C1", "Keys 1\u20132 Scratch"],
      ["sub.MISFINGER_K67", "6\xB77\uBC88 \uC2A4\uD06C", "6\u30FB7\u9375\u30B9\u30AF\u30E9\u30C3\u30C1", "Keys 6\u20137 Scratch"],
      ["sub.MISFINGER_RAND", "\uBD88\uADDC\uCE59 \uC2A4\uD06C", "\u4E0D\u898F\u5247\u30B9\u30AF\u30E9\u30C3\u30C1", "Irregular Scratch"],
      ["sub.SPIRAL_UP", "\uC624\uB978\uB098\uC120\uACC4\uB2E8", "\u53F3\u87BA\u65CB\u968E\u6BB5", "Right Spiral Scales"],
      ["sub.SPIRAL_DN", "\uC67C\uB098\uC120\uACC4\uB2E8", "\u5DE6\u87BA\u65CB\u968E\u6BB5", "Left Spiral Scales"],
      ["sub.DELAY", "\uB51C\uB808\uC774", "\u30C7\u30A3\u30EC\u30A4", "Delay"],
      ["sub.ZURE", "\uC988\uB808", "\u30BA\u30EC", "Zure"],
      ["sub.GACHI", "\uAC00\uCE58\uC624\uC2DC", "\u30AC\u30C1\u62BC\u3057", "Gachi-oshi"],
      ["sub.DOUBLE_TRILL", "\uC774\uC911\uD2B8\uB9B4", "\u4E8C\u91CD\u30C8\u30EA\u30EB", "Double trill"],
      ["sub.DENIM", "\uB370\uB2D8", "\u30C7\u30CB\u30E0", "Denim"],
      ["sub.CN_MULTI", "\uB2E4\uC911\uCC28\uC9C0", "CN\u591A\u91CD", "Multiple CN"],
      ["sub.CN_OFFSET", "\uC2DC\uAC04\uCC28\uCC28\uC9C0", "CN\u6642\u9593\u5DEE", "Staggered CN"],
      ["speed.low", "\uC800\uC18D", "\u4F4E\u901F", "Low Speed"],
      ["speed.mid", "\uC911\uC18D", "\u4E2D\u901F", "Mid Speed"],
      ["speed.high", "\uACE0\uC18D", "\u9AD8\u901F", "High Speed"],
      ["speed.hyper", "\uCD08\uACE0\uC18D", "\u8D85\u9AD8\u901F", "Hyper Speed"],
      ["speed.mixed", "\uD63C\uD569", "\u6DF7\u5408", "Mixed"],
      ["speed.none", "\uB864\uBBF8\uD615\uC131", "\u30ED\u30FC\u30EB\u672A\u5F62\u6210", "No established roll"],
      ["band.strong", "\uAC15", "\u5F37", "Strong"],
      ["band.mid", "\uC911", "\u4E2D", "Medium"],
      ["band.weak", "\uC57D", "\u5F31", "Weak"],
      ["section.challenge", "\uB3C4\uC804\uACE1", "\u6311\u6226\u66F2", "Challenge"],
      ["section.proper", "\uC801\uC815\uACE1", "\u9069\u6B63\u66F2", "On-level"],
      ["section.practice", "\uC5F0\uC2B5\uACE1", "\u7DF4\u7FD2\u66F2", "Practice"],
      ["section.solid", "\uC2E4\uB825\uB2E4\uC9C0\uAE30", "\u5730\u529B\u4E0A\u3052", "Skill building"],
      ["arr.off", "\uC815\uBC30", "\u6B63\u898F", "OFF"],
      ["arr.mirror", "\uBBF8\uB7EC", "\u93E1", "MIRROR"],
      ["arr.rRandom", "R\uB79C", "R\u4E71", "R-RANDOM"],
      ["arr.random", "\uB79C\uB364", "\u4E71", "RANDOM"],
      ["arr.sRandom", "S\uB79C", "S\u4E71", "S-RANDOM"],
      ["region.ac", "\uC5B4\uC2DC\uD074 \uCD94\uCC9C", "ASSIST\u72D9\u3044", "ASSIST targets"],
      ["region.ec", "\uC774\uC9C0\uD074 \uCD94\uCC9C", "EASY\u72D9\u3044", "EASY targets"],
      ["region.hc", "\uD558\uB4DC\uD074 \uCD94\uCC9C", "HARD\u72D9\u3044", "HARD targets"],
      ["region.ex", "EX\uD558\uB4DC \uCD94\uCC9C", "EX-HARD\u72D9\u3044", "EX-HARD targets"],
      ["region.fc", "FC \uCD94\uCC9C", "FC\u72D9\u3044", "FC targets"],
      ["caution", "\uAC1C\uC778\uCC28", "\u500B\u4EBA\u5DEE", "Player-dependent"],
      ["rank.cpi", "CPI {value}", "CPI {value}", "CPI {value}"],
      ["rank.goalCpi", "\uBAA9\uD45C {goal} \xB7 CPI {value}", "{goal}\u72D9\u3044 \xB7 CPI {value}", "Target {goal} \xB7 CPI {value}"],
      ["rank.sp11", "SP11 \u63A8\u5B9A {value}", "SP11 \u63A8\u5B9A {value}", "SP11 estimated {value}"],
      ["rank.goalSp11", "\uBAA9\uD45C {goal} \xB7 SP11 \u63A8\u5B9A {value}", "{goal}\u72D9\u3044 \xB7 SP11 \u63A8\u5B9A {value}", "Target {goal} \xB7 SP11 estimated {value}"]
    ];
    spRecsMessages = Object.fromEntries(["ko", "ja", "en"].map((lang, i) => [lang, Object.fromEntries(spRecsEntries.map(([key2, ...values]) => [`spRecs.${key2}`, values[i]]))]));
  }
});

// i18n/playdata.js
var playdataMessages, recsEntries, recsKeys;
var init_playdata = __esm({
  "i18n/playdata.js"() {
    init_sp_recs();
    playdataMessages = {
      ko: {
        "pd.recs.mode.origin": "\uD074\uB9AC\uC5B4",
        "pd.recs.mode.training": "\uC5F0\uC2B5",
        "pd.recs.mode.scoring": "\uC2A4\uCF54\uC5B4",
        "pd.recs.mode.special": "\uC2A4\uD398\uC15C",
        "pd.recs.desc.origin": "\uB7A8\uD504\uB97C \uC62C\uB9AC\uAE30 \uC88B\uC740 \uACE1",
        "pd.recs.desc.training": "\uC57D\uC810\xB7\uAC15\uC810 \uD328\uD134\uC744 \uC5F0\uC2B5\uD560 \uACE1",
        "pd.recs.desc.training.dp": "\uC57D\uC810\xB7\uAC15\uC810 \uD328\uD134\uC744 \uC5F0\uC2B5\uD560 \uACE1",
        "pd.recs.desc.scoring": "\uC810\uC218\uB97C \uC62C\uB9AC\uAE30 \uC88B\uC740 \uACE1",
        "pd.recs.desc.special": "\uC2E4\uB825\uB2E4\uC9C0\uAE30",
        "pd.recs.reroll": "\u21BB \uB2E4\uC2DC \uBF51\uAE30",
        "pd.train.pattern": "\uD328\uD134",
        "pd.train.all": "\uC804\uCCB4",
        "pd.train.weak": "\uC57D\uC810 \uC704\uC8FC",
        "pd.train.strong": "\uAC15\uC810 \uC704\uC8FC",
        "pd.train.details": "\uC138\uBD80",
        "pd.train.intensity": "\uAC15\uB3C4",
        "pd.train.range": "\u2606 \uBC94\uC704",
        "pd.train.bpm": "BPM",
        "pd.loading": "\uBD88\uB7EC\uC624\uB294 \uC911\uC785\uB2C8\uB2E4",
        "pd.userNotFound": "\uB4F1\uB85D\uB418\uC9C0 \uC54A\uC740 \uC720\uC800\uC785\uB2C8\uB2E4",
        "pd.invalidUser": "\uC798\uBABB\uB41C \uC720\uC800 ID \uC785\uB2C8\uB2E4",
        "pd.userError": "\uC720\uC800 \uC815\uBCF4\uB97C \uBD88\uB7EC\uC624\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4",
        "pd.noTab": "SP \uBAA8\uB4DC\uC5D0\uB294 {label} \uD0ED\uC774 \uC5C6\uC2B5\uB2C8\uB2E4",
        "pd.5ch.noTab": "DP \uBAA8\uB4DC\uC5D0\uB294 5ch \uD0ED\uC774 \uC5C6\uC2B5\uB2C8\uB2E4",
        "pd.5ch.base": "\uC9C0\uB825",
        "pd.5ch.individual": "\uAC1C\uC778\uCC28",
        "pd.5ch.baseTier": "\uC9C0\uB825{tier}",
        "pd.5ch.individualTier": "\uAC1C\uC778\uCC28{tier}",
        "pd.5ch.unclassified": "\uBBF8\uBD84\uB958",
        "pd.pending": "{label} \uC740(\uB294) \uC900\uBE44 \uC911\uC785\uB2C8\uB2E4",
        "pd.menu": "PlayData \uD558\uC704 \uBA54\uB274",
        "pd.viewRecommendations": "\uCD94\uCC9C\uACE1 \uBCF4\uAE30 \u203A",
        "pd.search": "\uACE1\uBA85 \uAC80\uC0C9",
        "pd.noResults": "\uACB0\uACFC \uC5C6\uC74C",
        "pd.layoutOn": "\uBC30\uCE58 ON",
        "pd.layoutOff": "\uBC30\uCE58 OFF",
        "pd.noData": "\uD50C\uB808\uC774 \uB370\uC774\uD130 \uC5C6\uC74C",
        "pd.recentError": "\uCD5C\uADFC \uAE30\uB85D\uC744 \uBD88\uB7EC\uC624\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4",
        "pd.noSongs": "\uD45C\uC2DC\uD560 \uACE1\uC774 \uC5C6\uC2B5\uB2C8\uB2E4",
        "pd.songsError": "\uACE1 \uBAA9\uB85D\uC744 \uBD88\uB7EC\uC624\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4",
        "pd.unrated": "\uBBF8\uBD84\uB958",
        "pd.filter.level": "Level",
        "pd.filter.version": "\uBC84\uC804",
        "pd.filter.versionUnknown": "\uBBF8\uC0C1",
        "pd.filter.versionLoading": "\uBC84\uC804 \uC815\uBCF4\uB97C \uBD88\uB7EC\uC624\uB294 \uC911",
        "pd.filter.versionError": "\uBC84\uC804 \uC815\uBCF4 \uB85C\uB4DC \uC2E4\uD328",
        "pd.filter.versionNotFound": "\uBC84\uC804 \uC815\uBCF4 \uC5C6\uC74C",
        "pd.filter.diff": "Diff",
        "pd.filter.lamp": "Lamp",
        "pd.filter.rank": "Rank",
        "pd.filter.sort": "Sort",
        "pd.filter.toggle": "\uD544\uD130",
        "pd.filter.all": "\uC804\uCCB4",
        "pd.filter.empty": "\uC120\uD0DD\uD55C \uD544\uD130\uC5D0 \uD574\uB2F9\uD558\uB294 \uACE1\uC774 \uC5C6\uC2B5\uB2C8\uB2E4.",
        "pd.filter.ascending": "\uC624\uB984\uCC28\uC21C",
        "pd.filter.descending": "\uB0B4\uB9BC\uCC28\uC21C",
        "pd.filter.sortName": "{label} {direction}",
        "pd.filter.diff.normal": "Normal",
        "pd.filter.diff.normal.short": "N",
        "pd.filter.diff.hyper": "Hyper",
        "pd.filter.diff.hyper.short": "H",
        "pd.filter.diff.another": "Another",
        "pd.filter.diff.another.short": "A",
        "pd.filter.diff.leggendaria": "Leggendaria",
        "pd.filter.diff.leggendaria.short": "L",
        "pd.filter.lamp.failed": "Failed",
        "pd.filter.lamp.failed.short": "Fail",
        "pd.filter.lamp.assist": "Assist",
        "pd.filter.lamp.assist.short": "AC",
        "pd.filter.lamp.easy": "Easy",
        "pd.filter.lamp.easy.short": "EC",
        "pd.filter.lamp.clear": "Clear",
        "pd.filter.lamp.clear.short": "CL",
        "pd.filter.lamp.hard": "Hard",
        "pd.filter.lamp.hard.short": "HC",
        "pd.filter.lamp.exhard": "Ex-Hard",
        "pd.filter.lamp.exhard.short": "Ex-H",
        "pd.filter.lamp.fullcombo": "FullCombo",
        "pd.filter.lamp.fullcombo.short": "FC",
        "pd.filter.rank.noplay": "NoPlay",
        "pd.filter.rank.noplay.short": "NP",
        "pd.filter.rank.cminus": "C-",
        "pd.filter.rank.cminus.short": "C-",
        "pd.filter.rank.b": "B",
        "pd.filter.rank.b.short": "B",
        "pd.filter.rank.a": "A",
        "pd.filter.rank.a.short": "A",
        "pd.filter.rank.aa": "AA",
        "pd.filter.rank.aa.short": "AA",
        "pd.filter.rank.aaa": "AAA",
        "pd.filter.rank.aaa.short": "AAA",
        "pd.filter.sort.title": "Title",
        "pd.filter.sort.title.short": "Title",
        "pd.filter.sort.level": "Level",
        "pd.filter.sort.level.short": "Level",
        "pd.filter.sort.zasa": "zasa",
        "pd.filter.sort.zasa.short": "zasa",
        "pd.filter.sort.grid": "Grid",
        "pd.filter.sort.grid.short": "Grid",
        "pd.filter.sort.lamp": "Lamp",
        "pd.filter.sort.lamp.short": "Lamp",
        "pd.filter.sort.rate": "Rate",
        "pd.filter.sort.rate.short": "Rate",
        "pd.filter.sort.bp": "BP",
        "pd.filter.sort.bp.short": "BP",
        "pd.sort.title": "Title",
        "pd.sort.level": "Level",
        "pd.sort.lamp": "Lamp",
        "pd.sort.rate": "Rate",
        "pd.sort.dbr": "DBR_Lv",
        "pd.sort.gamelv": "Game_Lv",
        "pd.previousDate": "\uC774\uC804 \uB0A0\uC9DC",
        "pd.nextDate": "\uB2E4\uC74C \uB0A0\uC9DC",
        "pd.uploaded": "{date} \uC5C5\uB85C\uB4DC",
        "pd.recentRange.title": "\uC5C5\uB85C\uB4DC \uAD6C\uAC04",
        "pd.recentRange.trigger": "\uC5C5\uB85C\uB4DC \uAD6C\uAC04 \uC120\uD0DD",
        "pd.recentRange.from": "\uC2DC\uC791",
        "pd.recentRange.to": "\uB05D",
        "pd.recentRange.hint": "KST, YYYY-MM-DD hh:mm:ss",
        "pd.recentRange.apply": "\uC801\uC6A9",
        "pd.recentRange.day": "\uD558\uB8E8 \uBCF4\uAE30",
        "pd.recentRange.invalid": "\uB0A0\uC9DC\uC640 \uC2DC\uAC04\uC744 \uC62C\uBC14\uB974\uAC8C \uC785\uB825\uD574 \uC8FC\uC138\uC694.",
        "pd.recentRange.order": "\uC2DC\uC791\uC740 \uB05D\uBCF4\uB2E4 \uB2A6\uC744 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.",
        "pd.recentRange.header": "{from} ~ {to}",
        "pd.recentRange.empty": "\uC774 \uAD6C\uAC04\uC5D0 \uAE30\uB85D\uC774 \uC5C6\uC2B5\uB2C8\uB2E4.",
        "pd.recentRange.previous": "\uC774\uC804 \uAD6C\uAC04",
        "pd.recentRange.next": "\uB2E4\uC74C \uAD6C\uAC04",
        "pd.recentPicker.calendar": "\uB2EC\uB825",
        "pd.recentPicker.hours": "\uC2DC\uAC04",
        "pd.recentPicker.target": "{field} \uB0A0\uC9DC\uC640 \uC2DC\uAC04 \uC120\uD0DD",
        "pd.recentPicker.month": "{year}\uB144 {month}\uC6D4",
        "pd.recentPicker.prevMonth": "\uC774\uC804 \uB2EC",
        "pd.recentPicker.nextMonth": "\uB2E4\uC74C \uB2EC",
        "pd.recentPicker.recorded": "\uAE30\uB85D \uC788\uC74C",
        "pd.recentPicker.date": "{date}",
        "pd.recentPicker.hour": "{hour}\uC2DC",
        "pd.recentPicker.withRecords": "{label}, {records}",
        "pd.recentPicker.weekday.sun": "\uC77C",
        "pd.recentPicker.weekday.mon": "\uC6D4",
        "pd.recentPicker.weekday.tue": "\uD654",
        "pd.recentPicker.weekday.wed": "\uC218",
        "pd.recentPicker.weekday.thu": "\uBAA9",
        "pd.recentPicker.weekday.fri": "\uAE08",
        "pd.recentPicker.weekday.sat": "\uD1A0",
        "pd.dbrNoRecordLabel": "DBR \uAE30\uB85D \uC5C6\uC74C",
        "pd.dbrNoRecords": "DBR \uAE30\uB85D\uC774 \uC5C6\uC2B5\uB2C8\uB2E4",
        "pd.dbrNoDateRecords": "\uC774 \uB0A0\uC9DC\uC5D0 DBR \uAE30\uB85D\uC774 \uC5C6\uC2B5\uB2C8\uB2E4",
        "pd.dpNoDateRecords": "\uC774 \uB0A0\uC9DC\uC5D0 DP \uAE30\uB85D\uC774 \uC5C6\uC2B5\uB2C8\uB2E4",
        "pd.songs.one": "{count}\uACE1",
        "pd.songs.many": "{count}\uACE1",
        "pd.songSuffix.one": "\uACE1",
        "pd.songSuffix.many": "\uACE1",
        "pd.stats.all": "ALL",
        "pd.stats.summaryCount.one": "{count} \uACE1",
        "pd.stats.summaryCount.many": "{count} \uACE1",
        "pd.stats.graph": "\uADF8\uB798\uD504",
        "pd.stats.table": "\uD45C",
        "pd.stats.axis": "Stats \uCD95",
        "pd.stats.lamp": "\uB7A8\uD504",
        "pd.stats.dj": "\uD310\uC815",
        "pd.stats.total": "\uD569\uACC4",
        "pd.stats.belowB": "B \uC774\uD558",
        "pd.stats.none": "\uC5C6\uC74C",
        "pd.stats.segment.one": "{label}: {count}\uACE1",
        "pd.stats.segment.many": "{label}: {count}\uACE1",
        "pd.dbr.error": "DBR \uB370\uC774\uD130 \uB85C\uB4DC \uC2E4\uD328",
        "pd.dbr.empty": "DBR \uB370\uC774\uD130\uAC00 \uBE44\uC5B4 \uC788\uC2B5\uB2C8\uB2E4",
        "pd.dbr.tier": "\uCD94\uCC9C\uB3C4",
        "pd.dbr.strong": "\uC21C\uD68C",
        "pd.dbr.weak": "\uBCF4\uC644",
        "pd.dbr.tier0": "\u2606\uAC15\uCD94",
        "pd.dbr.tier1": "\u25CE\uCD94\uCC9C\u2191",
        "pd.dbr.tier2": "\u25CB\uBB34\uB09C\u2191",
        "pd.dbr.tier3": "\u25B3\uAE00\uC384\u2191",
        "pd.dbr.tier4": "\uC804\uCCB4",
        "pd.dbr.recommended": "\uCD94\uCC9C\uACE1",
        "pd.dbr.challenge": "\uB3C4\uC804\uACE1",
        "pd.dbr.proper": "\uC801\uC815\uACE1",
        "pd.dbr.practice": "\uC5F0\uC2B5\uACE1",
        "pd.dbr.sessionError": "\uB85C\uADF8\uC778 \uC0C1\uD0DC\uB97C \uD655\uC778\uD558\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4. \uC7A0\uC2DC \uD6C4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694",
        "pd.dbr.password": "\uCD08\uAE30 \uBE44\uBC00\uBC88\uD638 \uC0C1\uD0DC\uC785\uB2C8\uB2E4. \uC624\uC18C\uB9AC \uBCF8\uCCB4 \uD06C\uB864\uB7EC\uB97C \uB2E4\uC2DC \uC2E4\uD589\uD558\uAC70\uB098 INF\uC624\uC18C\uB9AC \uB9AC\uBAA8\uD2B8 \uBAA8\uB4DC\uC5D0\uC11C \uC811\uC18D\uD55C \uB4A4 \uBE44\uBC00\uBC88\uD638\uB97C \uBCC0\uACBD\uD558\uC138\uC694.",
        "pd.dbr.ownAccount": "\uBCF8\uC778 \uACC4\uC815\uC5D0\uC11C\uB9CC \uC810\uC218\uB97C \uC785\uB825\uD560 \uC218 \uC788\uC2B5\uB2C8\uB2E4",
        "pd.plays.scoreInfo": "\uC2A4\uCF54\uC5B4 \uC815\uBCF4",
        "pd.plays.recentTitle": "\uD50C\uB808\uC774\uB85C\uADF8",
        "pd.plays.showMore": "100\uD310 \uB354 \uBCF4\uAE30",
        "pd.timeline.back": "\uBAA9\uB85D\uC73C\uB85C \uB3CC\uC544\uAC00\uAE30",
        "pd.timeline.flat": "\uD3C9\uBA74",
        "pd.timeline.play": "\uC7AC\uC0DD",
        "pd.timeline.siblings": "\uAC19\uC740 \uACE1 \uD50C\uB808\uC774",
        "pd.timeline.recent": "\uCD5C\uADFC \uD310",
        "pd.timeline.previous": "\uC774\uC804 \uD310",
        "pd.timeline.judgmentOn": "\uD310\uC815 ON",
        "pd.timeline.judgmentOff": "\uD310\uC815 OFF",
        "pd.timeline.displayLabel": "\uD45C\uC2DC",
        "pd.timeline.filterLabel": "\uD310\uC815 \uD45C\uC2DC \uD544\uD130",
        "pd.timeline.filter.all": "\uBAA8\uB4E0 \uC2E4\uC218",
        "pd.timeline.filter.good": "GOOD \uC774\uD558",
        "pd.timeline.filter.miss": "BAD\xB7POOR",
        "pd.timeline.filter.off": "\uC548 \uBA48\uCDA4",
        "pd.timeline.stopLabel": "\uBA48\uCDA4",
        "pd.timeline.speed": "\uC7AC\uC0DD \uC18D\uB3C4",
        "pd.timeline.pause": "\uC77C\uC2DC\uC815\uC9C0",
        "pd.timeline.resume": "\uC7AC\uC0DD",
        "pd.timeline.replay3": "\u27F2 3\uCD08",
        "pd.timeline.previousFailure": "\u25C0 \uC2E4\uC218",
        "pd.timeline.nextFailure": "\uC2E4\uC218 \u25B6",
        "pd.timeline.playReady": "\uC7AC\uC0DD\uC744 \uB204\uB974\uAC70\uB098 \uC2E4\uC218\uB85C \uC774\uB3D9\uD574\uC694",
        "pd.timeline.chartOnly": "\uC774 \uD310\uC740 \uCC44\uBCF4\uB9CC \uBCFC \uC218 \uC788\uC5B4\uC694",
        "pd.timeline.playing": "\uC7AC\uC0DD \uC911",
        "pd.timeline.playingStop": "\uC7AC\uC0DD \uC911 \xB7 \uB2E4\uC74C {filter}\uC5D0\uC11C \uBA48\uCDB0\uC694",
        "pd.timeline.failureCount": "{filter} {count}\uAC1C",
        "pd.timeline.flatHint": "\uAD6C\uAC04 \uC704 \u25B6\uB97C \uB204\uB974\uBA74 \uAC70\uAE30\uC11C\uBD80\uD130 \uC7AC\uC0DD",
        "pd.timeline.grade.great": "GREAT",
        "pd.timeline.grade.good": "GOOD",
        "pd.timeline.grade.bad": "BAD",
        "pd.timeline.grade.poor": "POOR",
        "pd.timeline.scratch": "\uC2A4\uD06C\uB798\uCE58",
        "pd.timeline.key": "{number}\uBC88",
        "pd.timeline.spacing": "\uB178\uD2B8 \uAC04\uACA9",
        "pd.timeline.seek": "\uC2DC\uAC04 \uC774\uB3D9",
        "pd.timeline.note": "\uB178\uD2B8",
        "pd.timeline.holdNote": "\uD640\uB4DC \uB178\uD2B8",
        "pd.timeline.legend.fast": "FAST",
        "pd.timeline.legend.slow": "SLOW",
        "pd.timeline.legend.bad": "BAD",
        "pd.timeline.legend.poor": "POOR",
        "pd.timeline.legend.emptyPoor": "\u7A7APOOR",
        "pd.timeline.legend.unassigned": "\uBBF8\uB300\uC751",
        "pd.timeline.badge": "\uD310\uC815",
        "pd.timeline.open": "\uD53C\uB4DC\uBC31",
        "pd.timeline.chartOpen": "\uCC44\uBCF4 \uBCF4\uAE30",
        "pd.timeline.srandomReason": "S-RANDOM \uBC30\uCE58\uB294 \uB808\uC778\uC744 \uB300\uC751\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4",
        "pd.timeline.arrangementUnknown": "\uBC30\uCE58 \uBC88\uD638\uAC00 \uC5C6\uC5B4 \uC815\uBC30\uB85C \uBCF4\uC5EC\uC694",
        "pd.timeline.chartLoading": "\uCC44\uBCF4\uB97C \uBD88\uB7EC\uC624\uB294 \uC911\uC785\uB2C8\uB2E4",
        "pd.timeline.chartNotFound": "\uCC44\uBCF4\uB97C \uCC3E\uC744 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4",
        "pd.timeline.identityFailed": "\uACE1\uC744 \uC2DD\uBCC4\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4",
        "pd.timeline.unavailable": "\uCC44\uBCF4\uB97C \uBD88\uB7EC\uC62C \uC218 \uC5C6\uC2B5\uB2C8\uB2E4",
        "pd.timeline.dataError": "\uCC44\uBCF4 \uB370\uC774\uD130\uAC00 \uC62C\uBC14\uB974\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4",
        "pd.timeline.judgmentLoading": "\uD310\uC815\uC744 \uBD88\uB7EC\uC624\uB294 \uC911\uC785\uB2C8\uB2E4",
        "pd.timeline.notFound": "\uD310\uC815 \uAE30\uB85D\uC774 \uC5C6\uC2B5\uB2C8\uB2E4",
        "pd.timeline.unsupported": "\uC774 \uD50C\uB808\uC774 \uC124\uC815\uC740 \uD310\uC815 \uD0C0\uC784\uB77C\uC778\uC744 \uC9C0\uC6D0\uD558\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4",
        "pd.timeline.readFailed": "\uD310\uC815 \uAE30\uB85D\uC744 \uC77D\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4",
        "pd.timeline.unmatched": "\uD310\uC815\uC744 \uC544\uC9C1 \uCC44\uBCF4\uC5D0 \uB9DE\uCD94\uC9C0 \uBABB\uD588\uC5B4\uC694",
        "pd.timeline.selectionMissing": "\uC774 \uD50C\uB808\uC774 \uAE30\uB85D\uC744 \uCC3E\uC744 \uC218 \uC5C6\uAC70\uB098 \uC2DC\uAC01\uC774 \uC911\uBCF5\uB418\uC5C8\uC2B5\uB2C8\uB2E4",
        "pd.plays.arrangement": "\uBC30\uCE58",
        "pd.plays.exScore": "EX \uC2A4\uCF54\uC5B4",
        "pd.plays.djLevel": "DJ LEVEL",
        "pd.plays.bp": "BP",
        "pd.plays.judgeDetail": "\uD310\uC815 \uC0C1\uC138",
        "pd.plays.songDetail": "\uACE1 \uC0C1\uC138",
        "pd.plays.lanePattern": "\uB79C\uB364 \uB808\uC778 \uD328\uD134",
        "pd.plays.laneRating": "\uB808\uC778\uBCC4 \uD3C9\uAC00",
        "pd.plays.key": "{side} \uAC74\uBC18 {number}",
        "pd.plays.scratch": "{side} \uC2A4\uD06C\uB798\uCE58",
        "pd.plays.rank": "\uB7AD\uD06C",
        "pd.plays.exRate": "EX \uBE44\uC728",
        "pd.plays.unresolved": "\uB808\uC778 \uBBF8\uD655\uC815 {count}",
        "pd.plays.mismatch": "\uB808\uC778 \uAC80\uC99D \uBD88\uC77C\uCE58",
        "pd.plays.unknownSide": "\uC0AC\uC774\uB4DC \uBBF8\uD655\uC815"
      },
      ja: {
        "pd.recs.mode.origin": "\u30AF\u30EA\u30A2",
        "pd.recs.mode.training": "\u7DF4\u7FD2",
        "pd.recs.mode.scoring": "\u30B9\u30B3\u30A2",
        "pd.recs.mode.special": "\u30B9\u30DA\u30B7\u30E3\u30EB",
        "pd.recs.desc.origin": "\u30E9\u30F3\u30D7\u66F4\u65B0\u306B\u304A\u3059\u3059\u3081\u306E\u66F2",
        "pd.recs.desc.training": "\u5F31\u70B9\u30FB\u5F37\u307F\u306E\u30D1\u30BF\u30FC\u30F3\u3092\u7DF4\u7FD2\u3059\u308B\u66F2",
        "pd.recs.desc.training.dp": "\u5F31\u70B9\u30FB\u5F37\u307F\u306E\u30D1\u30BF\u30FC\u30F3\u3092\u7DF4\u7FD2\u3059\u308B\u66F2",
        "pd.recs.desc.scoring": "\u30B9\u30B3\u30A2\u66F4\u65B0\u3092\u72D9\u3048\u308B\u66F2",
        "pd.recs.desc.special": "\u5730\u529B\u4E0A\u3052",
        "pd.recs.reroll": "\u21BB \u5F15\u304D\u76F4\u3059",
        "pd.loading": "\u8AAD\u307F\u8FBC\u307F\u4E2D\u3067\u3059",
        "pd.userNotFound": "\u672A\u767B\u9332\u306E\u30E6\u30FC\u30B6\u30FC\u3067\u3059",
        "pd.invalidUser": "\u30E6\u30FC\u30B6\u30FCID\u304C\u6B63\u3057\u304F\u3042\u308A\u307E\u305B\u3093",
        "pd.userError": "\u30E6\u30FC\u30B6\u30FC\u60C5\u5831\u3092\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3067\u3057\u305F",
        "pd.noTab": "SP\u30E2\u30FC\u30C9\u306B\u306F{label}\u30BF\u30D6\u304C\u3042\u308A\u307E\u305B\u3093",
        "pd.5ch.noTab": "DP\u30E2\u30FC\u30C9\u306B\u306F5ch\u30BF\u30D6\u304C\u3042\u308A\u307E\u305B\u3093",
        "pd.5ch.base": "\u5730\u529B",
        "pd.5ch.individual": "\u500B\u4EBA\u5DEE",
        "pd.5ch.baseTier": "\u5730\u529B{tier}",
        "pd.5ch.individualTier": "\u500B\u4EBA\u5DEE{tier}",
        "pd.5ch.unclassified": "\u672A\u5206\u985E",
        "pd.pending": "{label}\u306F\u6E96\u5099\u4E2D\u3067\u3059",
        "pd.menu": "PlayData \u30B5\u30D6\u30E1\u30CB\u30E5\u30FC",
        "pd.viewRecommendations": "\u304A\u3059\u3059\u3081\u66F2\u3092\u898B\u308B \u203A",
        "pd.search": "\u66F2\u540D\u691C\u7D22",
        "pd.noResults": "\u7D50\u679C\u306A\u3057",
        "pd.layoutOn": "\u914D\u7F6E ON",
        "pd.layoutOff": "\u914D\u7F6E OFF",
        "pd.noData": "\u30D7\u30EC\u30FC\u30C7\u30FC\u30BF\u306A\u3057",
        "pd.recentError": "\u6700\u8FD1\u306E\u8A18\u9332\u3092\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3067\u3057\u305F",
        "pd.noSongs": "\u8868\u793A\u3059\u308B\u66F2\u304C\u3042\u308A\u307E\u305B\u3093",
        "pd.songsError": "\u66F2\u4E00\u89A7\u3092\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3067\u3057\u305F",
        "pd.unrated": "\u672A\u5206\u985E",
        "pd.filter.level": "Level",
        "pd.filter.version": "\u30D0\u30FC\u30B8\u30E7\u30F3",
        "pd.filter.versionUnknown": "\u4E0D\u660E",
        "pd.filter.versionLoading": "\u30D0\u30FC\u30B8\u30E7\u30F3\u60C5\u5831\u3092\u8AAD\u307F\u8FBC\u307F\u4E2D",
        "pd.filter.versionError": "\u30D0\u30FC\u30B8\u30E7\u30F3\u60C5\u5831\u306E\u8AAD\u307F\u8FBC\u307F\u306B\u5931\u6557\u3057\u307E\u3057\u305F",
        "pd.filter.versionNotFound": "\u30D0\u30FC\u30B8\u30E7\u30F3\u60C5\u5831\u304C\u3042\u308A\u307E\u305B\u3093",
        "pd.filter.diff": "Diff",
        "pd.filter.lamp": "Lamp",
        "pd.filter.rank": "Rank",
        "pd.filter.sort": "Sort",
        "pd.filter.toggle": "\u30D5\u30A3\u30EB\u30BF\u30FC",
        "pd.train.pattern": "\u30D1\u30BF\u30FC\u30F3",
        "pd.train.all": "\u3059\u3079\u3066",
        "pd.train.weak": "\u5F31\u70B9\u91CD\u8996",
        "pd.train.strong": "\u5F37\u307F\u91CD\u8996",
        "pd.train.details": "\u8A73\u7D30",
        "pd.train.intensity": "\u5F37\u5EA6",
        "pd.train.range": "\u2606\u7BC4\u56F2",
        "pd.train.bpm": "BPM",
        "pd.filter.all": "\u3059\u3079\u3066",
        "pd.filter.empty": "\u9078\u629E\u3057\u305F\u30D5\u30A3\u30EB\u30BF\u30FC\u306B\u8A72\u5F53\u3059\u308B\u66F2\u304C\u3042\u308A\u307E\u305B\u3093\u3002",
        "pd.filter.ascending": "\u6607\u9806",
        "pd.filter.descending": "\u964D\u9806",
        "pd.filter.sortName": "{label} {direction}",
        "pd.filter.diff.normal": "Normal",
        "pd.filter.diff.normal.short": "N",
        "pd.filter.diff.hyper": "Hyper",
        "pd.filter.diff.hyper.short": "H",
        "pd.filter.diff.another": "Another",
        "pd.filter.diff.another.short": "A",
        "pd.filter.diff.leggendaria": "Leggendaria",
        "pd.filter.diff.leggendaria.short": "L",
        "pd.filter.lamp.failed": "Failed",
        "pd.filter.lamp.failed.short": "Fail",
        "pd.filter.lamp.assist": "Assist",
        "pd.filter.lamp.assist.short": "AC",
        "pd.filter.lamp.easy": "Easy",
        "pd.filter.lamp.easy.short": "EC",
        "pd.filter.lamp.clear": "Clear",
        "pd.filter.lamp.clear.short": "CL",
        "pd.filter.lamp.hard": "Hard",
        "pd.filter.lamp.hard.short": "HC",
        "pd.filter.lamp.exhard": "Ex-Hard",
        "pd.filter.lamp.exhard.short": "Ex-H",
        "pd.filter.lamp.fullcombo": "FullCombo",
        "pd.filter.lamp.fullcombo.short": "FC",
        "pd.filter.rank.noplay": "NoPlay",
        "pd.filter.rank.noplay.short": "NP",
        "pd.filter.rank.cminus": "C-",
        "pd.filter.rank.cminus.short": "C-",
        "pd.filter.rank.b": "B",
        "pd.filter.rank.b.short": "B",
        "pd.filter.rank.a": "A",
        "pd.filter.rank.a.short": "A",
        "pd.filter.rank.aa": "AA",
        "pd.filter.rank.aa.short": "AA",
        "pd.filter.rank.aaa": "AAA",
        "pd.filter.rank.aaa.short": "AAA",
        "pd.filter.sort.title": "Title",
        "pd.filter.sort.title.short": "Title",
        "pd.filter.sort.level": "Level",
        "pd.filter.sort.level.short": "Level",
        "pd.filter.sort.zasa": "zasa",
        "pd.filter.sort.zasa.short": "zasa",
        "pd.filter.sort.grid": "Grid",
        "pd.filter.sort.grid.short": "Grid",
        "pd.filter.sort.lamp": "Lamp",
        "pd.filter.sort.lamp.short": "Lamp",
        "pd.filter.sort.rate": "Rate",
        "pd.filter.sort.rate.short": "Rate",
        "pd.filter.sort.bp": "BP",
        "pd.filter.sort.bp.short": "BP",
        "pd.sort.title": "\u66F2\u540D",
        "pd.sort.level": "\u30EC\u30D9\u30EB",
        "pd.sort.lamp": "\u30E9\u30F3\u30D7",
        "pd.sort.rate": "\u9054\u6210\u7387",
        "pd.sort.dbr": "DBR \u30EC\u30D9\u30EB",
        "pd.sort.gamelv": "\u516C\u5F0F\u30EC\u30D9\u30EB",
        "pd.previousDate": "\u524D\u306E\u65E5\u4ED8",
        "pd.nextDate": "\u6B21\u306E\u65E5\u4ED8",
        "pd.uploaded": "{date} \u30A2\u30C3\u30D7\u30ED\u30FC\u30C9",
        "pd.recentRange.title": "\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9\u671F\u9593",
        "pd.recentRange.trigger": "\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9\u671F\u9593\u3092\u9078\u629E",
        "pd.recentRange.from": "\u958B\u59CB",
        "pd.recentRange.to": "\u7D42\u4E86",
        "pd.recentRange.hint": "KST\u3001YYYY-MM-DD hh:mm:ss",
        "pd.recentRange.apply": "\u9069\u7528",
        "pd.recentRange.day": "1\u65E5\u8868\u793A",
        "pd.recentRange.invalid": "\u65E5\u6642\u3092\u6B63\u3057\u304F\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
        "pd.recentRange.order": "\u958B\u59CB\u306F\u7D42\u4E86\u3088\u308A\u5F8C\u306B\u3067\u304D\u307E\u305B\u3093\u3002",
        "pd.recentRange.header": "{from} ~ {to}",
        "pd.recentRange.empty": "\u3053\u306E\u671F\u9593\u306B\u8A18\u9332\u306F\u3042\u308A\u307E\u305B\u3093\u3002",
        "pd.recentRange.previous": "\u524D\u306E\u671F\u9593",
        "pd.recentRange.next": "\u6B21\u306E\u671F\u9593",
        "pd.recentPicker.calendar": "\u30AB\u30EC\u30F3\u30C0\u30FC",
        "pd.recentPicker.hours": "\u6642\u9593",
        "pd.recentPicker.target": "{field}\u65E5\u6642\u3092\u9078\u629E",
        "pd.recentPicker.month": "{year}\u5E74{month}\u6708",
        "pd.recentPicker.prevMonth": "\u524D\u306E\u6708",
        "pd.recentPicker.nextMonth": "\u6B21\u306E\u6708",
        "pd.recentPicker.recorded": "\u8A18\u9332\u3042\u308A",
        "pd.recentPicker.date": "{date}",
        "pd.recentPicker.hour": "{hour}\u6642",
        "pd.recentPicker.withRecords": "{label}\u3001{records}",
        "pd.recentPicker.weekday.sun": "\u65E5",
        "pd.recentPicker.weekday.mon": "\u6708",
        "pd.recentPicker.weekday.tue": "\u706B",
        "pd.recentPicker.weekday.wed": "\u6C34",
        "pd.recentPicker.weekday.thu": "\u6728",
        "pd.recentPicker.weekday.fri": "\u91D1",
        "pd.recentPicker.weekday.sat": "\u571F",
        "pd.dbrNoRecordLabel": "DBR \u8A18\u9332\u306A\u3057",
        "pd.dbrNoRecords": "DBR\u306E\u8A18\u9332\u304C\u3042\u308A\u307E\u305B\u3093",
        "pd.dbrNoDateRecords": "\u3053\u306E\u65E5\u4ED8\u306B\u306FDBR\u306E\u8A18\u9332\u304C\u3042\u308A\u307E\u305B\u3093",
        "pd.dpNoDateRecords": "\u3053\u306E\u65E5\u4ED8\u306B\u306FDP\u306E\u8A18\u9332\u304C\u3042\u308A\u307E\u305B\u3093",
        "pd.songs.one": "{count}\u66F2",
        "pd.songs.many": "{count}\u66F2",
        "pd.songSuffix.one": "\u66F2",
        "pd.songSuffix.many": "\u66F2",
        "pd.stats.all": "ALL",
        "pd.stats.summaryCount.one": "{count}\u66F2",
        "pd.stats.summaryCount.many": "{count}\u66F2",
        "pd.stats.graph": "\u30B0\u30E9\u30D5",
        "pd.stats.table": "\u8868",
        "pd.stats.axis": "Stats \u8EF8",
        "pd.stats.lamp": "\u30E9\u30F3\u30D7",
        "pd.stats.dj": "DJ LEVEL",
        "pd.stats.total": "\u5408\u8A08",
        "pd.stats.belowB": "B\u4EE5\u4E0B",
        "pd.stats.none": "\u306A\u3057",
        "pd.stats.segment.one": "{label}: {count}\u66F2",
        "pd.stats.segment.many": "{label}: {count}\u66F2",
        "pd.dbr.error": "DBR\u30C7\u30FC\u30BF\u3092\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3067\u3057\u305F",
        "pd.dbr.empty": "DBR\u30C7\u30FC\u30BF\u304C\u3042\u308A\u307E\u305B\u3093",
        "pd.dbr.tier": "\u304A\u3059\u3059\u3081\u5EA6",
        "pd.dbr.strong": "\u5F97\u610F\u91CD\u8996",
        "pd.dbr.weak": "\u82E6\u624B\u91CD\u8996",
        "pd.dbr.tier0": "\u2606\u5F37\u304F\u304A\u3059\u3059\u3081",
        "pd.dbr.tier1": "\u25CE\u304A\u3059\u3059\u3081\u2191",
        "pd.dbr.tier2": "\u25CB\u7121\u96E3\u2191",
        "pd.dbr.tier3": "\u25B3\u5FAE\u5999\u2191",
        "pd.dbr.tier4": "\u3059\u3079\u3066",
        "pd.dbr.recommended": "\u304A\u3059\u3059\u3081\u66F2",
        "pd.dbr.challenge": "\u6311\u6226\u66F2",
        "pd.dbr.proper": "\u9069\u6B63\u66F2",
        "pd.dbr.practice": "\u7DF4\u7FD2\u66F2",
        "pd.dbr.sessionError": "\u30ED\u30B0\u30A4\u30F3\u72B6\u614B\u3092\u78BA\u8A8D\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u3057\u3070\u3089\u304F\u3057\u3066\u304B\u3089\u518D\u8A66\u884C\u3057\u3066\u304F\u3060\u3055\u3044",
        "pd.dbr.password": "\u521D\u671F\u30D1\u30B9\u30EF\u30FC\u30C9\u306E\u72B6\u614B\u3067\u3059\u3002OhSorry\u306E\u30AF\u30ED\u30FC\u30E9\u30FC\u3092\u518D\u5B9F\u884C\u3059\u308B\u304B\u3001INFOhSorry\u306E\u30EA\u30E2\u30FC\u30C8\u30E2\u30FC\u30C9\u3067\u63A5\u7D9A\u3057\u3066\u30D1\u30B9\u30EF\u30FC\u30C9\u3092\u5909\u66F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
        "pd.dbr.ownAccount": "\u81EA\u5206\u306E\u30A2\u30AB\u30A6\u30F3\u30C8\u3067\u306E\u307F\u30B9\u30B3\u30A2\u3092\u5165\u529B\u3067\u304D\u307E\u3059",
        "pd.plays.scoreInfo": "\u30B9\u30B3\u30A2\u60C5\u5831",
        "pd.plays.recentTitle": "\u30D7\u30EC\u30A4\u30ED\u30B0",
        "pd.plays.showMore": "100\u30D7\u30EC\u30A4\u3092\u3055\u3089\u306B\u8868\u793A",
        "pd.timeline.back": "\u4E00\u89A7\u306B\u623B\u308B",
        "pd.timeline.flat": "\u30D5\u30E9\u30C3\u30C8",
        "pd.timeline.play": "\u518D\u751F",
        "pd.timeline.siblings": "\u540C\u3058\u66F2\u306E\u30D7\u30EC\u30A4",
        "pd.timeline.recent": "\u6700\u8FD1\u306E\u30D7\u30EC\u30A4",
        "pd.timeline.previous": "\u524D\u306E\u30D7\u30EC\u30A4",
        "pd.timeline.judgmentOn": "\u5224\u5B9A ON",
        "pd.timeline.judgmentOff": "\u5224\u5B9A OFF",
        "pd.timeline.displayLabel": "\u8868\u793A",
        "pd.timeline.filterLabel": "\u5224\u5B9A\u8868\u793A\u30D5\u30A3\u30EB\u30BF\u30FC",
        "pd.timeline.filter.all": "\u3059\u3079\u3066\u306E\u30DF\u30B9",
        "pd.timeline.filter.good": "GOOD \u4EE5\u4E0B",
        "pd.timeline.filter.miss": "BAD\u30FBPOOR",
        "pd.timeline.filter.off": "\u505C\u6B62\u3057\u306A\u3044",
        "pd.timeline.stopLabel": "\u505C\u6B62",
        "pd.timeline.speed": "\u518D\u751F\u901F\u5EA6",
        "pd.timeline.pause": "\u4E00\u6642\u505C\u6B62",
        "pd.timeline.resume": "\u518D\u751F",
        "pd.timeline.replay3": "\u27F2 3\u79D2",
        "pd.timeline.previousFailure": "\u25C0 \u30DF\u30B9",
        "pd.timeline.nextFailure": "\u30DF\u30B9 \u25B6",
        "pd.timeline.playReady": "\u518D\u751F\u3059\u308B\u304B\u30DF\u30B9\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044",
        "pd.timeline.chartOnly": "\u3053\u306E\u30D7\u30EC\u30A4\u306F\u8B5C\u9762\u306E\u307F\u8868\u793A\u3067\u304D\u307E\u3059",
        "pd.timeline.playing": "\u518D\u751F\u4E2D",
        "pd.timeline.playingStop": "\u518D\u751F\u4E2D \xB7 \u6B21\u306E{filter}\u3067\u505C\u6B62",
        "pd.timeline.failureCount": "{filter} {count}\u4EF6",
        "pd.timeline.flatHint": "\u533A\u9593\u4E0A\u306E\u25B6\u304B\u3089\u518D\u751F",
        "pd.timeline.grade.great": "GREAT",
        "pd.timeline.grade.good": "GOOD",
        "pd.timeline.grade.bad": "BAD",
        "pd.timeline.grade.poor": "POOR",
        "pd.timeline.scratch": "\u30B9\u30AF\u30E9\u30C3\u30C1",
        "pd.timeline.key": "{number}\u756A",
        "pd.timeline.spacing": "\u30CE\u30FC\u30C8\u9593\u9694",
        "pd.timeline.seek": "\u6642\u9593\u79FB\u52D5",
        "pd.timeline.note": "\u30CE\u30FC\u30C8",
        "pd.timeline.holdNote": "\u30DB\u30FC\u30EB\u30C9\u30CE\u30FC\u30C8",
        "pd.timeline.legend.fast": "FAST",
        "pd.timeline.legend.slow": "SLOW",
        "pd.timeline.legend.bad": "BAD",
        "pd.timeline.legend.poor": "POOR",
        "pd.timeline.legend.emptyPoor": "\u7A7APOOR",
        "pd.timeline.legend.unassigned": "\u672A\u5BFE\u5FDC",
        "pd.timeline.badge": "\u5224\u5B9A",
        "pd.timeline.open": "\u30D5\u30A3\u30FC\u30C9\u30D0\u30C3\u30AF",
        "pd.timeline.chartOpen": "\u8B5C\u9762\u3092\u898B\u308B",
        "pd.timeline.srandomReason": "S-RANDOM\u914D\u7F6E\u3067\u306F\u30EC\u30FC\u30F3\u3092\u5BFE\u5FDC\u4ED8\u3051\u3067\u304D\u307E\u305B\u3093",
        "pd.timeline.arrangementUnknown": "\u914D\u7F6E\u756A\u53F7\u304C\u306A\u3044\u305F\u3081\u6B63\u898F\u914D\u7F6E\u3067\u8868\u793A\u3057\u307E\u3059",
        "pd.timeline.chartLoading": "\u8B5C\u9762\u3092\u8AAD\u307F\u8FBC\u307F\u4E2D\u3067\u3059",
        "pd.timeline.chartNotFound": "\u8B5C\u9762\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093",
        "pd.timeline.identityFailed": "\u66F2\u3092\u7279\u5B9A\u3067\u304D\u307E\u305B\u3093",
        "pd.timeline.unavailable": "\u8B5C\u9762\u3092\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093",
        "pd.timeline.dataError": "\u8B5C\u9762\u30C7\u30FC\u30BF\u304C\u6B63\u3057\u304F\u3042\u308A\u307E\u305B\u3093",
        "pd.timeline.judgmentLoading": "\u5224\u5B9A\u3092\u8AAD\u307F\u8FBC\u307F\u4E2D\u3067\u3059",
        "pd.timeline.notFound": "\u5224\u5B9A\u8A18\u9332\u304C\u3042\u308A\u307E\u305B\u3093",
        "pd.timeline.unsupported": "\u3053\u306E\u30D7\u30EC\u30A4\u8A2D\u5B9A\u306F\u5224\u5B9A\u30BF\u30A4\u30E0\u30E9\u30A4\u30F3\u306B\u5BFE\u5FDC\u3057\u3066\u3044\u307E\u305B\u3093",
        "pd.timeline.readFailed": "\u5224\u5B9A\u8A18\u9332\u3092\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093",
        "pd.timeline.unmatched": "\u5224\u5B9A\u3092\u307E\u3060\u8B5C\u9762\u306B\u5BFE\u5FDC\u4ED8\u3051\u3067\u304D\u3066\u3044\u307E\u305B\u3093",
        "pd.timeline.selectionMissing": "\u30D7\u30EC\u30A4\u8A18\u9332\u304C\u898B\u3064\u304B\u3089\u306A\u3044\u304B\u3001\u6642\u523B\u304C\u91CD\u8907\u3057\u3066\u3044\u307E\u3059",
        "pd.plays.arrangement": "\u914D\u7F6E",
        "pd.plays.exScore": "EX SCORE",
        "pd.plays.djLevel": "DJ LEVEL",
        "pd.plays.bp": "BP",
        "pd.plays.judgeDetail": "\u5224\u5B9A\u8A73\u7D30",
        "pd.plays.songDetail": "\u66F2\u8A73\u7D30",
        "pd.plays.lanePattern": "\u30E9\u30F3\u30C0\u30E0\u30EC\u30FC\u30F3\u30D1\u30BF\u30FC\u30F3",
        "pd.plays.laneRating": "\u30EC\u30FC\u30F3\u5225\u8A55\u4FA1",
        "pd.plays.key": "{side} \u9375\u76E4 {number}",
        "pd.plays.scratch": "{side} \u30B9\u30AF\u30E9\u30C3\u30C1",
        "pd.plays.rank": "\u30E9\u30F3\u30AF",
        "pd.plays.exRate": "EX\u7387",
        "pd.plays.unresolved": "\u30EC\u30FC\u30F3\u672A\u78BA\u5B9A {count}",
        "pd.plays.mismatch": "\u30EC\u30FC\u30F3\u691C\u8A3C\u4E0D\u4E00\u81F4",
        "pd.plays.unknownSide": "\u30B5\u30A4\u30C9\u672A\u78BA\u5B9A"
      },
      en: {
        "pd.recs.mode.origin": "Clear",
        "pd.recs.mode.training": "Training",
        "pd.recs.mode.scoring": "Score",
        "pd.recs.mode.special": "Special",
        "pd.recs.desc.origin": "Songs for improving your lamp",
        "pd.recs.desc.training": "Songs for practicing weak and strong patterns",
        "pd.recs.desc.training.dp": "Songs for practicing weak and strong patterns",
        "pd.recs.desc.scoring": "Songs for improving your score",
        "pd.recs.desc.special": "Skill building",
        "pd.recs.reroll": "\u21BB Reroll",
        "pd.loading": "Loading",
        "pd.userNotFound": "Player not registered",
        "pd.invalidUser": "Invalid player ID",
        "pd.userError": "Could not load player information",
        "pd.noTab": "The {label} tab is unavailable in SP mode",
        "pd.5ch.noTab": "The 5ch tab is unavailable in DP mode",
        "pd.5ch.base": "Base",
        "pd.5ch.individual": "Individual",
        "pd.5ch.baseTier": "Base {tier}",
        "pd.5ch.individualTier": "Individual {tier}",
        "pd.5ch.unclassified": "Unclassified",
        "pd.pending": "{label} is coming soon",
        "pd.menu": "PlayData submenu",
        "pd.viewRecommendations": "View picks \u203A",
        "pd.search": "Search songs",
        "pd.noResults": "No results",
        "pd.layoutOn": "Lane option ON",
        "pd.layoutOff": "Lane option OFF",
        "pd.noData": "No play data",
        "pd.recentError": "Could not load recent records",
        "pd.noSongs": "No songs to display",
        "pd.songsError": "Could not load song list",
        "pd.unrated": "Unrated",
        "pd.filter.level": "Level",
        "pd.filter.version": "Version",
        "pd.filter.versionUnknown": "Unknown",
        "pd.filter.versionLoading": "Loading versions",
        "pd.filter.versionError": "Could not load versions",
        "pd.filter.versionNotFound": "No version data",
        "pd.filter.diff": "Diff",
        "pd.filter.lamp": "Lamp",
        "pd.filter.rank": "Rank",
        "pd.filter.sort": "Sort",
        "pd.filter.toggle": "Filter",
        "pd.train.pattern": "Pattern",
        "pd.train.all": "All",
        "pd.train.weak": "Weakness",
        "pd.train.strong": "Strength",
        "pd.train.details": "Details",
        "pd.train.intensity": "Intensity",
        "pd.train.range": "\u2606 range",
        "pd.train.bpm": "BPM",
        "pd.filter.all": "All",
        "pd.filter.empty": "No songs match the selected filters.",
        "pd.filter.ascending": "Ascending",
        "pd.filter.descending": "Descending",
        "pd.filter.sortName": "{label} {direction}",
        "pd.filter.diff.normal": "Normal",
        "pd.filter.diff.normal.short": "N",
        "pd.filter.diff.hyper": "Hyper",
        "pd.filter.diff.hyper.short": "H",
        "pd.filter.diff.another": "Another",
        "pd.filter.diff.another.short": "A",
        "pd.filter.diff.leggendaria": "Leggendaria",
        "pd.filter.diff.leggendaria.short": "L",
        "pd.filter.lamp.failed": "Failed",
        "pd.filter.lamp.failed.short": "Fail",
        "pd.filter.lamp.assist": "Assist",
        "pd.filter.lamp.assist.short": "AC",
        "pd.filter.lamp.easy": "Easy",
        "pd.filter.lamp.easy.short": "EC",
        "pd.filter.lamp.clear": "Clear",
        "pd.filter.lamp.clear.short": "CL",
        "pd.filter.lamp.hard": "Hard",
        "pd.filter.lamp.hard.short": "HC",
        "pd.filter.lamp.exhard": "Ex-Hard",
        "pd.filter.lamp.exhard.short": "Ex-H",
        "pd.filter.lamp.fullcombo": "FullCombo",
        "pd.filter.lamp.fullcombo.short": "FC",
        "pd.filter.rank.noplay": "NoPlay",
        "pd.filter.rank.noplay.short": "NP",
        "pd.filter.rank.cminus": "C-",
        "pd.filter.rank.cminus.short": "C-",
        "pd.filter.rank.b": "B",
        "pd.filter.rank.b.short": "B",
        "pd.filter.rank.a": "A",
        "pd.filter.rank.a.short": "A",
        "pd.filter.rank.aa": "AA",
        "pd.filter.rank.aa.short": "AA",
        "pd.filter.rank.aaa": "AAA",
        "pd.filter.rank.aaa.short": "AAA",
        "pd.filter.sort.title": "Title",
        "pd.filter.sort.title.short": "Title",
        "pd.filter.sort.level": "Level",
        "pd.filter.sort.level.short": "Level",
        "pd.filter.sort.zasa": "zasa",
        "pd.filter.sort.zasa.short": "zasa",
        "pd.filter.sort.grid": "Grid",
        "pd.filter.sort.grid.short": "Grid",
        "pd.filter.sort.lamp": "Lamp",
        "pd.filter.sort.lamp.short": "Lamp",
        "pd.filter.sort.rate": "Rate",
        "pd.filter.sort.rate.short": "Rate",
        "pd.filter.sort.bp": "BP",
        "pd.filter.sort.bp.short": "BP",
        "pd.sort.title": "Title",
        "pd.sort.level": "Level",
        "pd.sort.lamp": "Lamp",
        "pd.sort.rate": "Rate",
        "pd.sort.dbr": "DBR level",
        "pd.sort.gamelv": "Game level",
        "pd.previousDate": "Previous date",
        "pd.nextDate": "Next date",
        "pd.uploaded": "Uploaded {date}",
        "pd.recentRange.title": "Upload range",
        "pd.recentRange.trigger": "Choose upload range",
        "pd.recentRange.from": "Start",
        "pd.recentRange.to": "End",
        "pd.recentRange.hint": "KST, YYYY-MM-DD hh:mm:ss",
        "pd.recentRange.apply": "Apply",
        "pd.recentRange.day": "Day view",
        "pd.recentRange.invalid": "Enter a valid date and time.",
        "pd.recentRange.order": "Start cannot be later than end.",
        "pd.recentRange.header": "{from} ~ {to}",
        "pd.recentRange.empty": "No records in this range.",
        "pd.recentRange.previous": "Previous range",
        "pd.recentRange.next": "Next range",
        "pd.recentPicker.calendar": "Calendar",
        "pd.recentPicker.hours": "Hours",
        "pd.recentPicker.target": "Choose date and time for {field}",
        "pd.recentPicker.month": "{year}/{month}",
        "pd.recentPicker.prevMonth": "Previous month",
        "pd.recentPicker.nextMonth": "Next month",
        "pd.recentPicker.recorded": "Records available",
        "pd.recentPicker.date": "{date}",
        "pd.recentPicker.hour": "{hour}:00",
        "pd.recentPicker.withRecords": "{label}, {records}",
        "pd.recentPicker.weekday.sun": "Sun",
        "pd.recentPicker.weekday.mon": "Mon",
        "pd.recentPicker.weekday.tue": "Tue",
        "pd.recentPicker.weekday.wed": "Wed",
        "pd.recentPicker.weekday.thu": "Thu",
        "pd.recentPicker.weekday.fri": "Fri",
        "pd.recentPicker.weekday.sat": "Sat",
        "pd.dbrNoRecordLabel": "No DBR records",
        "pd.dbrNoRecords": "No DBR records",
        "pd.dbrNoDateRecords": "No DBR records for this date",
        "pd.dpNoDateRecords": "No DP records for this date",
        "pd.songs.one": "{count} song",
        "pd.songs.many": "{count} songs",
        "pd.songSuffix.one": " song",
        "pd.songSuffix.many": " songs",
        "pd.stats.all": "ALL",
        "pd.stats.summaryCount.one": "{count} song",
        "pd.stats.summaryCount.many": "{count} songs",
        "pd.stats.graph": "Graph",
        "pd.stats.table": "Table",
        "pd.stats.axis": "Stats axis",
        "pd.stats.lamp": "Lamp",
        "pd.stats.dj": "DJ LEVEL",
        "pd.stats.total": "Total",
        "pd.stats.belowB": "B or below",
        "pd.stats.none": "None",
        "pd.stats.segment.one": "{label}: {count} song",
        "pd.stats.segment.many": "{label}: {count} songs",
        "pd.dbr.error": "Could not load DBR data",
        "pd.dbr.empty": "No DBR data",
        "pd.dbr.tier": "Pick",
        "pd.dbr.strong": "Strength-first",
        "pd.dbr.weak": "Weakness-first",
        "pd.dbr.tier0": "\u2606Top pick",
        "pd.dbr.tier1": "\u25CERecommended\u2191",
        "pd.dbr.tier2": "\u25CBOkay\u2191",
        "pd.dbr.tier3": "\u25B3Questionable\u2191",
        "pd.dbr.tier4": "All",
        "pd.dbr.recommended": "Recommended",
        "pd.dbr.challenge": "Challenge",
        "pd.dbr.proper": "On-level",
        "pd.dbr.practice": "Practice",
        "pd.dbr.sessionError": "Could not check login status. Please try again later",
        "pd.dbr.password": "Your password is still the initial password. Run the OhSorry crawler again, or connect in INFOhSorry remote mode and change your password.",
        "pd.dbr.ownAccount": "You can only enter scores for your own account",
        "pd.plays.scoreInfo": "Score information",
        "pd.plays.recentTitle": "Play Log",
        "pd.plays.showMore": "Show 100 more",
        "pd.timeline.back": "Back to list",
        "pd.timeline.flat": "Flat",
        "pd.timeline.play": "Play",
        "pd.timeline.siblings": "Plays of this song",
        "pd.timeline.recent": "Most recent",
        "pd.timeline.previous": "Previous play",
        "pd.timeline.judgmentOn": "Judgments ON",
        "pd.timeline.judgmentOff": "Judgments OFF",
        "pd.timeline.displayLabel": "Display",
        "pd.timeline.filterLabel": "Judgment display filter",
        "pd.timeline.filter.all": "All misses",
        "pd.timeline.filter.good": "GOOD and below",
        "pd.timeline.filter.miss": "BAD and POOR",
        "pd.timeline.filter.off": "Do not stop",
        "pd.timeline.stopLabel": "Stop on",
        "pd.timeline.speed": "Playback speed",
        "pd.timeline.pause": "Pause",
        "pd.timeline.resume": "Play",
        "pd.timeline.replay3": "\u27F2 3 sec",
        "pd.timeline.previousFailure": "\u25C0 Previous miss",
        "pd.timeline.nextFailure": "Next miss \u25B6",
        "pd.timeline.playReady": "Press Play or choose a miss",
        "pd.timeline.chartOnly": "Chart view only for this play",
        "pd.timeline.playing": "Playing",
        "pd.timeline.playingStop": "Playing \xB7 stopping at next {filter}",
        "pd.timeline.failureCount": "{filter} {count}",
        "pd.timeline.flatHint": "Select \u25B6 above a section to play from there",
        "pd.timeline.grade.great": "GREAT",
        "pd.timeline.grade.good": "GOOD",
        "pd.timeline.grade.bad": "BAD",
        "pd.timeline.grade.poor": "POOR",
        "pd.timeline.scratch": "Scratch",
        "pd.timeline.key": "Key {number}",
        "pd.timeline.spacing": "Note spacing",
        "pd.timeline.seek": "Seek time",
        "pd.timeline.note": "Note",
        "pd.timeline.holdNote": "Hold note",
        "pd.timeline.legend.fast": "FAST",
        "pd.timeline.legend.slow": "SLOW",
        "pd.timeline.legend.bad": "BAD",
        "pd.timeline.legend.poor": "POOR",
        "pd.timeline.legend.emptyPoor": "Empty POOR",
        "pd.timeline.legend.unassigned": "Unmatched",
        "pd.timeline.badge": "Judgment",
        "pd.timeline.open": "Feedback",
        "pd.timeline.chartOpen": "View chart",
        "pd.timeline.srandomReason": "Lane matching is unavailable for S-RANDOM",
        "pd.timeline.arrangementUnknown": "Arrangement numbers are missing; showing the default layout",
        "pd.timeline.chartLoading": "Loading chart",
        "pd.timeline.chartNotFound": "Chart not found",
        "pd.timeline.identityFailed": "Could not identify the song",
        "pd.timeline.unavailable": "Chart could not be loaded",
        "pd.timeline.dataError": "Chart data is invalid",
        "pd.timeline.judgmentLoading": "Loading judgment",
        "pd.timeline.notFound": "No judgment record",
        "pd.timeline.unsupported": "This play setup does not support a judgment timeline",
        "pd.timeline.readFailed": "Could not read the judgment record",
        "pd.timeline.unmatched": "Judgments have not been matched to the chart yet",
        "pd.timeline.selectionMissing": "This play was not found or its timestamp is duplicated",
        "pd.plays.arrangement": "Arrangement",
        "pd.plays.exScore": "EX Score",
        "pd.plays.djLevel": "DJ LEVEL",
        "pd.plays.bp": "BP",
        "pd.plays.judgeDetail": "Judgment details",
        "pd.plays.songDetail": "Song details",
        "pd.plays.lanePattern": "Random lane pattern",
        "pd.plays.laneRating": "Lane ratings",
        "pd.plays.key": "{side} key {number}",
        "pd.plays.scratch": "{side} scratch",
        "pd.plays.rank": "Rank",
        "pd.plays.exRate": "EX rate",
        "pd.plays.unresolved": "Unresolved lanes {count}",
        "pd.plays.mismatch": "Lane validation mismatch",
        "pd.plays.unknownSide": "Side unknown"
      }
    };
    recsEntries = [
      ["tag.practice", "\uC5F0\uC2B5", "\u7DF4\u7FD2", "Practice"],
      ["tag.left", "\uC67C\uC190\uC704\uC8FC", "\u5DE6\u624B\u91CD\u8996", "Left-hand focus"],
      ["tag.right", "\uC624\uB978\uC190\uC704\uC8FC", "\u53F3\u624B\u91CD\u8996", "Right-hand focus"],
      ["tag.review", "\uBCF5\uC2B5", "\u5FA9\u7FD2", "Review"],
      ["tag.pattern", "\uD328\uD134\uC5F0\uC2B5", "\u30D1\u30BF\u30FC\u30F3\u7DF4\u7FD2", "Pattern practice"],
      ["tag.score", "\uC810\uC218\uD68C\uBCF5", "\u30B9\u30B3\u30A2\u56DE\u5FA9", "Score recovery"],
      ["tag.practical", "\uC2E4\uC804\uC5F0\uC2B5", "\u5B9F\u6226\u7DF4\u7FD2", "Applied practice"],
      ["menu", "Recommend \uD558\uC704 \uBA54\uB274", "Recommend \u30B5\u30D6\u30E1\u30CB\u30E5\u30FC", "Recommend submenu"],
      ["recommended", "\uCD94\uCC9C\uACE1", "\u304A\u3059\u3059\u3081\u66F2", "Recommended"],
      ["training", "\uC5F0\uC2B5\uACE1 \uCD94\uCC9C", "\u7DF4\u7FD2\u66F2", "Practice"],
      ["practiceJack", "\uC7AD", "\u7E26\u9023", "Jacks"],
      ["practiceJackSpeed", "\uC7AD \uC18D\uB3C4", "\u7E26\u9023\u901F\u5EA6", "Jack speed"],
      ["practiceAxisSpeed", "\uCD95\uC5F0\uD0C0", "\u8EF8\u9023\u6253", "Axis jacks"],
      ["practiceMixStair", "\uC11E\uC778 \uACC4\uB2E8", "\u6DF7\u5408\u968E\u6BB5", "Mixed stairs"],
      ["practiceMixTrill", "\uC11E\uC778 \uD2B8\uB9B4", "\u6DF7\u5408\u30C8\u30EA\u30EB", "Mixed trills"],
      ["practicePoly", "\uD3F4\uB9AC\uB9AC\uB4EC", "\u30DD\u30EA\u30EA\u30BA\u30E0", "Polyrhythm"],
      ["evidenceAll", "\uC804\uCCB4", "\u5168\u4F53", "All"],
      ["dpPracticeHandsSame", "\uAE38\uC774\uAC00 \uAC19\uC740 \uC591\uC190\uACC4\uB2E8", "\u9577\u3055\u304C\u540C\u3058\u4E21\u624B\u968E\u6BB5", "Equal-length both-hand stairs"],
      ["dpPracticeHandsDiff", "\uAE38\uC774\uAC00 \uB2E4\uB978 \uC591\uC190\uACC4\uB2E8", "\u9577\u3055\u304C\u9055\u3046\u4E21\u624B\u968E\u6BB5", "Unequal-length both-hand stairs"],
      ["dpPracticeHstairTwin", "\uC591\uC190\uACC4\uB2E8", "\u4E21\u624B\u968E\u6BB5", "Both-hand stairs"],
      ["dpPracticePeakChordSize", "\uD53C\uD06C \uC911 \uB3D9\uC2DC\uCE58\uAE30", "\u30D4\u30FC\u30AF\u4E2D\u306E\u540C\u6642\u62BC\u3057", "Peak-density chords"],
      ["dpPracticeHandsRole", "\uD55C\uC190\uC5D0 \uBAB0\uB9AC\uB294 \uD328\uD134", "\u7247\u624B\u306B\u504F\u308B\u914D\u7F6E", "One-hand-heavy patterns"],
      ["spTraining", "SP \uC5F0\uC2B5\uACE1", "SP \u7DF4\u7FD2\u66F2", "SP Practice"],
      ["spRecommended", "SP \uCD94\uCC9C\uACE1", "SP \u304A\u3059\u3059\u3081\u66F2", "SP Recommended"],
      ["v3", "\uC2E4\uB825\uB2E4\uC9C0\uAE30", "\u5730\u529B\u4E0A\u3052", "Skill building"],
      ["easy", "EASY \uD074\uB9AC\uC5B4 \uCD94\uCC9C", "EASY\u72D9\u3044", "EASY targets"],
      ["assist", "ASSIST \uD074\uB9AC\uC5B4 \uCD94\uCC9C", "ASSIST\u72D9\u3044", "ASSIST targets"],
      ["hard", "HARD \uD074\uB9AC\uC5B4 \uCD94\uCC9C", "HARD\u72D9\u3044", "HARD targets"],
      ["exHard", "EX-HARD \uD074\uB9AC\uC5B4 \uCD94\uCC9C", "EX-HARD\u72D9\u3044", "EX-HARD targets"],
      ["fullCombo", "FULL COMBO \uCD94\uCC9C", "FULL COMBO\u72D9\u3044", "FULL COMBO targets"],
      ["goal", "\uBAA9\uD45C", "\u72D9\u3044", "Target"],
      ["goal1", "\uBAA9\uD45C\u2460", "\u72D9\u3044\u2460", "Target\u2460"],
      ["goal2", "\uBAA9\uD45C\u2461", "\u72D9\u3044\u2461", "Target\u2461"],
      ["aGoal", "A \uBAA9\uD45C", "A\u72D9\u3044", "A targets"],
      ["aaMinusGoal", "AA\u2212 \uBAA9\uD45C", "AA\u2212\u72D9\u3044", "AA\u2212 targets"],
      ["aaGoal", "AA \uBAA9\uD45C", "AA\u72D9\u3044", "AA targets"],
      ["aaaMinusGoal", "AAA\u2212 \uBAA9\uD45C", "AAA\u2212\u72D9\u3044", "AAA\u2212 targets"],
      ["aaaGoal", "AAA \uBAA9\uD45C", "AAA\u72D9\u3044", "AAA targets"],
      ["maxGoal", "MAX\u2212 \uBAA9\uD45C", "MAX\u2212\u72D9\u3044", "MAX\u2212 targets"],
      ["p96Goal", "96% \uBAA9\uD45C", "96%\u72D9\u3044", "96% targets"],
      ["p97Goal", "97% \uBAA9\uD45C", "97%\u72D9\u3044", "97% targets"],
      ["p98Goal", "98% \uBAA9\uD45C", "98%\u72D9\u3044", "98% targets"],
      ["p99Goal", "99% \uBAA9\uD45C", "99%\u72D9\u3044", "99% targets"],
      ["maxFullGoal", "MAX \uBAA9\uD45C", "MAX\u72D9\u3044", "MAX targets"],
      ["recommendedMode", "\uCD94\uCC9C", "\u304A\u3059\u3059\u3081", "Recommended"],
      ["all", "\uC804\uCCB4", "\u3059\u3079\u3066", "All"],
      ["allWeak", "\uC804\uCCB4(\uC57D\uC810)", "\u3059\u3079\u3066\uFF08\u82E6\u624B\uFF09", "All (weaknesses)"],
      ["keyboardWeak", "\uAC74\uBC18(\uC57D\uC810)", "\u9375\u76E4\uFF08\u82E6\u624B\uFF09", "Keyboard (weaknesses)"],
      ["keyboardStrong", "\uAC74\uBC18(\uAC15\uC810)", "\u9375\u76E4\uFF08\u5F97\u610F\uFF09", "Keyboard (strengths)"],
      ["keyboard", "\uAC74\uBC18", "\u9375\u76E4", "Keyboard"],
      ["keyboardFeatures", "\uAC74\uBC18 \uD53C\uCC98", "\u9375\u76E4\u306E\u8B5C\u9762\u50BE\u5411", "Keyboard features"],
      ["bpmStrong", "BPM \uAC15\uC810\uC704\uC8FC", "BPM \u5F97\u610F\u91CD\u8996", "BPM Strength-first"],
      ["bpmWeak", "BPM \uC57D\uC810\uC704\uC8FC", "BPM \u82E6\u624B\u91CD\u8996", "BPM Weakness-first"],
      ["light", "\uAC00\uBCCD\uAC8C", "\u8EFD\u3081", "Light"],
      ["normal", "\uC801\uB2F9\uD788", "\u307B\u3069\u307B\u3069", "Moderate"],
      ["intense", "\uBE61\uC138\uAC8C", "\u3057\u3063\u304B\u308A", "Intense"],
      ["score", "\uC2A4\uCF54\uC5B4", "\u30B9\u30B3\u30A2", "Score"],
      ["lamp", "\uB7A8\uD504", "\u30E9\u30F3\u30D7", "Lamp"],
      ["retry", "\uB2E4\uC2DC \uC2DC\uB3C4", "\u518D\u8A66\u884C", "Try again"],
      ["loadError", "\uCD94\uCC9C \uB370\uC774\uD130\uB97C \uBD88\uB7EC\uC624\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4", "\u304A\u3059\u3059\u3081\u30C7\u30FC\u30BF\u3092\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3067\u3057\u305F", "Could not load recommendation data"],
      ["spSpecialLowStar", "SP \u2605 \uAC00 0.1 \uBBF8\uB9CC\uC774\uB77C \uC2A4\uD398\uC15C \uCD94\uCC9C\uC744 \uC544\uC9C1 \uC5F4\uC9C0 \uC54A\uC544\uC694.", "SP \u2605 \u304C0.1\u672A\u6E80\u306E\u305F\u3081\u3001\u30B9\u30DA\u30B7\u30E3\u30EB\u304A\u3059\u3059\u3081\u306F\u307E\u3060\u5229\u7528\u3067\u304D\u307E\u305B\u3093\u3002", "Special recommendations are not available yet because your SP \u2605 is below 0.1."],
      ["spSpecialFewAssistClears", "SP 12 \uC5D0\uC11C \uC5B4\uC2DC\uC2A4\uD2B8 \uD074\uB9AC\uC5B4 \uC774\uC0C1\uC774 10\uACE1 \uBBF8\uB9CC\uC774\uB77C \uC2A4\uD398\uC15C \uCD94\uCC9C\uC744 \uC544\uC9C1 \uC5F4\uC9C0 \uC54A\uC544\uC694.", "SP 12\u3067\u30A2\u30B7\u30B9\u30C8\u30AF\u30EA\u30A2\u4EE5\u4E0A\u306E\u66F2\u304C10\u66F2\u672A\u6E80\u306E\u305F\u3081\u3001\u30B9\u30DA\u30B7\u30E3\u30EB\u304A\u3059\u3059\u3081\u306F\u307E\u3060\u5229\u7528\u3067\u304D\u307E\u305B\u3093\u3002", "Special recommendations are not available yet because fewer than 10 SP 12 songs have an Assist Clear or better."],
      ["unavailable", "\uCD94\uCC9C \uAE30\uB2A5\uC744 \uC4F8 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4", "\u304A\u3059\u3059\u3081\u6A5F\u80FD\u3092\u5229\u7528\u3067\u304D\u307E\u305B\u3093", "Recommendations are unavailable"],
      ["noBase", "\uCD94\uCC9C \uAE30\uC900\uAC12\uC774 \uC5C6\uC5B4 \uC2E4\uB825\uB2E4\uC9C0\uAE30 \uCD94\uCC9C\uACE1\uC744 \uB9CC\uB4E4 \uC218 \uC5C6\uC5B4\uC694.", "\u57FA\u6E96\u5024\u304C\u306A\u3044\u305F\u3081\u5730\u529B\u4E0A\u3052\u306E\u304A\u3059\u3059\u3081\u66F2\u3092\u4F5C\u6210\u3067\u304D\u307E\u305B\u3093\u3002", "No baseline is available for Skill building."],
      ["noMatches", "\uC870\uAC74\uC5D0 \uB9DE\uB294 \uCD94\uCC9C\uACE1\uC774 \uC5C6\uC5B4\uC694.", "\u6761\u4EF6\u306B\u5408\u3046\u304A\u3059\u3059\u3081\u66F2\u304C\u3042\u308A\u307E\u305B\u3093\u3002", "No recommendations match these conditions."],
      ["noPractice", "\uC870\uAC74\uC5D0 \uB9DE\uB294 \uC5F0\uC2B5\uACE1\uC774 \uC5C6\uC5B4\uC694.", "\u6761\u4EF6\u306B\u5408\u3046\u7DF4\u7FD2\u66F2\u304C\u3042\u308A\u307E\u305B\u3093\u3002", "No practice songs match these conditions."],
      ["noSpPractice", "\uC870\uAC74\uC5D0 \uB9DE\uB294 SP \uC5F0\uC2B5\uACE1\uC774 \uC5C6\uC5B4\uC694.", "\u6761\u4EF6\u306B\u5408\u3046SP\u7DF4\u7FD2\u66F2\u304C\u3042\u308A\u307E\u305B\u3093\u3002", "No SP practice songs match these conditions."],
      ["bpmRangeEmpty", "\uC120\uD0DD\uD55C BPM \uAD6C\uAC04\uC5D0 \uCD94\uCC9C\uD560 \uACE1\uC774 \uC5C6\uC2B5\uB2C8\uB2E4.", "\u9078\u629E\u3057\u305FBPM\u5E2F\u306B\u304A\u3059\u3059\u3081\u306E\u66F2\u306F\u3042\u308A\u307E\u305B\u3093\u3002", "No songs to recommend in the selected BPM ranges."],
      ["misfingerK12", "1\xB72\uBC88 \uC2A4\uD06C", "1\u30FB2\u9375\u30B9\u30AF\u30E9\u30C3\u30C1", "1\u20132 key scratch"],
      ["misfingerK67", "6\xB77\uBC88 \uC2A4\uD06C", "6\u30FB7\u9375\u30B9\u30AF\u30E9\u30C3\u30C1", "6\u20137 key scratch"],
      ["misfingerRand", "\uBD88\uADDC\uCE59 \uC2A4\uD06C", "\u4E0D\u898F\u5247\u30B9\u30AF\u30E9\u30C3\u30C1", "Irregular scratch"],
      ["noSongs", "\uC870\uAC74\uC5D0 \uB9DE\uB294 \uACE1\uC774 \uC5C6\uC5B4\uC694.", "\u6761\u4EF6\u306B\u5408\u3046\u66F2\u304C\u3042\u308A\u307E\u305B\u3093\u3002", "No songs match these conditions."],
      ["noPlayedSongs", "\uC870\uAC74\uC5D0 \uB9DE\uB294 \uACE1\uC774 \uC5C6\uC5B4\uC694. (Played)", "\u6761\u4EF6\u306B\u5408\u3046\u30D7\u30EC\u30FC\u6E08\u307F\u306E\u66F2\u304C\u3042\u308A\u307E\u305B\u3093\u3002", "No played songs match these conditions."],
      ["noSectionSongs", "\uC774 \uAD6C\uAC04\uC5D4 \uACE1\uC774 \uC5C6\uC5B4\uC694.", "\u3053\u306E\u7BC4\u56F2\u306B\u306F\u66F2\u304C\u3042\u308A\u307E\u305B\u3093\u3002", "No songs in this range."],
      ["noData", "\uCD94\uCC9C \uB370\uC774\uD130 \uC5C6\uC74C", "\u304A\u3059\u3059\u3081\u30C7\u30FC\u30BF\u306A\u3057", "No recommendation data"],
      ["noRStar", "r\u2605 \uC815\uBCF4\uAC00 \uC5C6\uC5B4 \uBAA9\uD45C \uB4F1\uAE09\uC744 \uACC4\uC0B0\uD560 \uC218 \uC5C6\uC5B4\uC694.", "r\u2605\u60C5\u5831\u304C\u306A\u3044\u305F\u3081\u76EE\u6A19\u306EDJ LEVEL\u3092\u8A08\u7B97\u3067\u304D\u307E\u305B\u3093\u3002", "No r\u2605 data is available to calculate target grades."],
      ["noSpSpecial", "SP \uBAA8\uB4DC\uC5D0\uB294 Special \uCD94\uCC9C\uACE1\uC774 \uC5C6\uC2B5\uB2C8\uB2E4", "SP\u30E2\u30FC\u30C9\u306B\u306FSpecial\u306E\u304A\u3059\u3059\u3081\u66F2\u304C\u3042\u308A\u307E\u305B\u3093", "Special recommendations are unavailable in SP mode"],
      ["short", "\uD6C4\uBCF4 \uBD80\uC871", "\u5019\u88DC\u4E0D\u8DB3", "Too few candidates"],
      ["playedTip", "\uD55C \uBC88\uC774\uB77C\uB3C4 \uCE5C \uACE1(EX \uC2A4\uCF54\uC5B4 > 0)\uB9CC \uBCF4\uAE30", "\u30D7\u30EC\u30FC\u6E08\u307F\u306E\u66F2\uFF08EX SCORE > 0\uFF09\u306E\u307F\u8868\u793A", "Show played songs only (EX SCORE > 0)"],
      ["played", "Played", "\u30D7\u30EC\u30FC\u6E08\u307F", "Played"],
      ["subtab", "SP \uBAA8\uB4DC\uC5D0\uB294 {label} \uC11C\uBE0C\uD0ED\uC774 \uC5C6\uC2B5\uB2C8\uB2E4", "SP\u30E2\u30FC\u30C9\u306B\u306F{label}\u30B5\u30D6\u30BF\u30D6\u304C\u3042\u308A\u307E\u305B\u3093", "The {label} subtab is unavailable in SP mode"],
      ["error", "\uCD94\uCC9C \uB370\uC774\uD130 \uB85C\uB4DC \uC2E4\uD328: {error}", "\u304A\u3059\u3059\u3081\u30C7\u30FC\u30BF\u306E\u8AAD\u307F\u8FBC\u307F\u5931\u6557: {error}", "Could not load recommendation data: {error}"],
      ["emptyResult", "\uCD94\uCC9C \uB370\uC774\uD130 \uB85C\uB4DC \uC2E4\uD328: \uACB0\uACFC\uAC00 \uBE44\uC5B4 \uC788\uC2B5\uB2C8\uB2E4", "\u304A\u3059\u3059\u3081\u30C7\u30FC\u30BF\u306E\u8AAD\u307F\u8FBC\u307F\u5931\u6557: \u7D50\u679C\u304C\u7A7A\u3067\u3059", "Could not load recommendation data: empty result"],
      ["emptyWorker", "{label} \uCD94\uCC9C \uB370\uC774\uD130 \uB85C\uB4DC \uC2E4\uD328: \uC6CC\uCEE4 \uCD94\uCC9C \uCEE8\uD14D\uC2A4\uD2B8\uAC00 \uBE44\uC5B4 \uC788\uC2B5\uB2C8\uB2E4", "{label} \u304A\u3059\u3059\u3081\u30C7\u30FC\u30BF\u306E\u8AAD\u307F\u8FBC\u307F\u5931\u6557: \u30EF\u30FC\u30AB\u30FC\u306E\u304A\u3059\u3059\u3081\u30B3\u30F3\u30C6\u30AD\u30B9\u30C8\u304C\u7A7A\u3067\u3059", "{label} could not load recommendation data: empty worker recommendation context"],
      ["goalTag", "#{goal}\uBAA9\uD45C", "#{goal}\u72D9\u3044", "#{goal} target"],
      ["lowered", "{value} \uBE44\uC5B4 \uB0AE\uCDA4", "{value}\u306B\u5019\u88DC\u304C\u306A\u304F\u5F15\u304D\u4E0B\u3052", "Lowered from {value}: no candidates"],
      ["expanded", "\uBC94\uC704 \xB1{band}", "\u7BC4\u56F2 \xB1{band}", "Range \xB1{band}"]
    ];
    for (const [key2, ko, ja, en] of recsEntries) {
      for (const [lang, value] of Object.entries({ ko, ja, en })) playdataMessages[lang][`pd.recs.${key2}`] = value;
    }
    recsKeys = new Map([
      ...spRecsEntries.map(([key2, ko]) => [ko, `spRecs.${key2}`]),
      ...recsEntries.map(([key2, ko]) => [ko, `pd.recs.${key2}`]),
      ["1\xB72\uBC88 \uC2A4\uD06C", "pd.recs.misfingerK12"],
      ["6\xB77\uBC88 \uC2A4\uD06C", "pd.recs.misfingerK67"],
      ["\uBD88\uADDC\uCE59 \uC2A4\uD06C", "pd.recs.misfingerRand"],
      ["\uBD88\uB7EC\uC624\uB294 \uC911\uC785\uB2C8\uB2E4", "pd.loading"]
    ]);
  }
});

// i18n/song.js
var init_song = __esm({
  "i18n/song.js"() {
  }
});

// services/ui-lang.js
var init_ui_lang = __esm({
  "services/ui-lang.js"() {
  }
});

// i18n/profile.js
var profileMessages, messages;
var init_profile = __esm({
  "i18n/profile.js"() {
    profileMessages = { ko: {}, ja: {}, en: {} };
    messages = {
      loading: ["\uBD88\uB7EC\uC624\uB294 \uC911\uC785\uB2C8\uB2E4", "\u8AAD\u307F\u8FBC\u307F\u4E2D\u3067\u3059", "Loading"],
      notfound: ["\uB4F1\uB85D\uB418\uC9C0 \uC54A\uC740 \uC720\uC800\uC785\uB2C8\uB2E4", "\u672A\u767B\u9332\u306E\u30E6\u30FC\u30B6\u30FC\u3067\u3059", "Player not registered"],
      invalid: ["\uC798\uBABB\uB41C \uC720\uC800 ID \uC785\uB2C8\uB2E4", "\u30E6\u30FC\u30B6\u30FCID\u304C\u6B63\u3057\u304F\u3042\u308A\u307E\u305B\u3093", "Invalid player ID"],
      loadError: ["\uC720\uC800 \uC815\uBCF4\uB97C \uBD88\uB7EC\uC624\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4", "\u30E6\u30FC\u30B6\u30FC\u60C5\u5831\u3092\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3067\u3057\u305F", "Could not load player information"],
      noName: ["(\uC774\uB984 \uC5C6\uC74C)", "(\u540D\u524D\u306A\u3057)", "(No name)"],
      manualUploadRequesting: ["\uC694\uCCAD \uC911", "\u30EA\u30AF\u30A8\u30B9\u30C8\u4E2D", "Requesting"],
      manualUploadCooldown: ["\uB0A8\uC740 \uCFE8\uB2E4\uC6B4 {time}", "\u6B8B\u308A\u30AF\u30FC\u30EB\u30C0\u30A6\u30F3 {time}", "Cooldown remaining {time}"],
      manualUploadNow: ["\uC9C0\uAE08 \uC5C5\uB85C\uB4DC", "\u4ECA\u3059\u3050\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9", "Upload now"],
      manualUploadAccepted: ["\uC5C5\uB85C\uB4DC \uC608\uC57D\uB428", "\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9\u4E88\u7D04\u6E08\u307F", "Upload scheduled"],
      manualUploadHeld: ["\uD50C\uB808\uC774 \uC885\uB8CC \uD6C4 \uC5C5\uB85C\uB4DC \uC608\uC815", "\u30D7\u30EC\u30FC\u7D42\u4E86\u5F8C\u306B\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9\u4E88\u5B9A", "Upload scheduled after play ends"],
      manualUploadSuccess: ["\uC5C5\uB85C\uB4DC \uC644\uB8CC", "\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9\u5B8C\u4E86", "Upload complete"],
      manualUploadFailure: ["\uC5C5\uB85C\uB4DC \uC2E4\uD328", "\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9\u5931\u6557", "Upload failed"],
      manualUploadSkipped: ["\uC5C5\uB85C\uB4DC \uAC74\uB108\uB700", "\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9\u3092\u30B9\u30AD\u30C3\u30D7", "Upload skipped"],
      manualUploadRejected: ["\uC694\uCCAD\uC774 \uAC70\uC808\uB418\uC5C8\uC2B5\uB2C8\uB2E4", "\u30EA\u30AF\u30A8\u30B9\u30C8\u304C\u62D2\u5426\u3055\u308C\u307E\u3057\u305F", "Request was rejected"],
      "manualUploadCancelled.game_restarted": ["\uAC8C\uC784\uC774 \uB2E4\uC2DC \uC2DC\uC791\uB418\uC5B4 \uC5C5\uB85C\uB4DC\uAC00 \uCDE8\uC18C\uB418\uC5C8\uC2B5\uB2C8\uB2E4. \uB2E4\uC2DC \uB20C\uB7EC \uC8FC\uC138\uC694.", "\u30B2\u30FC\u30E0\u304C\u518D\u8D77\u52D5\u3055\u308C\u305F\u305F\u3081\u3001\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9\u304C\u30AD\u30E3\u30F3\u30BB\u30EB\u3055\u308C\u307E\u3057\u305F\u3002\u3082\u3046\u4E00\u5EA6\u62BC\u3057\u3066\u304F\u3060\u3055\u3044\u3002", "The upload was cancelled because the game restarted. Please press the button again."],
      "manualUploadCancelled.account_changed": ["\uACC4\uC815\uC774 \uBC14\uB00C\uC5B4 \uC5C5\uB85C\uB4DC\uAC00 \uCDE8\uC18C\uB418\uC5C8\uC2B5\uB2C8\uB2E4. \uACC4\uC815\uC744 \uD655\uC778\uD558\uACE0 \uB2E4\uC2DC \uB20C\uB7EC \uC8FC\uC138\uC694.", "\u30A2\u30AB\u30A6\u30F3\u30C8\u304C\u5909\u308F\u3063\u305F\u305F\u3081\u3001\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9\u304C\u30AD\u30E3\u30F3\u30BB\u30EB\u3055\u308C\u307E\u3057\u305F\u3002\u30A2\u30AB\u30A6\u30F3\u30C8\u3092\u78BA\u8A8D\u3057\u3066\u3001\u3082\u3046\u4E00\u5EA6\u62BC\u3057\u3066\u304F\u3060\u3055\u3044\u3002", "The upload was cancelled because the account changed. Please check the account and press the button again."],
      "manualUploadCancelled.game_exited": ["\uAC8C\uC784\uC774 \uC885\uB8CC\uB418\uC5B4 \uC5C5\uB85C\uB4DC\uAC00 \uCDE8\uC18C\uB418\uC5C8\uC2B5\uB2C8\uB2E4. \uD544\uC694\uD558\uBA74 \uB2E4\uC2DC \uB20C\uB7EC \uC8FC\uC138\uC694.", "\u30B2\u30FC\u30E0\u304C\u7D42\u4E86\u3057\u305F\u305F\u3081\u3001\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9\u304C\u30AD\u30E3\u30F3\u30BB\u30EB\u3055\u308C\u307E\u3057\u305F\u3002\u5FC5\u8981\u306B\u5FDC\u3058\u3066\u3082\u3046\u4E00\u5EA6\u62BC\u3057\u3066\u304F\u3060\u3055\u3044\u3002", "The upload was cancelled because the game exited. Please press the button again if needed."],
      "manualUploadCancelled.other": ["\uC5C5\uB85C\uB4DC\uAC00 \uCDE8\uC18C\uB418\uC5C8\uC2B5\uB2C8\uB2E4. \uB2E4\uC2DC \uB20C\uB7EC \uC8FC\uC138\uC694.", "\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9\u304C\u30AD\u30E3\u30F3\u30BB\u30EB\u3055\u308C\u307E\u3057\u305F\u3002\u3082\u3046\u4E00\u5EA6\u62BC\u3057\u3066\u304F\u3060\u3055\u3044\u3002", "The upload was cancelled. Please press the button again."],
      radarTotal: ["\uD569\uACC4 \uB808\uC774\uB354 \uC2A4\uCF54\uC5B4", "\u5408\u8A08\u30EC\u30FC\u30C0\u30FC\u30B9\u30B3\u30A2", "Total radar score"],
      radarTitle: ["\uB178\uD2B8 \uB808\uC774\uB354", "\u30CE\u30FC\u30C4\u30EC\u30FC\u30C0\u30FC", "Notes radar"],
      radarCompareSP: ["SP\uC640 \uBE44\uAD50 \u203A", "SP\u3068\u6BD4\u8F03 \u203A", "Compare SP \u203A"],
      radarCompareDP: ["DP\uC640 \uBE44\uAD50 \u203A", "DP\u3068\u6BD4\u8F03 \u203A", "Compare DP \u203A"],
      radarCompareClose: ["\uC811\uAE30 \u2039", "\u9589\u3058\u308B \u2039", "Close \u2039"],
      tabStats: ["Stats", "Stats", "Stats"],
      tabPersona: ["\uC131\uD5A5 \uBD84\uC11D", "\u50BE\u5411\u5206\u6790", "Persona"],
      tabAnalysis: ["\uBD84\uC11D \uADF8\uB798\uD504", "\u5206\u6790\u30B0\u30E9\u30D5", "Analysis"],
      trainingLink: ["\uC57D\uC810 \uC5F0\uC2B5\uACE1 \uBCF4\uAE30", "\u5F31\u70B9\u306E\u7DF4\u7FD2\u66F2\u3092\u898B\u308B", "View weakness practice songs"],
      analysisError: ["\uBD84\uC11D \uBAA8\uB4C8 \uB85C\uB4DC \uC2E4\uD328: {error}", "\u5206\u6790\u30E2\u30B8\u30E5\u30FC\u30EB\u306E\u8AAD\u307F\u8FBC\u307F\u5931\u6557: {error}", "Could not load analysis module: {error}"],
      personaEmpty: ["\uC131\uD5A5 \uB9AC\uD3EC\uD2B8\uAC00 \uC544\uC9C1 \uC5C6\uC2B5\uB2C8\uB2E4.", "\u50BE\u5411\u30EC\u30DD\u30FC\u30C8\u306F\u307E\u3060\u3042\u308A\u307E\u305B\u3093\u3002", "No report yet."],
      personaValuesMissing: ["\uB364\uD504\uB41C \uC131\uD5A5 \uC218\uCE58\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4. \uC131\uC801 \uC5C5\uB85C\uB4DC \uD6C4 \uB2E4\uC2DC \uD655\uC778\uD574 \uC8FC\uC138\uC694.", "\u30C0\u30F3\u30D7\u3055\u308C\u305F\u50BE\u5411\u5024\u304C\u3042\u308A\u307E\u305B\u3093\u3002\u30B9\u30B3\u30A2\u3092\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9\u3057\u3066\u304B\u3089\u518D\u5EA6\u3054\u78BA\u8A8D\u304F\u3060\u3055\u3044\u3002", "No dumped tendency values. Upload your scores and check again."],
      personaValuesStale: ["\uC131\uD5A5 \uC790\uB8CC\uAC00 \uC774\uC804 \uC0C1\uD0DC\uC785\uB2C8\uB2E4. \uAC31\uC2E0 \uD6C4 \uB2E4\uC2DC \uD655\uC778\uD574 \uC8FC\uC138\uC694.", "\u50BE\u5411\u30C7\u30FC\u30BF\u304C\u53E4\u304F\u306A\u3063\u3066\u3044\u307E\u3059\u3002\u66F4\u65B0\u3057\u3066\u304B\u3089\u518D\u5EA6\u3054\u78BA\u8A8D\u304F\u3060\u3055\u3044\u3002", "The tendency data is outdated. Refresh it and check again."],
      personaAxisMissing: ["\uC790\uB8CC \uC5C6\uC74C", "\u30C7\u30FC\u30BF\u306A\u3057", "No data"],
      personaSnapshotCaption: ["\uB364\uD504 \uC0DD\uC131 \uC2DC\uC810\uC758 \uC131\uD5A5 \xB7 \uBCF8\uC778 \uD3C9\uADE0 \uB300\uBE44 \uAC15\uC810+ / \uC57D\uC810\u2212. \uAE30\uC5EC\uACE1\uC740 \uD604\uC7AC \uAE30\uB85D \uAE30\uC900\uC785\uB2C8\uB2E4.", "\u30C0\u30F3\u30D7\u751F\u6210\u6642\u70B9\u306E\u50BE\u5411 \xB7 \u672C\u4EBA\u5E73\u5747\u6BD4\u306E\u5F97\u610F+ / \u82E6\u624B\u2212\u3002\u5BFE\u8C61\u66F2\u306F\u73FE\u5728\u306E\u8A18\u9332\u306B\u57FA\u3065\u304D\u307E\u3059\u3002", "Tendencies at dump time \xB7 strengths+ / weaknesses\u2212 vs. your mean. Contributing songs use your current records."],
      personaEmptyDetail: ["\uD45C\uBCF8(30\uCC44\uBCF4)\uC774 \uBD80\uC871\uD558\uAC70\uB098, \uC5C5\uB85C\uB4DC \uD6C4 \uB9AC\uD3EC\uD2B8 \uC0DD\uC131\uC774 \uC544\uC9C1 \uBC18\uC601\uB418\uC9C0 \uC54A\uC740 \uC0C1\uD0DC\uC785\uB2C8\uB2E4 \u2014 \uB2E4\uC74C \uC5C5\uB85C\uB4DC \uC2DC \uC790\uB3D9 \uC0DD\uC131\uB429\uB2C8\uB2E4.", "\u30B5\u30F3\u30D7\u30EB\uFF0830\u8B5C\u9762\uFF09\u304C\u4E0D\u8DB3\u3057\u3066\u3044\u308B\u304B\u3001\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9\u5F8C\u306E\u30EC\u30DD\u30FC\u30C8\u751F\u6210\u304C\u672A\u53CD\u6620\u3067\u3059 \u2014 \u6B21\u56DE\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9\u6642\u306B\u81EA\u52D5\u751F\u6210\u3055\u308C\u307E\u3059\u3002", "There may be fewer than 30 charts, or report generation after the upload is still pending \u2014 it will be generated automatically on the next upload."],
      charts: ["{count}\uCC44\uBCF4 \uBD84\uC11D", "{count}\u8B5C\u9762\u3092\u5206\u6790", "{count} charts analyzed"],
      chart: ["{count}\uCC44\uBCF4 \uBD84\uC11D", "{count}\u8B5C\u9762\u3092\u5206\u6790", "{count} chart analyzed"],
      generated: ["{date} \uC0DD\uC131", "{date} \u4F5C\u6210", "Generated {date}"],
      capture: ["\uCEA1\uCC98", "\u30AD\u30E3\u30D7\u30C1\u30E3", "Capture"],
      spLoading: ["SP \uBD84\uC11D \uBD88\uB7EC\uC624\uB294 \uC911...", "SP\u5206\u6790\u3092\u8AAD\u307F\u8FBC\u307F\u4E2D...", "Loading SP analysis..."],
      spError: ["SP \uD53C\uCC98 \uB370\uC774\uD130 \uB85C\uB4DC \uC2E4\uD328", "SP\u8B5C\u9762\u50BE\u5411\u30C7\u30FC\u30BF\u306E\u8AAD\u307F\u8FBC\u307F\u5931\u6557", "Could not load SP pattern features"],
      spInsufficient: ["SP \uD074\uB9AC\uC5B4 \uB370\uC774\uD130\uAC00 \uBD80\uC871\uD569\uB2C8\uB2E4 (CLEAR 5\uACE1 \uC774\uC0C1 \uD544\uC694).", "SP\u30AF\u30EA\u30A2\u30C7\u30FC\u30BF\u304C\u4E0D\u8DB3\u3057\u3066\u3044\u307E\u3059\uFF08CLEAR\u4EE5\u4E0A\u304C5\u66F2\u5FC5\u8981\uFF09\u3002", "Not enough SP clear data (at least 5 songs with CLEAR or above required)."],
      spReachNps: ["SP \uB3C4\uB2EC NPS", "SP\u5230\u9054NPS", "SP reach NPS"],
      dpReachNps: ["DP \uB3C4\uB2EC NPS", "DP\u5230\u9054NPS", "DP reach NPS"],
      spReachKeyboard: ["\uAC74\uBC18", "\u9375\u76E4", "Keyboard"],
      spReachScratch: ["\uC2A4\uD06C\uB798\uCE58", "\u30B9\u30AF\u30E9\u30C3\u30C1", "Scratch"],
      spReachAvg: ["\uD3C9\uADE0", "\u5E73\u5747", "Average"],
      spReachPeak: ["\uD53C\uD06C", "\u30D4\u30FC\u30AF", "Peak"],
      spReachFallback: ["\uD45C\uBCF8 \uC801\uC74C(\uCD94\uC815\uAC12)", "\u30B5\u30F3\u30D7\u30EB\u5C11(\u63A8\u5B9A\u5024)", "Few samples (estimate)"],
      spReachNoRecord: ["\uAE30\uB85D \uC5C6\uC74C", "\u8A18\u9332\u306A\u3057", "No record"],
      statsTitle: ["Stats", "Stats", "Stats"],
      growthTitle: ["\uC6D4\uBCC4 \uC131\uC7A5", "\u6708\u5225\u306E\u6210\u9577", "Monthly growth"],
      growthShortfall: ["\uBBF8\uB2EC {count}\uACE1", "\u672A\u9054\u6210 {count}\u8B5C\u9762", "{count} charts short"],
      growthLampCount: ["\uB7A8\uD504 \uC0C1\uC2B9 {count}\uACE1", "\u30E9\u30F3\u30D7\u4E0A\u6607 {count}\u8B5C\u9762", "{count} charts with lamp gains"],
      growthNoRecord: ["\uBE44\uAD50\uD560 \uAE30\uB85D \uC5C6\uC74C", "\u6BD4\u8F03\u3067\u304D\u308B\u8A18\u9332\u306A\u3057", "No comparable record"],
      growthFirst: ["\uCCAB \uC9C4\uC785", "\u521D\u5230\u9054", "first reached"],
      growthNote: ["\uC5C5\uB85C\uB4DC\uD55C \uAE30\uB85D \uAE30\uC900 \xB7 \uB178\uB780 \uC810\uC740 \uC0C8 \uAD6C\uAC04\uC5D0 \uCC98\uC74C \uC9C4\uC785\uD55C \uB2EC", "\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9\u6E08\u307F\u306E\u8A18\u9332\u306B\u57FA\u3065\u304D\u307E\u3059 \xB7 \u9EC4\u8272\u306E\u70B9\u306F\u65B0\u3057\u3044\u533A\u9593\u306B\u521D\u3081\u3066\u5230\u9054\u3057\u305F\u6708\u3067\u3059", "Based on uploaded records \xB7 yellow dots mark the first month reaching a new tier"],
      growthNoteFirst: ["\uC5C5\uB85C\uB4DC\uD55C \uAE30\uB85D \uAE30\uC900 \xB7 \uB2E4\uC74C \uB2EC\uBD80\uD130 \uBCC0\uD654\uAC00 \uADF8\uB824\uC838\uC694", "\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9\u6E08\u307F\u306E\u8A18\u9332\u306B\u57FA\u3065\u304D\u307E\u3059 \xB7 \u6765\u6708\u304B\u3089\u5909\u5316\u304C\u8868\u793A\u3055\u308C\u307E\u3059", "Based on uploaded records \xB7 changes will appear from next month"],
      growthPointAria: ["{month} \uAE30\uB85D \uBCF4\uAE30, \uBCC4 {value}", "{month}\u306E\u8A18\u9332\u3092\u898B\u308B\u3001\u661F{value}", "View {month} record, {value} stars"],
      statsLoading: ["\uD1B5\uACC4\uB97C \uBD88\uB7EC\uC624\uB294 \uC911...", "\u7D71\u8A08\u3092\u8AAD\u307F\u8FBC\u307F\u4E2D...", "Loading statistics..."],
      statsCount: ["{count} \uACE1", "{count}\u8B5C\u9762", "{count} charts"],
      statsError: ["\uD1B5\uACC4\uB97C \uBD88\uB7EC\uC624\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.", "\u7D71\u8A08\u3092\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3067\u3057\u305F\u3002", "Could not load statistics."],
      statsEmpty: ["\uD50C\uB808\uC774 \uB370\uC774\uD130\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4.", "\u30D7\u30EC\u30FC \u30C7\u30FC\u30BF\u304C\u3042\u308A\u307E\u305B\u3093\u3002", "No play data."],
      statsUnavailable: ["\uB370\uC774\uD130\uB97C \uC0AC\uC6A9\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.", "\u30C7\u30FC\u30BF\u3092\u5229\u7528\u3067\u304D\u307E\u305B\u3093\u3002", "Data unavailable."],
      statsLampByLevel: ["\uB09C\uC774\uB3C4\uBCC4 \uD074\uB9AC\uC5B4 \uB7A8\uD504", "\u96E3\u6613\u5EA6\u5225\u30AF\u30EA\u30A2\u30E9\u30F3\u30D7", "Clear lamps by difficulty"],
      statsDjByLevel: ["\uB09C\uC774\uB3C4\uBCC4 DJ LEVEL", "\u96E3\u6613\u5EA6\u5225DJ LEVEL", "DJ LEVEL by difficulty"],
      statsUngraded: ["\uBBF8\uC0B0\uCD9C", "\u672A\u7B97\u51FA", "No grade"],
      noData: ["\uB370\uC774\uD130 \uC5C6\uC74C", "\u30C7\u30FC\u30BF\u306A\u3057", "No data"],
      ranking: ["{label} \uB7AD\uD0B9 {count}\uBA85", "{label} \u9806\u4F4D {count}\u4EBA", "{label} ranking: {count} players"],
      rankingOne: ["{label} \uB7AD\uD0B9 {count}\uBA85", "{label} \u9806\u4F4D {count}\u4EBA", "{label} ranking: {count} player"],
      skillSongs: ["\uC2A4\uD0AC \uB300\uC0C1\uACE1 {count}\uACE1", "\u30B9\u30AD\u30EB\u5BFE\u8C61\u66F2 {count}\u66F2", "Skill songs: {count} songs"],
      skillSong: ["\uC2A4\uD0AC \uB300\uC0C1\uACE1 {count}\uACE1", "\u30B9\u30AD\u30EB\u5BFE\u8C61\u66F2 {count}\u66F2", "Skill songs: {count} song"],
      score: ["\uC810\uC218", "\u30B9\u30B3\u30A2", "Score"],
      songTitle: ["\uACE1\uBA85", "\u66F2\u540D", "Song"],
      contribution: ["\uAE30\uC5EC", "\u5BC4\u4E0E", "Contrib."],
      scoreMax: ["\uC810\uC218/\uCD5C\uB300", "\u70B9\u6570/\u6700\u5927", "Score/max"],
      rank: ["{rank}\uC704", "{rank}\u4F4D", "#{rank}"],
      rankTotal: ["{rank}\uC704 / {count}\uBA85", "{rank}\u4F4D / {count}\u4EBA", "#{rank} / {count} players"],
      rankTotalOne: ["{rank}\uC704 / {count}\uBA85", "{rank}\u4F4D / {count}\u4EBA", "#{rank} / {count} player"],
      top: [" \xB7 \uC0C1\uC704 {percent}", " \xB7 \u4E0A\u4F4D {percent}", " \xB7 Top {percent}"],
      capPopulation: ["\uC804\uCCB4 \uC720\uC800 \uB300\uBE44 \uAC15\uC810", "\u5168\u30E6\u30FC\u30B6\u30FC\u6BD4\u306E\u5F97\u610F", "Strength vs. all players"],
      capExpected: ["\uAE30\uB300(\uC794\uCC28) \uD3C9\uADE0 \uB300\uBE44 \uAC15\uC810", "\u671F\u5F85\u5024\uFF08\u6B8B\u5DEE\uFF09\u5E73\u5747\u6BD4\u306E\u5F97\u610F", "Strength vs. expected mean"],
      capSkill: ["\uD604\uC7AC \uC2E4\uB825 \uD3C9\uADE0 \uB300\uBE44 \uAC15\uC810", "\u73FE\u5728\u306E\u5B9F\u529B\u5E73\u5747\u6BD4\u306E\u5F97\u610F", "Strength vs. skill mean"],
      weakness: ["\uC57D\uC810", "\u82E6\u624B", "Weakness"],
      strengthUp: ["\uAC15\uC810 \u25B2", "\u5F97\u610F \u25B2", "Strength \u25B2"],
      weaknessDown: ["\uC57D\uC810 \u25BC", "\u82E6\u624B \u25BC", "Weakness \u25BC"],
      evaluation: ["\uD3C9\uAC00 :", "\u8A55\u4FA1 :", "Evaluation :"],
      relative: ["\uC0C1\uB300\uD3C9\uAC00", "\u76F8\u5BFE\u8A55\u4FA1", "Relative"],
      personal: ["\uAC1C\uC778\uD3C9\uAC00", "\u500B\u4EBA\u8A55\u4FA1", "Personal"],
      keyboard: ["\u2190 \uC9C0\uB825", "\u2190 \u5730\u529B", "\u2190 Skill"],
      individual: ["\uAC1C\uC778\uCC28 \u2192", "\u500B\u4EBA\u5DEE \u2192", "Player-dependent \u2192"],
      bpm: ["BPM\uBCC4 \uAC15\uC810+ / \uC57D\uC810\u2212 {arrow}", "BPM\u5225 \u5F97\u610F+ / \u82E6\u624B\u2212 {arrow}", "By BPM: Strength+ / Weakness\u2212 {arrow}"],
      viewSkill: ["\uC2A4\uD0AC\uACE1 \uBCF4\uAE30", "\u30B9\u30AD\u30EB\u66F2\u3092\u898B\u308B", "Skill songs"],
      viewRanking: ["\uB7AD\uD0B9\uBCF4\uAE30", "\u9806\u4F4D\u3092\u898B\u308B", "Ranking"],
      reasonPopulationStrong: ["\uC804\uCCB4 \uC720\uC800\uC640 \uBE44\uAD50\uD558\uBA74 {label} \uAC15\uD55C \uACE1\uC744 \uB0B4 \uB2E4\uB978 \uD328\uD134\uBCF4\uB2E4 {score} \uC798 \uCE69\uB2C8\uB2E4", "\u5168\u30E6\u30FC\u30B6\u30FC\u3068\u6BD4\u3079\u308B\u3068\u3001{label}\u304C\u5F37\u3044\u66F2\u306F\u81EA\u5206\u306E\u4ED6\u306E\u50BE\u5411\u3088\u308A {score} \u5F97\u610F\u3067\u3059", "Compared with all players, you perform {score} better on {label}-heavy songs than on your other patterns"],
      reasonPopulationWeak: ["\uC804\uCCB4 \uC720\uC800\uC640 \uBE44\uAD50\uD558\uBA74 {label} \uAC15\uD55C \uACE1\uC744 \uB0B4 \uB2E4\uB978 \uD328\uD134\uBCF4\uB2E4 {score} \uBABB \uCE69\uB2C8\uB2E4", "\u5168\u30E6\u30FC\u30B6\u30FC\u3068\u6BD4\u3079\u308B\u3068\u3001{label}\u304C\u5F37\u3044\u66F2\u306F\u81EA\u5206\u306E\u4ED6\u306E\u50BE\u5411\u3088\u308A {score} \u82E6\u624B\u3067\u3059", "Compared with all players, you perform {score} worse on {label}-heavy songs than on your other patterns"],
      reasonPlayedStrong: ["\uD50C\uB808\uC774 \uD55C \uACE1\uC744 \uBD84\uC11D\uD574\uBCF4\uB2C8 {label} \uAC15\uD55C \uACE1\uC744 \uB2E4\uB978 \uD328\uD134\uBCF4\uB2E4 {score} \uC798 \uCE69\uB2C8\uB2E4", "\u30D7\u30EC\u30FC\u3057\u305F\u66F2\u306E\u5206\u6790\u3067\u306F\u3001{label}\u304C\u5F37\u3044\u66F2\u306F\u4ED6\u306E\u50BE\u5411\u3088\u308A {score} \u5F97\u610F\u3067\u3059", "Your played songs show that you perform {score} better on {label}-heavy songs than on other patterns"],
      reasonPlayedWeak: ["\uD50C\uB808\uC774 \uD55C \uACE1\uC744 \uBD84\uC11D\uD574\uBCF4\uB2C8 {label} \uAC15\uD55C \uACE1\uC744 \uB2E4\uB978 \uD328\uD134\uBCF4\uB2E4 {score} \uBABB \uCE69\uB2C8\uB2E4", "\u30D7\u30EC\u30FC\u3057\u305F\u66F2\u306E\u5206\u6790\u3067\u306F\u3001{label}\u304C\u5F37\u3044\u66F2\u306F\u4ED6\u306E\u50BE\u5411\u3088\u308A {score} \u82E6\u624B\u3067\u3059", "Your played songs show that you perform {score} worse on {label}-heavy songs than on other patterns"],
      footPopulation: ["\uB9E4\uCE6D {count}\uACE1 \u2014 \uB9C9\uB300\uB294 SP \uD328\uD134\uC810\uC218\uB97C \uC804\uCCB4 \uC720\uC800 \uBD84\uD3EC\uB85C \uC815\uADDC\uD654(\uD3C9\uADE0 50)\uD55C \uB4A4 \uB0B4 \uD3C9\uADE0\uACFC\uC758 \uCC28. \uB9C9\uB300\uB97C \uB204\uB974\uBA74 \uADF8 \uD53C\uCC98\uC758 \uC720\uC800 \uB7AD\uD0B9\uC744 \uBD05\uB2C8\uB2E4.", "\u4E00\u81F4 {count}\u66F2 \u2014 \u68D2\u306FSP\u50BE\u5411\u30B9\u30B3\u30A2\u3092\u5168\u30E6\u30FC\u30B6\u30FC\u5206\u5E03\u3067\u6B63\u898F\u5316\uFF08\u5E73\u574750\uFF09\u3057\u305F\u5F8C\u306E\u81EA\u5206\u306E\u5E73\u5747\u3068\u306E\u5DEE\u3067\u3059\u3002\u68D2\u3092\u62BC\u3059\u3068\u305D\u306E\u50BE\u5411\u306E\u30E6\u30FC\u30B6\u30FC\u9806\u4F4D\u3092\u8868\u793A\u3057\u307E\u3059\u3002", "Matched {count} songs \u2014 bars show the difference from your mean after normalizing SP pattern scores against all players (mean 50). Select a bar to see player rankings for that feature."],
      footRanking: ["\uB9E4\uCE6D {count}\uACE1 \u2014 \uB9C9\uB300\uB97C \uB204\uB974\uBA74 \uADF8 \uD53C\uCC98\uC758 \uC720\uC800 \uB7AD\uD0B9\uC744 \uBD05\uB2C8\uB2E4. \uB7AD\uD0B9 \uBAA8\uC218\uB294 SP \uC810\uC218\uAC00 \uC788\uB294 \uC720\uC800\uB9CC.", "\u4E00\u81F4 {count}\u66F2 \u2014 \u68D2\u3092\u62BC\u3059\u3068\u305D\u306E\u50BE\u5411\u306E\u30E6\u30FC\u30B6\u30FC\u9806\u4F4D\u3092\u8868\u793A\u3057\u307E\u3059\u3002\u5BFE\u8C61\u306FSP\u30B9\u30B3\u30A2\u306E\u3042\u308B\u30E6\u30FC\u30B6\u30FC\u306E\u307F\u3067\u3059\u3002", "Matched {count} songs \u2014 select a bar to see player rankings for that feature. Rankings include only players with SP scores."],
      footPlayed: ["\uB9E4\uCE6D {count}\uACE1 \u2014 \uD074\uB9AC\uC5B4\uD55C SP \uACE1 \uCC44\uBCF4 \uD53C\uCC98\uC758 gameLevel \uAC00\uC911\uD3C9\uADE0 \uAE30\uC900 \uBCF8\uC778 \uD3C9\uADE0 \uB300\uBE44 \uC794\uCC28.", "\u4E00\u81F4 {count}\u66F2 \u2014 \u30AF\u30EA\u30A2\u6E08\u307FSP\u8B5C\u9762\u306E\u50BE\u5411\u3092gameLevel\u3067\u52A0\u91CD\u5E73\u5747\u3057\u305F\u3001\u81EA\u5206\u306E\u5E73\u5747\u304B\u3089\u306E\u6B8B\u5DEE\u3067\u3059\u3002", "Matched {count} songs \u2014 residuals from your mean, based on gameLevel-weighted pattern features of cleared SP charts."],
      NOTES: ["\uBC00\uB3C4", "\u7269\u91CF", "Density"],
      CHORD: ["\uB3D9\uCE58", "\u540C\u6642\u62BC\u3057", "Chords"],
      PEAK: ["\uD53C\uD06C", "\u30D4\u30FC\u30AF", "Peak Density"],
      CHARGE: ["\uCC28\uC9C0", "\u30C1\u30E3\u30FC\u30B8", "Charge"],
      SCRATCH: ["\uC2A4\uD06C\uB798\uCE58", "\u76BF", "Scratch"],
      "SOF-LAN": ["\uC18C\uD504\uB780", "\u30BD\u30D5\u30E9\u30F3", "Soflan"],
      PHRASE: ["\uACC4\uB2E8", "\u968E\u6BB5", "Scales"],
      JACK: ["\uC5F0\uD0C0", "\u9023\u6253", "Jacks"],
      TRILL: ["\uD2B8\uB9B4", "\u30C8\u30EA\u30EB", "Trills"],
      RAND: ["\uB09C\uD0C0", "\u4E71\u6253", "Stream"]
    };
    for (const [key2, values] of Object.entries(messages)) {
      ["ko", "ja", "en"].forEach((lang, index) => {
        profileMessages[lang]["profile." + key2] = values[index];
      });
    }
    for (const key2 of ["footPopulation", "footRanking", "footPlayed"]) {
      for (const lang of ["ko", "ja", "en"]) {
        profileMessages[lang]["profile." + key2 + "One"] = profileMessages[lang]["profile." + key2].replace("Matched {count} songs", "Matched {count} song");
      }
    }
  }
});

// i18n/settings.js
var init_settings = __esm({
  "i18n/settings.js"() {
  }
});

// i18n/misc.js
var init_misc = __esm({
  "i18n/misc.js"() {
  }
});

// i18n/rival.js
var rivalMessages, messages2, axes, rivalAxisKeys;
var init_rival = __esm({
  "i18n/rival.js"() {
    rivalMessages = { ko: {}, ja: {}, en: {} };
    messages2 = [
      ["kind", "\uBE44\uAD50 \uC885\uB958", "\u6BD4\u8F03\u306E\u7A2E\u985E", "Comparison type"],
      ["score", "\uC810\uC218 \uBE44\uAD50", "\u30B9\u30B3\u30A2\u6BD4\u8F03", "Score comparison"],
      ["lamp", "\uB7A8\uD504 \uBE44\uAD50", "\u30E9\u30F3\u30D7\u6BD4\u8F03", "Lamp comparison"],
      ["selectRow", "{name} \uC120\uD0DD", "{name}\u3092\u9078\u629E", "Select {name}"],
      ["graphLamp", "\uB7A8\uD504", "\u30E9\u30F3\u30D7", "Lamp"],
      ["graphScore", "\uC810\uC218", "\u30B9\u30B3\u30A2", "Score"],
      ["levelKind", "\uBE44\uAD50 \uC885\uB958", "\u6BD4\u8F03\u306E\u7A2E\u985E", "Comparison type"],
      ["select", "\uB77C\uC774\uBC8C \uC120\uD0DD", "\u30E9\u30A4\u30D0\u30EB\u9078\u629E", "Select rival"],
      ["failedName", "{name} (\uBD88\uB7EC\uC624\uAE30 \uC2E4\uD328)", "{name} (\u8AAD\u307F\u8FBC\u307F\u5931\u6557)", "{name} (load failed)"],
      ["mergeWarning", "\uBCF8\uC778 AC \uAE30\uB85D\uC744 \uD569\uCE58\uC9C0 \uBABB\uD574 \uD569\uCE58\uC9C0 \uC54A\uC740 \uAE30\uB85D\uC73C\uB85C \uBE44\uAD50\uD588\uC2B5\uB2C8\uB2E4", "\u81EA\u5206\u306EAC\u8A18\u9332\u3092\u7D71\u5408\u3067\u304D\u306A\u304B\u3063\u305F\u305F\u3081\u3001\u7D71\u5408\u524D\u306E\u8A18\u9332\u3067\u6BD4\u8F03\u3057\u307E\u3057\u305F", "Could not merge your AC records. Compared using unmerged records."],
      ["notfound", "\uB4F1\uB85D\uB418\uC9C0 \uC54A\uC740 \uC720\uC800\uC785\uB2C8\uB2E4", "\u672A\u767B\u9332\u306E\u30D7\u30EC\u30FC\u30E4\u30FC\u3067\u3059", "This player is not registered"],
      ["rowError", "\uC774 \uB77C\uC774\uBC8C\uC758 \uAE30\uB85D\uC744 \uBD88\uB7EC\uC624\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4", "\u3053\u306E\u30E9\u30A4\u30D0\u30EB\u306E\u8A18\u9332\u3092\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3067\u3057\u305F", "Could not load this rival\u2019s records"],
      ["win", "WIN {n}", "\u52DD {n}", "W {n}"],
      ["lose", "LOSE {n}", "\u6557 {n}", "L {n}"],
      ["tie", "TIE {n}", "\u5206 {n}", "T {n}"],
      ["bar", "\uC2B9 {win} \xB7 \uD328 {lose}", "\u52DD {win} \xB7 \u6557 {lose}", "Wins {win} \xB7 Losses {lose}"],
      ["compared", "\uBE44\uAD50 {n}\uACE1", "{n}\u66F2\u3092\u6BD4\u8F03", "Compared {n} songs"],
      ["comparedOne", "\uBE44\uAD50 {n}\uACE1", "{n}\u66F2\u3092\u6BD4\u8F03", "Compared {n} song"],
      ["songs", "{n}\uACE1", "{n}\u66F2", "{n} songs"],
      ["songsOne", "{n}\uACE1", "{n}\u66F2", "{n} song"],
      ["suffix", "\uACE1", "\u66F2", " songs"],
      ["suffixOne", "\uACE1", "\u66F2", " song"],
      ["noShared", "\uAC19\uC774 \uD50C\uB808\uC774\uD55C \uCC44\uBCF4\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4", "\u5171\u901A\u306E\u30D7\u30EC\u30FC\u6E08\u307F\u8B5C\u9762\u304C\u3042\u308A\u307E\u305B\u3093", "No charts played by both players"],
      ["levels", "\uB808\uBCA8\uBCC4 \uBE44\uAD50 {arrow}", "\u30EC\u30D9\u30EB\u5225\u6BD4\u8F03 {arrow}", "Compare by level {arrow}"],
      ["noLevel", "\uB808\uBCA8 \uC5C6\uC74C", "\u30EC\u30D9\u30EB\u306A\u3057", "No level"],
      ["folderError", "\uBE44\uAD50 \uD3F4\uB354\uB97C \uBD88\uB7EC\uC624\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4", "\u6BD4\u8F03\u30D5\u30A9\u30EB\u30C0\u30FC\u3092\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3067\u3057\u305F", "Could not load comparison folders"],
      ["folderLoading", "\uBE44\uAD50 \uD3F4\uB354\uB97C \uBD88\uB7EC\uC624\uB294 \uC911\uC785\uB2C8\uB2E4", "\u6BD4\u8F03\u30D5\u30A9\u30EB\u30C0\u30FC\u3092\u8AAD\u307F\u8FBC\u307F\u4E2D\u3067\u3059", "Loading comparison folders"],
      ["loading", "\uBD88\uB7EC\uC624\uB294 \uC911\uC785\uB2C8\uB2E4", "\u8AAD\u307F\u8FBC\u307F\u4E2D\u3067\u3059", "Loading"],
      ["target", "\uB77C\uC774\uBC8C \uACA9\uD30C vs {name}", "\u30E9\u30A4\u30D0\u30EB\u6483\u7834 vs {name}", "Rival Overtake vs {name}"],
      ["cmp.scoreWin", "vs {name} \xB7 Score Win", "vs {name} \xB7 \u30B9\u30B3\u30A2 \u52DD\u3061", "vs {name} \xB7 Score Wins"],
      ["cmp.scoreLose", "vs {name} \xB7 Score Lose", "vs {name} \xB7 \u30B9\u30B3\u30A2 \u8CA0\u3051", "vs {name} \xB7 Score Losses"],
      ["cmp.scoreTie", "vs {name} \xB7 Score TIE", "vs {name} \xB7 \u30B9\u30B3\u30A2 \u5F15\u304D\u5206\u3051", "vs {name} \xB7 Score Ties"],
      ["cmp.lampWin", "vs {name} \xB7 Lamp Win", "vs {name} \xB7 \u30E9\u30F3\u30D7 \u52DD\u3061", "vs {name} \xB7 Lamp Wins"],
      ["cmp.lampLose", "vs {name} \xB7 Lamp Lose", "vs {name} \xB7 \u30E9\u30F3\u30D7 \u8CA0\u3051", "vs {name} \xB7 Lamp Losses"],
      ["cmp.lampTie", "vs {name} \xB7 Lamp TIE", "vs {name} \xB7 \u30E9\u30F3\u30D7 \u5F15\u304D\u5206\u3051", "vs {name} \xB7 Lamp Ties"],
      ["challenge", "\uB77C\uC774\uBC8C \uB3C4\uC804\uC7A5", "\u30E9\u30A4\u30D0\u30EB\u304B\u3089\u306E\u6311\u6226\u72B6", "Rival challenges"],
      ["challengeTags", "\uB77C\uC774\uBC8C #{date} #{vs}", "\u30E9\u30A4\u30D0\u30EB #{date} #{vs}", "Rival #{date} #{vs}"],
      ["dataError", "\uB370\uC774\uD130\uB97C \uBD88\uB7EC\uC624\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4", "\u30C7\u30FC\u30BF\u3092\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3067\u3057\u305F", "Could not load data"],
      ["noTargets", "\uC9C0\uACE0 \uC788\uC73C\uBA74\uC11C \uB0B4 \uAC15\uC810 \uD328\uD134\uC778 \uACE1\uC774 \uC5C6\uC5B4\uC694.", "\u8CA0\u3051\u3066\u3044\u308B\u66F2\u306B\u5F97\u610F\u306A\u30D1\u30BF\u30FC\u30F3\u306E\u66F2\u304C\u3042\u308A\u307E\u305B\u3093\u3002", "No losing songs match your strengths."],
      ["probability", "\uC5ED\uC804{n}%", "\u9006\u8EE2{n}%", "Overtake {n}%"],
      ["strong", "\uC720\uB825\uD6C4\uBCF4", "\u6709\u529B\u5019\u88DC", "Likely candidates"],
      ["possible", "\uAC00\uB2A5\uD6C4\uBCF4", "\u53EF\u80FD\u6027\u3042\u308A", "Possible candidates"],
      ["noteSmall", "\uACF5\uD1B5 \uD50C\uB808\uC774 {pairs}\uAC1C(\uC774\uAE34 \uACE1 {wins} \xB7 \uC9C4 \uACE1 {losses}) \u2014 \uD45C\uBCF8\uC774 \uC801\uC5B4 \uD328\uD134 \uC0C1\uC1C4 \uC5C6\uC774 [[\uACA9\uCC28\uAC00 \uC791\uC740 \uC21C]]\uC73C\uB85C \uD45C\uC2DC\uD569\uB2C8\uB2E4.", "\u5171\u901A\u30D7\u30EC\u30FC {pairs}\u8B5C\u9762\uFF08\u52DD\u3061 {wins} \xB7 \u8CA0\u3051 {losses}\uFF09\u2014 \u6A19\u672C\u304C\u5C11\u306A\u3044\u305F\u3081\u3001\u30D1\u30BF\u30FC\u30F3\u306E\u76F8\u6BBA\u3092\u305B\u305A[[\u30B9\u30B3\u30A2\u5DEE\u304C\u5C0F\u3055\u3044\u9806]]\u306B\u8868\u793A\u3057\u307E\u3059\u3002", "{shared} (Wins {wins} \xB7 Losses {losses}) \u2014 Too few samples to offset patterns. Shown in [[smallest score gap order]]."],
      ["filter", "\uD544\uD130", "\u30D5\u30A3\u30EB\u30BF\u30FC", "Filter"],
      ["filter.level", "\uB808\uBCA8", "\u30EC\u30D9\u30EB", "Level"],
      ["filter.all", "\uC804\uCCB4", "\u3059\u3079\u3066", "All"],
      ["filter.sort", "\uC815\uB82C", "\u4E26\u3073\u9806", "Sort"],
      ["filter.empty", "\uC120\uD0DD\uD55C \uD544\uD130\uC5D0 \uD574\uB2F9\uD558\uB294 \uACE1\uC774 \uC5C6\uC2B5\uB2C8\uB2E4.", "\u9078\u629E\u3057\u305F\u30D5\u30A3\u30EB\u30BF\u30FC\u306B\u8A72\u5F53\u3059\u308B\u66F2\u304C\u3042\u308A\u307E\u305B\u3093\u3002", "No songs match the selected filters."],
      ["sort.none", "\uBBF8\uC120\uD0DD", "\u672A\u9078\u629E", "None"],
      ["sort.gameLevel", "\uAC8C\uC784\uB808\uBCA8", "\u30B2\u30FC\u30E0\u30EC\u30D9\u30EB", "Game level"],
      ["sort.zasa", "zasa", "zasa", "zasa"],
      ["sort.rate", "\uB808\uC774\uD2B8", "\u30EC\u30FC\u30C8", "Rate"],
      ["sort.lamp", "\uB7A8\uD504", "\u30E9\u30F3\u30D7", "Lamp"],
      ["target.emptyCandidates", "\uD6C4\uBCF4 \uACE1\uC774 \uC5C6\uC2B5\uB2C8\uB2E4.", "\u5019\u88DC\u66F2\u304C\u3042\u308A\u307E\u305B\u3093\u3002", "There are no candidate songs."],
      ["target.emptyHistory", "\uD45C\uC2DC\uD558\uB358 \uACE1\uC774 \uBAA8\uB450 \uBE60\uC84C\uC5B4\uC694. \u21BB \uB85C \uB2E4\uC2DC \uBF51\uC744 \uC218 \uC788\uC5B4\uC694.", "\u8868\u793A\u3057\u3066\u3044\u305F\u66F2\u306F\u3059\u3079\u3066\u5916\u308C\u307E\u3057\u305F\u3002\u21BB \u3067\u5F15\u304D\u76F4\u305B\u307E\u3059\u3002", "All shown songs dropped out. Press \u21BB to draw again."],
      ["target.sampleAll", "\uD45C\uBCF8 \uC218\uC640 \uC2B9\uD328\uB294 \uD544\uD130 \uC804 \uC804\uCCB4 \uACE1 \uAE30\uC900\uC785\uB2C8\uB2E4.", "\u6A19\u672C\u6570\u3068\u52DD\u6557\u306F\u30D5\u30A3\u30EB\u30BF\u30FC\u524D\u306E\u5168\u66F2\u3092\u5BFE\u8C61\u306B\u3057\u3066\u3044\u307E\u3059\u3002", "Sample counts and wins/losses use all songs before filtering."],
      ["target.sortSelected", "\uACF5\uD1B5 \uD50C\uB808\uC774 {pairs}\uAC1C(\uC774\uAE34 \uACE1 {wins} \xB7 \uC9C4 \uACE1 {losses}) \u2014 \uD45C\uBCF8\uC774 \uC801\uC5B4 \uD328\uD134 \uC0C1\uC1C4 \uC5C6\uC774 [[\uC120\uD0DD\uD55C \uC815\uB82C \uC21C]]\uC73C\uB85C \uD45C\uC2DC\uD569\uB2C8\uB2E4.", "\u5171\u901A\u30D7\u30EC\u30FC {pairs}\u8B5C\u9762\uFF08\u52DD\u3061 {wins} \xB7 \u8CA0\u3051 {losses}\uFF09\u2014 \u6A19\u672C\u304C\u5C11\u306A\u3044\u305F\u3081\u3001\u30D1\u30BF\u30FC\u30F3\u306E\u76F8\u6BBA\u3092\u305B\u305A[[\u9078\u629E\u3057\u305F\u9806]]\u306B\u8868\u793A\u3057\u307E\u3059\u3002", "{shared} (Wins {wins} \xB7 Losses {losses}) \u2014 Too few samples to offset patterns. Shown in [[selected sort order]]."],
      ["shared", "{pairs}\uAC1C \uACF5\uD1B5 \uD50C\uB808\uC774", "\u5171\u901A\u30D7\u30EC\u30FC {pairs}\u8B5C\u9762", "{pairs} shared charts"],
      ["sharedOne", "{pairs}\uAC1C \uACF5\uD1B5 \uD50C\uB808\uC774", "\u5171\u901A\u30D7\u30EC\u30FC {pairs}\u8B5C\u9762", "{pairs} shared chart"],
      ["noteRegressed", "\uC774\uAE34 \uACE1 {wins} \xB7 \uC9C4 \uACE1 {losses} \uC758 \uD328\uD134\uC744 \uC0C1\uC1C4\uD55C \uACB0\uACFC \xB7 \uB0B4\uAC00 \uC720\uB9AC\uD55C \uD328\uD134: [[{tags}]]", "\u52DD\u3061 {wins} \xB7 \u8CA0\u3051 {losses} \u306E\u30D1\u30BF\u30FC\u30F3\u3092\u76F8\u6BBA\u3057\u305F\u7D50\u679C \xB7 \u81EA\u5206\u306B\u6709\u5229\u306A\u30D1\u30BF\u30FC\u30F3: [[{tags}]]", "Patterns offset between Wins {wins} \xB7 Losses {losses} \xB7 Your favorable patterns: [[{tags}]]"],
      ["state.loading", "\uB77C\uC774\uBC8C \uC815\uBCF4\uB97C \uBD88\uB7EC\uC624\uB294 \uC911\uC785\uB2C8\uB2E4", "\u30E9\u30A4\u30D0\u30EB\u60C5\u5831\u3092\u8AAD\u307F\u8FBC\u307F\u4E2D\u3067\u3059", "Loading rival information"],
      ["state.login", "\uB85C\uADF8\uC778\uD558\uBA74 \uB77C\uC774\uBC8C \uBE44\uAD50\uB97C \uBCFC \uC218 \uC788\uC2B5\uB2C8\uB2E4", "\u30ED\u30B0\u30A4\u30F3\u3059\u308B\u3068\u30E9\u30A4\u30D0\u30EB\u6BD4\u8F03\u3092\u898B\u3089\u308C\u307E\u3059", "Log in to compare rivals"],
      ["state.notself", "\uB77C\uC774\uBC8C \uBE44\uAD50\uB294 \uBCF8\uC778 \uCE74\uB4DC\uC5D0\uC11C\uB9CC \uBCFC \uC218 \uC788\uC2B5\uB2C8\uB2E4", "\u30E9\u30A4\u30D0\u30EB\u6BD4\u8F03\u306F\u81EA\u5206\u306E\u30AB\u30FC\u30C9\u3067\u306E\u307F\u898B\u3089\u308C\u307E\u3059", "Rival comparison is available only on your own card"],
      ["state.empty", "\uB4F1\uB85D\uD55C \uB77C\uC774\uBC8C\uC774 \uC5C6\uC2B5\uB2C8\uB2E4", "\u767B\u9332\u3057\u305F\u30E9\u30A4\u30D0\u30EB\u304C\u3044\u307E\u305B\u3093", "No registered rivals"],
      ["emptyGuide", "\uB77C\uC774\uBC8C\uC744 \uB4F1\uB85D\uD558\uBA74 \uB7A8\uD504\uC640 \uC810\uC218 \uC2B9\uD328\uB97C \uBE44\uAD50\uD560 \uC218 \uC788\uC2B5\uB2C8\uB2E4.", "\u30E9\u30A4\u30D0\u30EB\u3092\u767B\u9332\u3059\u308B\u3068\u3001\u30E9\u30F3\u30D7\u3068\u30B9\u30B3\u30A2\u306E\u52DD\u6557\u3092\u6BD4\u8F03\u3067\u304D\u307E\u3059\u3002", "Add a rival to compare wins and losses by lamp and score."],
      ["register", "\uB77C\uC774\uBC8C \uB4F1\uB85D\uD558\uAE30", "\u30E9\u30A4\u30D0\u30EB\u3092\u767B\u9332", "Add a rival"],
      ["manage", "\uCD94\uAC00\xB7\uAD00\uB9AC \u203A", "\u8FFD\u52A0\u30FB\u7BA1\u7406 \u203A", "Add / Manage \u203A"],
      ["state.error", "\uB77C\uC774\uBC8C \uC815\uBCF4\uB97C \uBD88\uB7EC\uC624\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4", "\u30E9\u30A4\u30D0\u30EB\u60C5\u5831\u3092\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3067\u3057\u305F", "Could not load rival information"]
    ];
    axes = [
      ["\uBC00\uB3C4", "\u7269\u91CF", "Density"],
      ["\uB3D9\uCE58", "\u540C\u6642\u62BC\u3057", "Chords"],
      ["\uD53C\uD06C", "\u30D4\u30FC\u30AF", "Peak Density"],
      ["\uCC28\uC9C0", "\u30C1\u30E3\u30FC\u30B8", "Charge"],
      ["\uC2A4\uD06C\uB798\uCE58", "\u76BF", "Scratch"],
      ["\uC18C\uD504\uB780", "\u30BD\u30D5\u30E9\u30F3", "Soflan"],
      ["\uACC4\uB2E8", "\u968E\u6BB5", "Scales"],
      ["\uC5F0\uD0C0", "\u9023\u6253", "Jacks"],
      ["\uD2B8\uB9B4", "\u30C8\u30EA\u30EB", "Trills"],
      ["\uB09C\uD0C0", "\u4E71\u6253", "Stream"],
      ["\uACC4\uB9C8", "\u6842\u99AC\u62BC\u3057", "Knight Moves"],
      ["\uACB9\uACC4\uB2E8", "\u4E8C\u91CD\u968E\u6BB5", "Double Stairs"],
      ["\uC624\uB984\uACC4\uB2E8", "\u4E0A\u308A\u968E\u6BB5", "Ascending Stairs"],
      ["\uB0B4\uB9BC\uACC4\uB2E8", "\u4E0B\u308A\u968E\u6BB5", "Descending Stairs"],
      ["\uD55C\uC190\uACC4\uB2E8", "\u7247\u624B\u968E\u6BB5", "One-hand Stairs"],
      ["\uC30D\uACC4\uB2E8", "\u4E21\u624B\u968E\u6BB5", "Both-hand Stairs"],
      ["\uB300\uCE6D\uACC4\uB2E8", "\u5BFE\u79F0\u968E\u6BB5", "Symmetrical Stairs"],
      ["\uBE44\uB300\uCE6D\uACC4\uB2E8", "\u975E\u5BFE\u79F0\u968E\u6BB5", "Asymmetrical Stairs"],
      ["\uC624\uB978\uB098\uC120", "\u53F3\u87BA\u65CB", "Right Spiral"],
      ["\uC67C\uB098\uC120", "\u5DE6\u87BA\u65CB", "Left Spiral"],
      ...Array.from({ length: 7 }, (_, i) => [`${i + 1}\uBC88\uD0A4`, `${i + 1}\u756A\u9375`, `Key ${i + 1}`]),
      ["\uBC16\u2192\uC548 \uACC4\uB2E8", "\u5916\u2192\u5185\u968E\u6BB5", "Inward Stairs"],
      ["\uC548\u2192\uBC16 \uACC4\uB2E8", "\u5185\u2192\u5916\u968E\u6BB5", "Outward Stairs"],
      ["\uC7AD", "\u9023\u6253", "Jacks"],
      ["\uC11E\uC778 \uACC4\uB2E8", "\u6DF7\u5408\u968E\u6BB5", "Mixed stairs"],
      ["\uC11E\uC778 \uD2B8\uB9B4", "\u6DF7\u5408\u30C8\u30EA\u30EB", "Mixed trills"],
      ["\uD3F4\uB9AC\uB9AC\uB4EC", "\u30DD\u30EA\u30EA\u30BA\u30E0", "Polyrhythm"]
    ];
    rivalAxisKeys = Object.fromEntries(axes.map(([ko], i) => [ko, `rival.axis.${i}`]));
    for (const [key2, ko, ja, en] of messages2) {
      for (const [lang, value] of [["ko", ko], ["ja", ja], ["en", en]]) rivalMessages[lang][`rival.${key2}`] = value;
    }
    for (const [i, [ko, ja, en]] of axes.entries()) {
      for (const [lang, value] of [["ko", ko], ["ja", ja], ["en", en]]) rivalMessages[lang][`rival.axis.${i}`] = value;
    }
  }
});

// services/i18n.js
var init_i18n = __esm({
  "services/i18n.js"() {
    init_docs();
    init_grid();
    init_analysis();
    init_playdata();
    init_song();
    init_ui_lang();
    init_profile();
    init_settings();
    init_misc();
    init_rival();
    init_sp_recs();
  }
});

// legacy/services/config.js
var _IS_LOCAL_DEV, _devOrGist, REMOTE_MODE, _CARD_BUNDLE_LEGACY, _GIST_FLAT, CORE_GIST_RAW, DATA_BASE, SHELF_LIB_URL, NORM_TITLE_URL, ZASA_DATA_URL, AC_SONG_LIST_URL, TEXTAGE_META_URL, ANALYSIS_RENDER_URL, FEATURE_SCORES_URL, SP_FEATURE_SCORES_URL, SP_RATE_REF_URL, SP_ARRANGE_URL, SP_CPI_URL, SP_TIER12_URL, SP_FALLBACK_TIER_URL, SP11_TIER_URL, SP_OSR_URL, WEAKNESS_POPMEAN_URL, DBR_RECOMMEND_URL, SERIES_NAME_URL, OHSORRY_RENDER_URL, CALC_WEAKNESS_URL, REACH_NPS_URL, NPS_SECTIONS_URL, RECOMMEND_URL, DBCONN_URL, PATTERNS_URL, PATTERNS_URL_0810, PATTERNS_URL_REST, SUPABASE_KEY, TABS, DEV_DOCS_GIST_ID, DOCS_TREE, SERVICE_STATUS_URL, SERVICE_STATUS_CACHE_MS;
var init_config = __esm({
  "legacy/services/config.js"() {
    _IS_LOCAL_DEV = typeof location !== "undefined" && ["localhost", "127.0.0.1"].indexOf(location.hostname) !== -1;
    _devOrGist = (devPath, gistUrl) => _IS_LOCAL_DEV ? devPath : gistUrl;
    REMOTE_MODE = typeof location !== "undefined" && new URLSearchParams(location.search).has("remote");
    _CARD_BUNDLE_LEGACY = typeof __OHSORRY_LEGACY_GIST__ !== "undefined" && __OHSORRY_LEGACY_GIST__;
    _GIST_FLAT = "https://gist.githubusercontent.com/OhSorry-DP/c3da608194c44f431abd2f1a7a4a9f5e/raw/";
    CORE_GIST_RAW = _CARD_BUNDLE_LEGACY ? _GIST_FLAT : "https://data.iidx.in/lib/";
    DATA_BASE = _CARD_BUNDLE_LEGACY ? _GIST_FLAT : "https://data.iidx.in/data/";
    SHELF_LIB_URL = CORE_GIST_RAW + "ohsorryShelf.js";
    NORM_TITLE_URL = CORE_GIST_RAW + "normTitle.js";
    ZASA_DATA_URL = DATA_BASE + "zasa-data.json";
    AC_SONG_LIST_URL = DATA_BASE + "acSongList.json";
    TEXTAGE_META_URL = DATA_BASE + "textage-meta.json";
    ANALYSIS_RENDER_URL = _devOrGist("./gist-modules/analysisRender.js", CORE_GIST_RAW + "analysisRender.js");
    FEATURE_SCORES_URL = DATA_BASE + "feature-scores-slim.json";
    SP_FEATURE_SCORES_URL = DATA_BASE + "sp-feature-scores-slim.json";
    SP_RATE_REF_URL = DATA_BASE + "sp-rate-reference.json";
    SP_ARRANGE_URL = DATA_BASE + "sp-arrange.json";
    SP_CPI_URL = DATA_BASE + "cpi.json";
    SP_TIER12_URL = DATA_BASE + "sp-tier-12.json";
    SP_FALLBACK_TIER_URL = DATA_BASE + "sp-fallback-tier.json";
    SP11_TIER_URL = DATA_BASE + "sp11-tier.json";
    SP_OSR_URL = DATA_BASE + "sp-osr.json";
    WEAKNESS_POPMEAN_URL = DATA_BASE + "weakness-popmean.json";
    DBR_RECOMMEND_URL = DATA_BASE + "dbr-inf-recommend.json";
    SERIES_NAME_URL = _CARD_BUNDLE_LEGACY ? "https://gist.githubusercontent.com/OhSorry-DP/30c3ba6f87df9847291c42ea216a8d2a/raw/series-name.json" : DATA_BASE + "series-name.json";
    OHSORRY_RENDER_URL = CORE_GIST_RAW + "ohsorryRender.js";
    CALC_WEAKNESS_URL = CORE_GIST_RAW + "calcWeakness.js";
    REACH_NPS_URL = CORE_GIST_RAW + "reachNps.js";
    NPS_SECTIONS_URL = CORE_GIST_RAW + "npsSections.js";
    RECOMMEND_URL = _devOrGist("./_devlib/recommend.js", CORE_GIST_RAW + "recommend.js");
    DBCONN_URL = _devOrGist("./_devlib/dbConn.js", CORE_GIST_RAW + "dbConn.js");
    PATTERNS_URL = DATA_BASE + "patterns-dp-1112.json";
    PATTERNS_URL_0810 = DATA_BASE + "patterns-dp-0810.json";
    PATTERNS_URL_REST = DATA_BASE + "patterns-dp-rest.json";
    SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN2eHBlZWN4aWF3ZGRtcnpiZHZuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg5ODMxMzQsImV4cCI6MjA5NDU1OTEzNH0.lWnnSsSIFFLs7NsJq5yI6fe9HPiT9yQ3Pj-8sgfGuxI";
    TABS = {
      howto: { label: "How To", path: "./pages/howto/howto.md", type: "md" },
      users: { label: "User", type: "users" },
      grid: { label: "Grid", type: "shelf" },
      docs: { label: "Docs", type: "docs" },
      link: { label: "Link", path: "./pages/link/link.md", type: "md" },
      rating: {
        ratingPath: DATA_BASE + "ohSorryRating.json",
        noticeGistId: "469f7a7bfa0d25b6575e9ae4f808256a"
      }
    };
    DEV_DOCS_GIST_ID = "ae7599c6f4dd69942ebf0b81e6e07019";
    DOCS_TREE = [
      { id: "rating", title: "\uB09C\uC774\uB3C4 \uCD94\uC815", type: "rating-table", tab: 1 },
      { id: "reports", title: "\uC624\uC18C\uB9AC \uC7AC\uD3C9\uAC00 \uB9AC\uD3EC\uD2B8", type: "doc-list", kind: "report", tab: 2, gistId: TABS.rating.noticeGistId },
      { id: "inflist", title: "zasa \uBBF8\uB4F1\uC7AC \uACE1 \uCD94\uC815 \uB9AC\uC2A4\uD2B8", type: "inf-shelf", tab: 3 },
      { id: "spfallback", title: "SP12 5ch \uBBF8\uB4F1\uC7AC\uACE1", type: "sp-fallback", tab: 5 },
      { id: "dev", title: "\uAC1C\uBC1C \uBB38\uC11C", type: "doc-list", kind: "doc", tab: 4, gistId: DEV_DOCS_GIST_ID, sidebar: true }
    ];
    SERVICE_STATUS_URL = _CARD_BUNDLE_LEGACY ? "https://gist.githubusercontent.com/OhSorry-DP/30c3ba6f87df9847291c42ea216a8d2a/raw/service-status.json" : DATA_BASE + "service-status.json";
    SERVICE_STATUS_CACHE_MS = 5 * 60 * 1e3;
  }
});

// legacy/shared/helpers.js
function basicNorm(s) {
  return s.replace(/Æ/g, "A").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[\s　]+/g, "").replace(/[~∼〜～]/g, "~").replace(/[!！¡]/g, "!").replace(/[?？¿]/g, "?").replace(/[(（]/g, "(").replace(/[)）]/g, ")").replace(/["“”„‟〝〞〟]/g, "").replace(/[‘’‚‛`´ʼˈˊˋ]/g, "'").replace(/ƒ/g, "f").replace(/[Øø]/g, "0").replace(/æ/g, "ae").replace(/[əә]/g, "e").replace(/[Œœ]/g, "oe").replace(/ß/g, "ss").replace(/§/g, "ss").replace(/[Ии]/g, "n").replace(/[Аа]/g, "a").replace(/[Ее]/g, "e").replace(/[Кк]/g, "k").replace(/[Мм]/g, "m").replace(/[Оо]/g, "o").replace(/[Рр]/g, "p").replace(/[Сс]/g, "c").replace(/[Тт]/g, "t").replace(/[Хх]/g, "x").replace(/[Ττ]/g, "t").replace(/[Λλ]/g, "l").replace(/[Οο]/g, "o").replace(/[Εε]/g, "e").replace(/[Σσς]/g, "s").replace(/[Αα]/g, "a").replace(/[Ρρ]/g, "r").replace(/[Ηη]/g, "h").replace(/[Ιι]/g, "i").replace(/[Υυ]/g, "y").replace(/[Νν]/g, "n").replace(/[Μμ]/g, "m").replace(/[Χχ]/g, "x").replace(/[ꓘꞰ꟰Ƙƙʞ]/g, "k").replace(/[…・･.]/g, "").replace(/[—–‐‑−]/g, "-").replace(/[♠-♯]/g, "").replace(/[†‡]/g, "").replace(/[←-↓]/g, "").replace(/[※⁂]/g, "").replace(/[★☆]/g, "").replace(/[∫∮∂∇∈∞]/g, "").normalize("NFKC");
}
function fifoCached(map, key2, compute) {
  if (map.has(key2)) return map.get(key2);
  const value = compute();
  if (map.size >= 8192) map.delete(map.keys().next().value);
  map.set(key2, value);
  return value;
}
function wrapNormFunction(original) {
  if (typeof original !== "function") return original;
  const existing = normWrapperByFunction.get(original);
  if (existing) return existing;
  const cache = /* @__PURE__ */ new Map();
  const wrapped = function(...args) {
    if (typeof args[0] !== "string") return Reflect.apply(original, this, args);
    return fifoCached(cache, args[0], () => Reflect.apply(original, this, args));
  };
  normWrapperByFunction.set(original, wrapped);
  normWrapperByFunction.set(wrapped, wrapped);
  return wrapped;
}
function normTitle(s) {
  if (typeof s === "string") return fifoCached(normTitleCache, s, () => normalizeTitle(s));
  return normalizeTitle(s);
}
function normalizeTitle(s) {
  let raw = String(s == null ? "" : s);
  if (Object.prototype.hasOwnProperty.call(TITLE_ALIASES, raw)) raw = TITLE_ALIASES[raw];
  if (Object.prototype.hasOwnProperty.call(NORM_OVERRIDES, raw)) return NORM_OVERRIDES[raw];
  return basicNorm(raw);
}
var TITLE_ALIASES, NORM_OVERRIDES, normTitleCache, normWrapperByFunction;
var init_helpers = __esm({
  "legacy/shared/helpers.js"() {
    TITLE_ALIASES = {
      "\u706B\u5F71": "\u7131\u5F71",
      "FiZZ\u03BB_POT!0N": "FiZZ\u03BB_P\xD8T!O\u0418",
      "FiZZ\u03BB_P\xD8T!0\u0418": "FiZZ\u03BB_P\xD8T!O\u0418",
      "Xlo": "Xl\xF8",
      "VOID": "V\xD8ID",
      "CROSSROAD \uFF5ELeft Story\uFF5E": "CROSSROAD",
      "Space Battleship S4TO": "Space Battleship S4T\xD8",
      "\u30E1\u30C6\u30AA\u30E9-meteor-": "\u30E1\u30C6\u30AA\u30E9 -meteor-",
      "Lagrangian Point ?": "Lagrangian Point \xD8",
      "Lagrangian Point 0": "Lagrangian Point \xD8",
      "NOMAD (feat. \u3089\u3063\u3077\u3073\u3068)": "NOMAD (feat.\u3089\u3063\u3077\u3074\u3068)",
      // eagate 'びと'(탁점) → textage 'ぴと'(반탁점). 공백 차이도 함께 흡수
      "Shogun's Last Dawn ft. Kanae Asaba": "Shogun's Last Dawn feat. Kanae Asaba",
      // eagate 'ft.' → textage 'feat.'
      "\u6708\u4E0B\u6563\u5204": "\u6708\u4E0B\u6563\u5203"
      // eagate '刄'(U+5204) → textage '刃'(U+5203) — 다른 한자
    };
    NORM_OVERRIDES = {
      "ZE\u0418ITH": "zenith2",
      // vs 'Zenith'
      "Shooting Star": "shootingstar2",
      // vs 'SHOOTING STAR'
      "With You": "withyou2",
      // vs 'with you…'
      "take me higher": "takemehigher2"
      // vs 'Take Me Higher'
    };
    normTitleCache = /* @__PURE__ */ new Map();
    normWrapperByFunction = /* @__PURE__ */ new WeakMap();
  }
});

// services/config.js
function iidxRuntime(runtime = {}) {
  const win = runtime.window ?? globalThis.window;
  return {
    origin: runtime.origin ?? globalThis.location?.origin,
    invoke: runtime.invoke ?? win?.__TAURI__?.core?.invoke,
    contract: runtime.contract ?? win?.__OHSORRY_IIDX_CONTRACT__
  };
}
function isIidxApp(runtime = {}) {
  const { origin, invoke, contract } = iidxRuntime(runtime);
  return origin === IIDX_CONTRACT_ORIGIN && typeof invoke === "function" && contract !== null && typeof contract === "object" && !Array.isArray(contract);
}
function isLanRemoteMode(runtime = {}) {
  const origin = runtime.origin ?? globalThis.location?.origin;
  return REMOTE_MODE2 && origin !== IIDX_CONTRACT_ORIGIN;
}
function getIidxFeatureCompatibility(feature, runtime = {}) {
  const { contract } = iidxRuntime(runtime);
  let compatible = true;
  if (isIidxApp(runtime)) {
    const range = contract?.features?.[feature];
    compatible = IIDX_FEATURES.includes(feature) && contract?.formatVersion === 1 && Array.isArray(range) && range.length === 2 && Number.isInteger(range[0]) && Number.isInteger(range[1]) && range[0] <= range[1] && range[0] <= 1 && 1 <= range[1];
  }
  return {
    compatible,
    error: compatible ? null : { code: IIDX_CONTRACT_MISMATCH_CODE, feature }
  };
}
function invokeIidxFeature(feature, command, args, runtime = {}) {
  const context = iidxRuntime(runtime);
  if (!isIidxApp(runtime)) {
    const error = new Error(IIDX_APP_UNAVAILABLE_CODE);
    error.code = IIDX_APP_UNAVAILABLE_CODE;
    error.feature = feature;
    throw error;
  }
  if (IIDX_COMMAND_FEATURES[command] !== feature) {
    const error = new Error(IIDX_CONTRACT_MISMATCH_CODE);
    error.code = IIDX_CONTRACT_MISMATCH_CODE;
    error.feature = feature;
    throw error;
  }
  const compatibility = getIidxFeatureCompatibility(feature, runtime);
  if (!compatibility.compatible) {
    const error = new Error(compatibility.error.code);
    error.code = compatibility.error.code;
    error.feature = feature;
    throw error;
  }
  return args === void 0 ? context.invoke(command) : context.invoke(command, args);
}
function chartArrangeUrl(iidxId) {
  const id = String(iidxId || "").replace(/-/g, "").toUpperCase().trim();
  return DATA_CDN_URL + "arrange/" + encodeURIComponent(id) + ".json";
}
var DATA_CDN_URL, OH_SORRY_SHELF_LIB_URL, SP_FALLBACK_TIER_URL2, CDN_TIMEOUT_MS, USER_DATA_TIMEOUT_MS, REMOTE_TIMEOUT_MS, ARRANGE_TIMEOUT_MS, REMOTE_MODE2, REMOTE_PROFILE_URL, IIDX_CONTRACT_ORIGIN, IIDX_CONTRACT_MISMATCH_CODE, IIDX_APP_UNAVAILABLE_CODE, IIDX_FEATURES, IIDX_COMMAND_FEATURES, ANALYSIS_RENDER_DEV_PATH, ANALYSIS_RENDER_PROD_URL, SONGS_URL, TEXTAGE_META_URL2, TEXTAGE_META_1112_URL, RATING_DATA_SLIM_URL, RATING_DATA_URL, NORM_TITLE_URL2, RECOMMEND_URL2, SP_CLEAR_STAR_URL, SP_CLEAR_MAP_URL, RECOMMEND_SP_ORIGIN_V1_URL, PATTERNS_0810_URL, PATTERNS_REST_URL, CALC_WEAKNESS_URL2, REACH_NPS_URL2, PATTERNS_1112_URL, SERIES_NAME_URL2, ZASA_DATA_URL2, ERETER_DATA_URL, DBR_RECOMMEND_URL2, RATE_REF_URL, WEAKNESS_POPMEAN_URL2, FEATURE_SCORES_URL2, SP_FEATURE_SCORES_URL2, SP_ARRANGE_URL2, SP_CPI_URL2, SP11_TIER_URL2, SP_TIER12_URL2, SP_OSR_URL2, SP_RATE_REF_URL2, USERS_LIST_FULL_URL, SERVICE_STATUS_URL2;
var init_config2 = __esm({
  "services/config.js"() {
    DATA_CDN_URL = "https://data.iidx.in/";
    OH_SORRY_SHELF_LIB_URL = DATA_CDN_URL + "lib/ohsorryShelf.js";
    SP_FALLBACK_TIER_URL2 = DATA_CDN_URL + "data/sp-fallback-tier.json";
    CDN_TIMEOUT_MS = 2500;
    USER_DATA_TIMEOUT_MS = 3e4;
    REMOTE_TIMEOUT_MS = 1e4;
    ARRANGE_TIMEOUT_MS = 5e3;
    REMOTE_MODE2 = typeof location !== "undefined" && new URLSearchParams(location.search).has("remote");
    REMOTE_PROFILE_URL = "/api/me/v3profile";
    IIDX_CONTRACT_ORIGIN = "https://iidx.in";
    IIDX_CONTRACT_MISMATCH_CODE = "iidx_contract_mismatch";
    IIDX_APP_UNAVAILABLE_CODE = "iidx_app_unavailable";
    IIDX_FEATURES = Object.freeze([
      "status",
      "accounts",
      "account",
      "snapshot",
      "plays",
      "manualUpload",
      "update",
      "live",
      "widgets",
      "input"
    ]);
    IIDX_COMMAND_FEATURES = Object.freeze({
      iidx_status: "status",
      iidx_accounts: "accounts",
      iidx_account: "account",
      iidx_snapshot: "snapshot",
      iidx_plays: "plays",
      iidx_play_timeline: "plays",
      iidx_manual_upload: "manualUpload",
      iidx_update: "update",
      iidx_widgets: "widgets",
      iidx_input: "input"
    });
    ANALYSIS_RENDER_DEV_PATH = "/gist-modules/analysisRender.js";
    ANALYSIS_RENDER_PROD_URL = "https://data.iidx.in/lib/analysisRender.js";
    SONGS_URL = DATA_CDN_URL + "songs.json";
    TEXTAGE_META_URL2 = DATA_CDN_URL + "data/textage-meta.json";
    TEXTAGE_META_1112_URL = DATA_CDN_URL + "data/textage-meta-1112.json";
    RATING_DATA_SLIM_URL = DATA_CDN_URL + "data/ohSorryRating-slim.json";
    RATING_DATA_URL = DATA_CDN_URL + "data/ohSorryRating.json";
    NORM_TITLE_URL2 = DATA_CDN_URL + "lib/normTitle.js";
    RECOMMEND_URL2 = DATA_CDN_URL + "lib/recommend.js";
    SP_CLEAR_STAR_URL = DATA_CDN_URL + "data/sp-clear-star.json";
    SP_CLEAR_MAP_URL = DATA_CDN_URL + "data/sp-clear-map.json";
    RECOMMEND_SP_ORIGIN_V1_URL = DATA_CDN_URL + "lib/recommend-sp-origin-v1.js";
    PATTERNS_0810_URL = DATA_CDN_URL + "data/patterns-dp-0810.json";
    PATTERNS_REST_URL = DATA_CDN_URL + "data/patterns-dp-rest.json";
    CALC_WEAKNESS_URL2 = DATA_CDN_URL + "lib/calcWeakness.js";
    REACH_NPS_URL2 = DATA_CDN_URL + "lib/reachNps.js";
    PATTERNS_1112_URL = DATA_CDN_URL + "data/patterns-dp-1112.json";
    SERIES_NAME_URL2 = DATA_CDN_URL + "data/series-name.json";
    ZASA_DATA_URL2 = DATA_CDN_URL + "data/zasa-data.json";
    ERETER_DATA_URL = DATA_CDN_URL + "data/ereter-data.json";
    DBR_RECOMMEND_URL2 = DATA_CDN_URL + "data/dbr-inf-recommend.json";
    RATE_REF_URL = DATA_CDN_URL + "data/rate-reference-slim.json";
    WEAKNESS_POPMEAN_URL2 = DATA_CDN_URL + "data/weakness-popmean.json";
    FEATURE_SCORES_URL2 = DATA_CDN_URL + "data/feature-scores-slim.json";
    SP_FEATURE_SCORES_URL2 = DATA_CDN_URL + "data/sp-feature-scores-slim.json";
    SP_ARRANGE_URL2 = DATA_CDN_URL + "data/sp-arrange.json";
    SP_CPI_URL2 = DATA_CDN_URL + "data/cpi.json";
    SP11_TIER_URL2 = DATA_CDN_URL + "data/sp11-tier.json";
    SP_TIER12_URL2 = DATA_CDN_URL + "data/sp-tier-12.json";
    SP_OSR_URL2 = DATA_CDN_URL + "data/sp-osr.json";
    SP_RATE_REF_URL2 = DATA_CDN_URL + "data/sp-rate-reference.json";
    USERS_LIST_FULL_URL = DATA_CDN_URL + "users-list.json";
    SERVICE_STATUS_URL2 = DATA_CDN_URL + "data/service-status.json";
  }
});

// services/asset-cache.js
function abortStaleBrokerWrites() {
  for (const work of brokerWrites) if (!work.valid()) work.controller.abort();
}
function groupId(id) {
  return String(id).trim().replace(/-/g, "");
}
function recommendationIdentity(key2) {
  if (typeof key2 !== "string" || !key2.startsWith(RECOMMENDATION_PREFIX)) return null;
  try {
    const fields = JSON.parse(key2.slice(RECOMMENDATION_PREFIX.length));
    if (!Array.isArray(fields) || fields.length !== 6 || fields[0] !== 1 || typeof fields[1] !== "string" || !fields[1] || fields[1] !== groupId(fields[1]) || fields[2] !== "DP" && fields[2] !== "SP" || typeof fields[3] !== "string" || !fields[3] || typeof fields[4] !== "string" || !fields[4] || typeof fields[5] !== "string" || JSON.stringify(fields) !== key2.slice(RECOMMENDATION_PREFIX.length))
      return null;
    const signature = JSON.parse(fields[5]);
    if (canonicalJson(signature) !== fields[5]) return null;
    return { userId: fields[1], style: fields[2], kind: fields[3], section: fields[4], signature: fields[5] };
  } catch {
    return null;
  }
}
function canonicalJson(value) {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  if (value && typeof value === "object")
    return `{${Object.keys(value).sort().map((key2) => `${JSON.stringify(key2)}:${canonicalJson(value[key2])}`).join(",")}}`;
  return JSON.stringify(value);
}
function sameJsonValue(a, b) {
  if (Object.is(a, b)) return true;
  if (!a || !b || typeof a !== "object" || typeof b !== "object" || Array.isArray(a) !== Array.isArray(b)) return false;
  const ak = Object.keys(a), bk = Object.keys(b);
  if (ak.length !== bk.length || ak.some((key2) => !Object.prototype.hasOwnProperty.call(b, key2))) return false;
  return ak.every((key2) => sameJsonValue(a[key2], b[key2]));
}
function sameJsonBody(a, b) {
  return sameJsonValue(a, b);
}
function personaOnlyChange(before, after) {
  if (!before || !after || typeof before !== "object" || typeof after !== "object" || Array.isArray(before) || Array.isArray(after) || sameJsonValue(before, after)) return false;
  const strip = (value) => Object.fromEntries(Object.entries(value).filter(([key2]) => key2 !== "persona" && key2 !== "spPersona"));
  return sameJsonValue(strip(before), strip(after));
}
function generation(url) {
  return generations.get(url) || 0;
}
function nextGeneration(url) {
  sharedSelections.delete(url);
  storedSelections.delete(url);
  const next = generation(url) + 1;
  generations.set(url, next);
  return next;
}
function queueTask(task) {
  const current = globalWriteQueue.catch(() => {
  }).then(task);
  globalWriteQueue = current.catch(() => {
  });
  return current;
}
function serializeWrite(url, task) {
  return queueTask(() => task(url));
}
function safeStore(store, method, ...args) {
  try {
    return Promise.resolve(store[method](...args)).catch(() => null);
  } catch {
    return Promise.resolve(null);
  }
}
function writeAtGeneration(url, expected, store, method, ...args) {
  return serializeWrite(
    url,
    async () => generation(url) === expected && !storedSelections.has(url) ? safeStore(store, method, ...args) : null
  );
}
function persistValue(url, expected, store, value, userId, appMode = isIidxApp()) {
  if (!userId) {
    if (appMode && typeof store.batch === "function")
      return writeAtGeneration(url, expected, store, "batch", [{ type: "put", url, value }], {
        protectedUsers: [...protectedUsers.keys()],
        now: value.savedAt,
        appMode
      });
    return writeAtGeneration(url, expected, store, "put", url, value);
  }
  return queueTask(async () => {
    if (generation(url) !== expected || storedSelections.has(url) || typeof store.batch !== "function") return null;
    protect(userId);
    try {
      return await store.batch([{ type: "put", url, value }], {
        protectedUsers: [...protectedUsers.keys()],
        now: value.savedAt,
        appMode
      });
    } catch {
      return null;
    } finally {
      unprotect(userId);
    }
  });
}
function userForUrl(url) {
  try {
    const base = new URL(DATA_CDN_URL);
    const parsed = new URL(url, DATA_CDN_URL);
    if (parsed.origin !== base.origin || parsed.search || parsed.hash) return null;
    const basePath = base.pathname.endsWith("/") ? base.pathname : base.pathname + "/";
    if (!parsed.pathname.startsWith(basePath)) return null;
    const path = parsed.pathname.slice(basePath.length);
    if (/^phys\/user-sp\//.test(path) || /^pending\//.test(path) || /^service-status\.json$/.test(path) || /^api\//.test(path))
      return null;
    for (const pattern of USER_PATHS) {
      const match = pattern.exec(path);
      if (match) return match[1];
    }
  } catch {
  }
  return null;
}
function isUserUrl(url, userId) {
  const captured = userForUrl(url);
  return captured !== null && userId != null && groupId(captured) === groupId(userId) ? groupId(captured) : null;
}
function isSharedAssetUrl(url) {
  try {
    const parsed = new URL(url, DATA_CDN_URL);
    if (parsed.search || parsed.hash) return false;
    if (CACHE_URLS.has(url)) return true;
    const gistMeta = /^\/gists\/([a-f0-9]{32})$/.exec(parsed.pathname);
    if (gistMeta && DOC_GIST_IDS.has(gistMeta[1]) && parsed.origin === "https://api.github.com") return true;
    if (parsed.origin === "https://gist.githubusercontent.com" && new RegExp(`^/[A-Za-z0-9-]+/(?:${[...DOC_GIST_IDS].join("|")})/raw/(?:[a-f0-9]{40}/)?[A-Za-z0-9._-]+$`).test(parsed.pathname)) return true;
    if (url === INF_RELEASE_API) return true;
    const base = new URL(DATA_CDN_URL), cdnUrl = new URL(url);
    const basePath = base.pathname.endsWith("/") ? base.pathname : base.pathname + "/";
    if (cdnUrl.origin !== base.origin || cdnUrl.search || cdnUrl.hash || !cdnUrl.pathname.startsWith(basePath)) return false;
    const path = cdnUrl.pathname.slice(basePath.length);
    if (/^data\/recs-phys-phys-line-v4-[a-f0-9]{64}-(?:1112|rest)\.json$/.test(path)) return true;
    return /^data\/song-meta-(?:0|[1-9][0-9]*)\.json$/.test(path) || /^dist\/(?:dp|sp)\/[1-9][0-9]*-[0-4]\.json$/.test(path) || /^ranking\/[1-9][0-9]*-[0-4]\.json$/.test(path) || /^chart-graph\/[a-z0-9_]+\.json$/.test(path) || /^chart-graph\/[a-z0-9_]+\.(?:sp|dp)_(?:beg|nor|hyp|ano|leg)\.runs\.json$/.test(path) || /^chart-notes\/[a-z0-9_]+\.(?:sp|dp)_(?:beg|nor|hyp|ano|leg)\.json$/.test(path) || /^data\/song-features-(?:dp|sp)-(?:[0-9a-f]{2})+\.json$/.test(path) || /^data\/song-patterns-dp-(?:[0-9a-f]{2})+\.json$/.test(path) || /^data\/recs-phys-phys-line-v2-[0-9a-f]{64}-(?:1112|rest)\.json$/.test(path) || /^data\/recs-phys-phys-line-v3-[0-9a-f]{64}-(?:1112|rest)\.json$/.test(path) || /^data\/recs-phys-phys-line-sp-v1-[0-9a-f]{64}-(?:1112|rest)\.json$/.test(path) || url === SHELF_LIB_URL2;
  } catch {
    return false;
  }
}
function isPermanentArrangeUrl(url, userId) {
  try {
    const base = new URL(DATA_CDN_URL), parsed = new URL(url, DATA_CDN_URL);
    if (parsed.origin !== base.origin || parsed.search || parsed.hash || userId == null) return false;
    const basePath = base.pathname.endsWith("/") ? base.pathname : base.pathname + "/";
    if (!parsed.pathname.startsWith(basePath)) return false;
    const match = /^arrange\/([A-Za-z0-9]+)\.json$/.exec(parsed.pathname.slice(basePath.length));
    return !!match && groupId(match[1]) === groupId(userId);
  } catch {
    return false;
  }
}
function validUserRecord(url, value) {
  const recommendation = recommendationIdentity(url);
  if (recommendation)
    return !!value?.userId && groupId(value.userId) === recommendation.userId && typeof value.body === "string";
  const id = userForUrl(url);
  return !!id && !!value?.userId && groupId(value.userId) === id;
}
function supportsAbsence(url) {
  return /\/(?:dist\/(?:dp|sp)\/[1-9][0-9]*-[0-4]|ranking\/[1-9][0-9]*-[0-4]|chart-notes\/[a-z0-9_]+\.(?:sp|dp)_(?:beg|nor|hyp|ano|leg)|dbr\/[A-Z0-9]+)\.json$/.test(url);
}
function validateDynamicAsset(url, value) {
  const path = (() => {
    try {
      return new URL(url).pathname;
    } catch {
      return "";
    }
  })();
  if (/\/dist\/(?:dp|sp)\/[1-9][0-9]*-[0-4]\.json$/.test(path)) {
    if (!value || value.v !== 1 || !Array.isArray(value.samples)) throw new Error("dist \uD615\uC2DD \uC624\uB958");
    return;
  }
  if (/\/ranking\/[1-9][0-9]*-[0-4]\.json$/.test(path)) {
    if (!Array.isArray(value)) throw new Error("ranking \uD615\uC2DD \uC624\uB958");
    return;
  }
  const graphPath = /\/chart-graph\/([a-z0-9_]+)\.json$/.exec(path);
  if (graphPath) {
    if (!value || value.v !== 1 || value.songId !== graphPath[1] || value.binSec !== 1 || !value.charts || typeof value.charts !== "object" || Array.isArray(value.charts)) throw new Error("chart-graph \uD615\uC2DD \uC624\uB958");
    for (const [key2, chart] of Object.entries(value.charts)) {
      if (!/^(?:SP|DP)_(?:BEG|NOR|HYP|ANO|LEG|BEG_OLD)$/.test(key2) || !chart || typeof chart !== "object" || !Number.isFinite(chart.end) || chart.end <= 0 || !Number.isFinite(chart.mainBpm) || chart.mainBpm <= 0 || !Number.isSafeInteger(chart.total) || chart.total < 0 || !Array.isArray(chart.notes) || !Array.isArray(chart.scratch) || chart.notes.length !== chart.scratch.length || chart.notes.length !== Math.floor(chart.end) + 1 || !chart.notes.every(Number.isSafeInteger) || !chart.scratch.every(Number.isSafeInteger) || chart.notes.reduce((sum, n) => sum + n, 0) !== chart.total || !Array.isArray(chart.bpmSegments) || !chart.bpmSegments.length)
        throw new Error("chart-graph chart \uD615\uC2DD \uC624\uB958");
    }
    return;
  }
  const runsPath = /\/chart-graph\/([a-z0-9_]+)\.(sp|dp)_(beg|nor|hyp|ano|leg)\.runs\.json$/.exec(path);
  if (runsPath) {
    const chart = `${runsPath[2].toUpperCase()}_${runsPath[3].toUpperCase()}`;
    if (!value || value.songId !== runsPath[1] || value.chart !== chart || !["ready", "unavailable"].includes(value.status) || !Number.isFinite(value.end) || typeof value.chartSHA256 !== "string" || !/^[a-f0-9]{64}$/.test(value.chartSHA256) || !Array.isArray(value.runs)) throw new Error("chart runs \uD615\uC2DD \uC624\uB958");
    return;
  }
  const notesPath = /\/chart-notes\/([a-z0-9_]+)\.(sp|dp)_(beg|nor|hyp|ano|leg)\.json$/.exec(path);
  if (notesPath) {
    const chart = `${notesPath[2].toUpperCase()}_${notesPath[3].toUpperCase()}`;
    if (!value || value.v !== 1 || value.songId !== notesPath[1] || value.chart !== chart || !Number.isSafeInteger(value.total) || value.total < 0 || !value.timing || typeof value.timing !== "object" || !Array.isArray(value.notes) || value.notes.length !== value.total || !value.notes.every((note, index) => Array.isArray(note) && note.length === 4 && Number.isFinite(note[0]) && note[0] >= 0 && (note[1] === 1 || note[1] === 2) && Number.isInteger(note[2]) && note[2] >= 0 && note[2] <= 7 && Number.isInteger(note[3]) && note[3] >= 0 && note[3] <= 2 && (index === 0 || note[0] >= value.notes[index - 1][0]) && (!notesPath[2].startsWith("sp") || note[1] === 1))) throw new Error("chart-notes \uD615\uC2DD \uC624\uB958");
    return;
  }
  if (url === SHELF_LIB_URL2) {
    const doc = value;
    if (!doc || doc.schemaVersion !== 1 || !Number.isSafeInteger(doc.revision) || doc.revision < 0 || typeof doc.updatedAt !== "string" || Number.isNaN(Date.parse(doc.updatedAt)) || !doc.overrides || typeof doc.overrides !== "object" || Array.isArray(doc.overrides))
      throw new Error("shelf-overrides \uD615\uC2DD \uC624\uB958");
    for (const [key2, row] of Object.entries(doc.overrides)) {
      let identity;
      try {
        identity = JSON.parse(key2);
      } catch {
        throw new Error("shelf-overrides \uD0A4 \uC624\uB958");
      }
      if (!Array.isArray(identity) || identity.length !== 5 || !Number.isSafeInteger(identity[0]) || !["DP", "SP"].includes(identity[1]) || !["BEG", "NOR", "HYP", "ANO", "LEG"].includes(identity[2]) || !Number.isInteger(identity[3]) || identity[3] < 1 || identity[3] > 12 || !["hard", "normal", "zasa"].includes(identity[4]) || !row || typeof row.bucketId !== "string" || typeof row.updatedBy !== "string" || !row.updatedBy.trim() || typeof row.updatedAt !== "string" || Number.isNaN(Date.parse(row.updatedAt))) throw new Error("shelf-overrides \uD56D\uBAA9 \uC624\uB958");
      if (identity[1] === "DP" && identity[4] !== "zasa" || identity[1] === "SP" && identity[4] === "zasa" || identity[1] === "DP" && Object.hasOwn(row, "caution") || Object.hasOwn(row, "caution") && typeof row.caution !== "boolean")
        throw new Error("shelf-overrides \uD56D\uBAA9 \uC624\uB958");
    }
    return;
  }
  const match = /\/data\/song-meta-(0|[1-9][0-9]*)\.json$/.exec(url);
  if (match) {
    if (value?.v !== 1 || value.songId !== Number(match[1]) || !Array.isArray(value.songs) || !value.songs.length || !value.songs.every((song) => Number.isSafeInteger(song?.song_id) && typeof song.title === "string" && song.title) || new Set(value.songs.map((song) => song.song_id)).size !== value.songs.length || !value.songs.some((song) => song.song_id === Number(match[1])) || !value.textageMeta?.songs || !Array.isArray(value.ratingData?.ratings) || !value.seriesNames || !Array.isArray(value.zasaData?.charts))
      throw new Error("song-meta \uD615\uC2DD \uC624\uB958");
    return;
  }
  const feature = /\/data\/song-features-(dp|sp)-([0-9a-f]+)\.json$/.exec(url);
  if (feature) {
    const id = new TextDecoder().decode(Uint8Array.from(feature[2].match(/../g), (byte) => parseInt(byte, 16)));
    const meta = value?._slice, charts = value?.scores?.[id], style = feature[1];
    const object = (item) => item !== null && typeof item === "object" && !Array.isArray(item);
    const numeric = (item) => typeof item === "number" ? Number.isFinite(item) : Array.isArray(item) ? item.every(numeric) : object(item) && Object.values(item).every(numeric);
    if (meta?.v !== 1 || meta.style !== style || meta.songId !== id || !Number.isInteger(meta.order) || meta.order < 0 || !object(value.scores) || Object.keys(value.scores).length !== 1 || !object(charts) || !Array.isArray(meta.chartKeys) || !meta.chartKeys.length || JSON.stringify(Object.keys(charts)) !== JSON.stringify(meta.chartKeys) || !meta.chartKeys.every((key2) => new RegExp(`^${style.toUpperCase()}_(BEG|NOR|HYP|ANO|LEG)$`).test(key2) && object(charts[key2]) && Object.keys(charts[key2]).length && Object.values(charts[key2]).every(numeric)))
      throw new Error("song-features \uD615\uC2DD \uC624\uB958");
  }
}
function protect(id) {
  if (id != null) {
    const key2 = groupId(id);
    protectedUsers.set(key2, (protectedUsers.get(key2) || 0) + 1);
  }
}
function unprotect(id) {
  if (id != null) {
    const key2 = groupId(id), count = protectedUsers.get(key2) || 0;
    if (count <= 1) protectedUsers.delete(key2);
    else protectedUsers.set(key2, count - 1);
  }
}
function notify(visitId) {
  if (typeof window !== "undefined" && typeof window.dispatchEvent === "function" && typeof CustomEvent === "function")
    window.dispatchEvent(new CustomEvent("asset-candidates-ready", { detail: { visitId } }));
  else if (typeof self !== "undefined") return;
}
function visitLive(visit) {
  return !!visit && !visit.closed && visits.get(visit.id) === visit;
}
function getActiveAssetVisit() {
  return activeVisitId;
}
function supersedeAssetCandidates({ userId = null, urls = [] } = {}) {
  const selected = Array.isArray(urls) ? urls : [];
  const targets = selected.filter(
    (url) => userId == null || userId === "" || isUserUrl(url, userId) === groupId(userId)
  );
  for (const url of targets) nextGeneration(url);
  for (const visit of visits.values()) {
    let hit = false;
    for (const [url, dep] of visit.urls)
      if ((!selected.length || targets.includes(url)) && (userId == null || userId === "" || dep.userId === groupId(userId))) {
        if (!targets.includes(url)) nextGeneration(url);
        hit = true;
        const c = visit.candidates.get(url);
        if (c) {
          c.state = "error";
          if (!selected.length && (userId == null || userId === "")) visit.fullySuperseded.add(c);
        }
      }
    if (hit || !selected.length && (userId == null || userId === "")) {
      visit.batchToken++;
      try {
        visit.batchAbort?.();
      } catch {
      }
    }
  }
  abortStaleBrokerWrites();
}
function withTimeout(promise, ms, onTimeout) {
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      onTimeout?.();
      resolve(null);
    }, ms);
    promise.then(
      (v) => {
        clearTimeout(timer);
        resolve(v);
      },
      () => {
        clearTimeout(timer);
        resolve(null);
      }
    );
  });
}
function openDb() {
  if (!dbPromise) {
    let timedOut = false;
    const opening = new Promise((resolve) => {
      try {
        const request = indexedDB.open("ohsorry-asset-cache", 1);
        request.onupgradeneeded = () => request.result.createObjectStore("assets");
        request.onsuccess = () => {
          if (timedOut) request.result.close?.();
          else resolve(request.result);
        };
        request.onerror = request.onblocked = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
    const promise = withTimeout(opening, IDB_OPEN_TIMEOUT_MS, () => {
      timedOut = true;
    });
    dbPromise = promise;
    promise.then((db) => {
      if (db === null && dbPromise === promise && isIidxApp()) dbPromise = null;
    });
  }
  return dbPromise;
}
function operation(method, url, value) {
  return withTimeout(
    openDb().then(
      (db) => new Promise((resolve) => {
        if (!db) return resolve(null);
        try {
          const req = db.transaction(
            "assets",
            method === "get" || method === "getAllKeys" ? "readonly" : "readwrite"
          ).objectStore("assets")[method](...method === "put" ? [value, url] : method === "getAllKeys" ? [] : [url]);
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => resolve(null);
        } catch {
          resolve(null);
        }
      })
    ),
    IDB_OP_TIMEOUT_MS
  );
}
function bytes(body) {
  return new TextEncoder().encode(body).byteLength;
}
function assetKind(url, value) {
  if (url === LEDGER_KEY) return null;
  if (validUserRecord(url, value)) return "user";
  if (!isSharedAssetUrl(url)) return null;
  const fixed = CACHE_URLS.has(url) || url === SHELF_LIB_URL2 || url === INF_RELEASE_API || /^https:\/\/api\.github\.com\/gists\//.test(url);
  return fixed ? "shared-fixed" : "shared-variable";
}
function validLedger(ledger) {
  if (!ledger || ledger.version !== 1 || !ledger.entries || typeof ledger.entries !== "object" || Array.isArray(ledger.entries)) return false;
  for (const [url, entry] of Object.entries(ledger.entries)) {
    if (url === LEDGER_KEY || !entry || !["user", "shared-variable", "shared-fixed"].includes(entry.kind) || !Number.isSafeInteger(entry.bytes) || entry.bytes < 0 || !Number.isFinite(entry.usedAt)) return false;
    if (entry.kind === "user") {
      if (!validLedgerUserKey(url) || typeof entry.userId !== "string" || !entry.userId || entry.userId !== groupId(entry.userId) || !validUserRecord(url, { userId: entry.userId, body: "" })) return false;
    } else {
      if (Object.hasOwn(entry, "userId") || !isSharedAssetUrl(url)) return false;
      const expected = assetKind(url, { body: "", usedAt: entry.usedAt }) || null;
      if (entry.kind !== expected) return false;
    }
  }
  return true;
}
function validLedgerUserKey(url) {
  return !!recommendationIdentity(url) || !!userForUrl(url);
}
function buildLedger(records) {
  const entries = {};
  for (const [url, value] of records) {
    const kind = assetKind(url, value);
    if (!kind || typeof value?.body !== "string" || !Number.isFinite(value.usedAt)) continue;
    entries[url] = {
      kind,
      bytes: bytes(value.body),
      usedAt: value.usedAt,
      ...kind === "user" ? { userId: groupId(value.userId) } : {}
    };
  }
  return { version: 1, entries };
}
function defaultStore() {
  try {
    return typeof indexedDB === "undefined" ? noopStore : indexedDbStore;
  } catch {
    return noopStore;
  }
}
function defaultSchedule(callback) {
  if (typeof requestIdleCallback === "function") requestIdleCallback(callback, { timeout: 5e3 });
  else setTimeout(callback, 3e3)?.unref?.();
}
async function responseBody(response) {
  if (typeof response.text === "function") return response.text();
  return JSON.stringify(await response.json());
}
async function decodedResponseBody(response, decodeBody) {
  return typeof decodeBody === "function" ? decodeBody(response) : responseBody(response);
}
async function cleanupAssets(store, now = Date.now) {
  try {
    if (store === indexedDbStore) {
      await store.batch([], { protectedUsers: [...protectedUsers.keys()], now: now(), appMode: isIidxApp(), reconcile: true, cleanupInvalid: true });
      return;
    }
    const ops = [];
    for (const url of await store.keys()) {
      if (url === LEDGER_KEY) continue;
      const saved = await store.get(url);
      if (!assetKind(url, saved) || typeof saved?.body !== "string" || !Number.isFinite(saved.usedAt)) ops.push({ type: "delete", url });
    }
    if (typeof store.batch === "function") await store.batch(ops, { protectedUsers: [...protectedUsers.keys()], now: now(), appMode: isIidxApp(), reconcile: true });
    else for (const op of ops) await store.delete(op.url);
  } catch {
  }
}
function recordDependency(visit, url, options, body, etag, source, id, reusable = true) {
  if (typeof url === "string" && url.startsWith(RECOMMENDATION_PREFIX) || isSummaryShard(url) && !validSummaryDate(options.summaryDate)) return;
  if (!visitLive(visit) || visit.committedUrls.has(url)) return;
  const selected = snapshots.get(visit.id)?.get(url);
  const saved = {
    body,
    etag,
    ...selected?.absent ? { absent: selected.absent } : {},
    ...options.summaryDate !== void 0 ? { summaryDate: options.summaryDate } : {}
  };
  const dependencyKeys = dependencyKeysFor(url, options);
  if (!visit.urls.has(url))
    visit.urls.set(url, {
      saved,
      options,
      startedGeneration: generation(url),
      assetGeneration: activeGeneration,
      source,
      userId: id,
      dependencyKeys,
      summaryDate: options.summaryDate
    });
  else {
    const dependency = visit.urls.get(url);
    dependency.dependencyKeys = [.../* @__PURE__ */ new Set([...dependency.dependencyKeys || [], ...dependencyKeys])];
  }
  if (!snapshots.get(visit.id).has(url)) snapshots.get(visit.id).set(url, { ...saved });
  if (reusable && isSharedAssetUrl(url) && !url.includes("/lib/")) {
    const selected2 = snapshots.get(visit.id).get(url), dependency = visit.urls.get(url);
    if (dependency.startedGeneration === generation(url) && dependency.assetGeneration === activeGeneration) {
      sharedSelections.set(url, {
        ...selected2,
        options: dependency.options,
        assetGeneration: dependency.assetGeneration,
        urlGeneration: dependency.startedGeneration,
        originVisitId: visit.id,
        visitId: visit.id
      });
    }
  }
}
function dependencyKeysFor(url, options = {}) {
  const keys = [];
  const user = /^https:\/\/data\.iidx\.in\/(?:user|hist)\/([A-Za-z0-9]+)\.json$/.exec(url) || /^https:\/\/data\.iidx\.in\/uslice\/([A-Za-z0-9]+)(?:\.json|-(?:r|h)-(?:dp|sp)-(?:0[0-9]|1[0-5])\.json)$/.exec(url);
  if (user) keys.push(`user:${groupId(user[1])}`);
  const dbr = /^https:\/\/data\.iidx\.in\/dbr\/([A-Z0-9]+)\.json$/.exec(url);
  if (dbr) keys.push(`dbr:${dbr[1]}`);
  const recommendation = recommendationIdentity(url);
  if (recommendation) keys.push(`user:${recommendation.userId}`);
  if (!keys.length) keys.push(`url:${url}`);
  for (const key2 of Array.isArray(options.dependencyKeys) ? options.dependencyKeys : []) if (typeof key2 === "string" && key2) keys.push(key2);
  return [...new Set(keys)];
}
function validSummaryDate(value) {
  return typeof value === "number" ? Number.isFinite(value) : typeof value === "string" && Number.isFinite(Date.parse(value));
}
function sameSummaryDate(a, b) {
  if (typeof a !== typeof b || !validSummaryDate(a) || !validSummaryDate(b)) return false;
  return typeof a === "number" ? a === b : Date.parse(a) === Date.parse(b);
}
function isSummaryShard(url) {
  return /\/uslice\/[^/]+-(?:r|h)-(?:dp|sp)-(?:0[0-9]|1[0-5])\.json$/.test(url);
}
function shardIdentity(url) {
  return /^(.*\/uslice\/)([A-Za-z0-9]+)-(r|h)-(dp|sp)-(0[0-9]|1[0-5])\.json$/.exec(url);
}
function errorObject(value) {
  return value instanceof Error ? value : new Error(String(value));
}
function startCandidate(visit, url, dependency) {
  if (!visitLive(visit) || visit.committedUrls.has(url) || storedSelections.has(url)) return;
  const existing = visit.candidates.get(url);
  if (existing && existing.state !== "waiting") return;
  const shard = shardIdentity(url);
  let candidateDate = dependency.summaryDate;
  if (shard) {
    const summaryUrl = `${shard[1]}${shard[2]}.json`, summary = visit.urls.get(summaryUrl);
    if (summary?.source === "saved") {
      const committedSummary = visit.committedUrls.has(summaryUrl) ? snapshots.get(visit.id)?.get(summaryUrl) : null;
      const summaryCandidate = visit.candidates.get(summaryUrl) || (committedSummary ? { state: "put", body: committedSummary.body } : null);
      if (!summaryCandidate || summaryCandidate.state === "waiting" || summaryCandidate.state === "running") {
        if (!existing) visit.candidates.set(url, { state: "waiting", startedGeneration: dependency.startedGeneration, protectedUser: null });
        if (!summaryCandidate) startCandidate(visit, summaryUrl, summary);
        return;
      }
      if (summaryCandidate.state === "error" || summaryCandidate.state === "delete") {
        if (summaryCandidate.state === "delete") {
          summaryCandidate.state = "error";
          summaryCandidate.error = new Error("uslice \uC694\uC57D\uC744 \uCC3E\uC744 \uC218 \uC5C6\uC74C");
        }
        if (existing) existing.state = "unchanged";
        return;
      }
      try {
        const data = JSON.parse(summaryCandidate.state === "put" ? summaryCandidate.body : summary.saved.body);
        if (!validSummaryDate(data.date) || !Array.isArray(data.shards?.[shard[3]]?.[shard[4]])) throw new Error("uslice \uC694\uC57D \uB0A0\uC9DC \uB610\uB294 \uC870\uAC01 \uBAA9\uB85D \uC624\uB958");
        candidateDate = data.date;
        if (!data.shards[shard[3]][shard[4]].includes(Number(shard[5]))) {
          if (existing) existing.state = "unchanged";
          return;
        }
      } catch (error) {
        summaryCandidate.state = "error";
        summaryCandidate.error = errorObject(error);
        if (existing) existing.state = "unchanged";
        return;
      }
    }
  }
  const candidate = existing || {
    state: "running",
    body: null,
    etag: null,
    error: null,
    startedGeneration: dependency.startedGeneration,
    protectedUser: dependency.userId
  };
  candidate.state = "running";
  candidate.summaryDate = candidateDate;
  if (!existing) visit.candidates.set(url, candidate);
  if (candidate.protectedUser) protect(candidate.protectedUser);
  (async () => {
    const startedGeneration = generation(url);
    const controller = dependency.options.candidateTimeoutMs ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), dependency.options.candidateTimeoutMs) : null;
    try {
      const { fetchImpl, now, error, validate, decodeBody, json, absence } = dependency.options;
      const response = await (dependency.options.candidateFetchImpl || fetchImpl)(url, {
        cache: "no-cache",
        ...typeof dependency.saved.body === "string" ? { headers: { "if-none-match": dependency.saved.etag || "" } } : {},
        ...controller ? { signal: controller.signal } : {}
      });
      if (startedGeneration !== candidate.startedGeneration || generation(url) !== startedGeneration) {
        candidate.state = "error";
        candidate.error = new Error("Stale asset request");
      } else if (response.status === 304) {
        if (typeof dependency.saved.body !== "string") throw new Error("\uC800\uC7A5\uB41C \uC870\uAC01 \uC5C6\uC774 304 \uC751\uB2F5");
        if (isSummaryShard(url) && !sameSummaryDate(candidateDate, dependency.summaryDate)) {
          candidate.state = "put";
          candidate.body = dependency.saved.body;
          candidate.etag = dependency.saved.etag;
        } else candidate.state = "unchanged";
      } else if (response.status === 404) {
        if (dependency.userId && pendingUsers.has(dependency.userId)) {
          candidate.state = "error";
          candidate.error = error(404);
        } else if (!shard && [...visit.urls.keys()].some((key2) => {
          const identity = shardIdentity(key2);
          return identity && `${identity[1]}${identity[2]}.json` === url;
        })) {
          candidate.state = "error";
          candidate.error = error(404);
        } else if (dependency.userId && isSummaryShard(url)) {
          candidate.state = "error";
          candidate.error = error(404);
        } else if (absence === "not-found" && supportsAbsence(url)) {
          candidate.state = dependency.saved.absent === "not-found" ? "unchanged" : "put";
          candidate.body = candidate.state === "put" ? "" : null;
          candidate.etag = null;
          candidate.absent = "not-found";
          candidate.summaryDate = dependency.summaryDate;
        } else if (isPermanentArrangeUrl(url, dependency.options.userId)) {
          const old = JSON.parse(dependency.saved.body);
          candidate.state = Array.isArray(old?.rows) && old.rows.length === 0 ? "unchanged" : "put";
          candidate.body = candidate.state === "put" ? '{"rows":[]}' : null;
          candidate.etag = null;
          if (candidate.body && validate) validate(JSON.parse(candidate.body));
        } else candidate.state = "delete";
      } else if (response.status === 200) {
        const body = await decodedResponseBody(response, decodeBody);
        const sameDate = !isSummaryShard(url) || sameSummaryDate(candidateDate, dependency.summaryDate);
        if (body !== "" && body === dependency.saved.body && sameDate) {
          candidate.etag = response.headers?.get?.("etag") || null;
          candidate.state = "unchanged";
        } else {
          let value = body, previousValue, sameValue = false;
          if (json) {
            value = JSON.parse(body);
            if (body !== dependency.saved.body) {
              if (dependency.saved.body && body.length < 4e6 && dependency.saved.body.length < 4e6) {
                previousValue = JSON.parse(dependency.saved.body);
                sameValue = sameJsonBody(value, previousValue);
              }
            } else sameValue = true;
          }
          const personaOnly = !!json && !!dependency.userId && personaOnlyChange(previousValue, value);
          if (validate) validate(value);
          if (json) validateDynamicAsset(url, value);
          candidate.etag = response.headers?.get?.("etag") || null;
          candidate.state = "put";
          candidate.body = body;
          candidate.dataChanged = !sameValue || !sameDate;
          candidate.personaOnly = candidate.dataChanged && personaOnly;
        }
      } else {
        candidate.state = "error";
        candidate.error = error(response.status);
      }
    } catch (err) {
      if (generation(url) === startedGeneration && startedGeneration === candidate.startedGeneration) {
        candidate.state = "error";
        candidate.error = errorObject(err);
      } else {
        candidate.state = "error";
        candidate.error = new Error("Stale asset request");
      }
    }
    if (timer !== null) clearTimeout(timer);
    if (candidate.protectedUser) {
      unprotect(candidate.protectedUser);
      candidate.protectedUser = null;
    }
    if (!shard) {
      for (const [shardUrl, shardDependency] of visit.urls) {
        const identity = shardIdentity(shardUrl);
        if (identity && `${identity[1]}${identity[2]}.json` === url && visit.candidates.get(shardUrl)?.state === "waiting")
          startCandidate(visit, shardUrl, shardDependency);
      }
    }
    notify(visit.id);
  })();
}
async function load(url, options = {}) {
  if (typeof url === "string" && url.startsWith(RECOMMENDATION_PREFIX)) throw new TypeError("Unsupported asset URL");
  let bypassHeld = false;
  try {
    bypassHeld = new URL(url, DATA_CDN_URL).searchParams.has("fresh");
  } catch {
  }
  if (bypassHeld) storedSelections.delete(url);
  const held = storedSelections.get(url);
  if (held && !bypassHeld && (!isSummaryShard(url) || sameSummaryDate(held.summaryDate, options.summaryDate))) {
    if (held.absent === "not-found") throw (options.error || ((status) => new Error(`HTTP ${status}`)))(404);
    const value2 = options.json ? JSON.parse(held.body) : held.body;
    if (options.validate) options.validate(value2);
    if (options.json) validateDynamicAsset(url, value2);
    return value2;
  }
  const broker = workerBroker;
  if (broker && (isSharedAssetUrl(url) || isUserUrl(url, options.userId))) {
    const { snapshot: snapshot2, requestAsset, pending } = broker;
    let entry = snapshot2.entries.get(url);
    let hasParsed = false;
    let parsed;
    if (!entry) {
      let request = pending.get(url);
      let ownsRequest = false;
      if (!request) {
        ownsRequest = true;
        request = Promise.resolve().then(() => requestAsset({
          url,
          kind: options.json ? "json" : "text",
          visitId: snapshot2.visitId,
          generation: snapshot2.generation,
          summaryDate: options.summaryDate
        })).then((received) => {
          const internal = received && received.entry && typeof received.hasParsed === "boolean";
          const result2 = internal ? received.entry : received;
          if (!result2 || typeof result2.body !== "string" || result2.etag !== null && typeof result2.etag !== "string")
            throw new TypeError("Invalid broker asset entry");
          if (isSummaryShard(url) && !sameSummaryDate(result2.summaryDate, options.summaryDate)) throw new TypeError("Broker summaryDate mismatch");
          if (!snapshot2.entries.has(url)) snapshot2.entries.set(url, {
            body: result2.body,
            etag: result2.etag,
            ...result2.absent ? { absent: result2.absent } : {},
            ...result2.summaryDate !== void 0 ? { summaryDate: result2.summaryDate } : {}
          });
          return {
            entry: snapshot2.entries.get(url),
            hasParsed: internal && received.hasParsed,
            parsed: internal && received.hasParsed ? received.parsed : void 0,
            receivedBody: result2.body
          };
        });
        pending.set(url, request);
        request.then(() => pending.delete(url), () => pending.delete(url));
      }
      const result = await request;
      entry = result.entry;
      if (!ownsRequest || entry.body !== result.receivedBody) {
        hasParsed = false;
        parsed = void 0;
      } else {
        hasParsed = result.hasParsed;
        parsed = result.parsed;
      }
    }
    if (isSummaryShard(url) && !sameSummaryDate(entry.summaryDate, options.summaryDate)) throw error(404);
    if (entry.absent === "not-found") throw error(404);
    const value2 = hasParsed ? parsed : options.json ? JSON.parse(entry.body) : entry.body;
    parsed = void 0;
    if (options.validate) options.validate(value2);
    return value2;
  }
  const {
    store = defaultStore(),
    fetchImpl = (...args) => fetch(...args),
    now = Date.now,
    schedule = defaultSchedule,
    cleanupStamp = localStamp,
    error = (status) => new Error("HTTP " + status),
    json = false,
    validate,
    decodeBody,
    userId,
    visitId = activeVisitId,
    brokerValidation,
    validateRemote,
    onSource,
    snapshot,
    brokerGuard
  } = options;
  const checkBroker = () => {
    if (brokerGuard && !brokerGuard()) {
      const failure = new Error("Stale asset request");
      failure.assetLifecycle = true;
      throw failure;
    }
  };
  const visit = visits.get(visitId), id = isUserUrl(url, userId), shared = isSharedAssetUrl(url), fresh = (() => {
    try {
      return !!new URL(url, DATA_CDN_URL).searchParams.has("fresh");
    } catch {
      return false;
    }
  })();
  if (isSummaryShard(url) && visitLive(visit)) {
    const previous = visit.urls.get(url);
    if (previous && !sameSummaryDate(previous.summaryDate, options.summaryDate)) {
      nextGeneration(url);
      visit.urls.delete(url);
      const candidate = visit.candidates.get(url);
      if (candidate?.protectedUser) {
        unprotect(candidate.protectedUser);
        candidate.protectedUser = null;
      }
      visit.candidates.delete(url);
      visit.committedUrls.delete(url);
      snapshots.get(visit.id)?.delete(url);
    }
  }
  const parse = (body) => {
    const value2 = json ? JSON.parse(body) : body;
    if (validate) validate(value2);
    if (json) validateDynamicAsset(url, value2);
    if (brokerValidation && brokerGuard) {
      checkBroker();
      if (brokerValidation.url === url && brokerValidation.visitId === visitId && brokerValidation.assetGeneration === activeGeneration && brokerValidation.urlGeneration === generation(url) && brokerValidation.kind === (json ? "json" : "text") && brokerValidation.validate === validate && brokerValidation.dynamicChecked === json) {
        brokerValidation.completed = {
          url,
          body,
          visitId,
          assetGeneration: activeGeneration,
          urlGeneration: generation(url),
          kind: json ? "json" : "text",
          validate,
          dynamicChecked: json
        };
      }
    }
    return value2;
  };
  const validateBody = async (body) => {
    if (typeof validateRemote !== "function" || !isSharedAssetUrl(url) || !json || body.length < 4e6)
      return parse(body);
    checkBroker();
    await validateRemote({ url, kind: "json", body });
    checkBroker();
    if (brokerValidation && brokerGuard && brokerValidation.url === url && brokerValidation.visitId === visitId && brokerValidation.assetGeneration === activeGeneration && brokerValidation.urlGeneration === generation(url) && brokerValidation.kind === "json" && brokerValidation.validate === validate && brokerValidation.dynamicChecked) {
      brokerValidation.completed = {
        url,
        body,
        visitId,
        assetGeneration: activeGeneration,
        urlGeneration: generation(url),
        kind: "json",
        validate,
        dynamicChecked: true,
        remote: true
      };
    }
    return void 0;
  };
  let readFailed = false;
  const source = (kind, body, etag2, successfulNetwork = false, reusable = true) => {
    checkBroker();
    if (typeof onSource === "function") onSource({ source: kind, visitId });
    checkBroker();
    if (url.includes("/lib/") && !documentLibs.has(url)) documentLibs.set(url, { body, etag: etag2 });
    if (visitLive(visit))
      recordDependency(
        visit,
        url,
        {
          store,
          fetchImpl,
          now,
          error,
          validate,
          decodeBody,
          json,
          userId,
          dependencyKeys: [...new Set(options.dependencyKeys || [])],
          summaryDate: options.summaryDate,
          absence: options.absence,
          candidateTimeoutMs: options.candidateTimeoutMs,
          candidateFetchImpl: options.candidateFetchImpl
        },
        body,
        etag2,
        kind,
        id,
        reusable
      );
    if (successfulNetwork && visitLive(visit)) visit.urls.get(url).networkSelected = true;
  };
  if (snapshot) {
    const entry = snapshot.entries?.get(url);
    if (!entry) throw error(404);
    if (entry.absent === "not-found") throw error(404);
    return parse(entry.body);
  }
  const appMode = isIidxApp();
  if (!appMode && !cleanupScheduled) {
    cleanupScheduled = true;
    try {
      if (now() - cleanupStamp.get() >= CLEANUP_EVERY_MS)
        schedule(async () => {
          await cleanupAssets(store, now);
          cleanupStamp.set(now());
        });
    } catch {
    }
  }
  const network = async () => {
    checkBroker();
    const started2 = generation(url), startedAssetGeneration = activeGeneration, response = await fetchImpl(url, { cache: "default" });
    checkBroker();
    if (response.status === 404 && isPermanentArrangeUrl(url, userId)) {
      if (pendingUsers.has(groupId(userId))) throw error(404);
      if (generation(url) !== started2) throw error(404);
      const body2 = '{"rows":[]}';
      const value3 = await validateBody(body2);
      const record2 = { body: body2, etag: null, savedAt: now(), usedAt: now(), userId: groupId(userId) };
      if (readFailed) {
      } else if (brokerGuard) {
        await queueTask(async () => {
          checkBroker();
          if (generation(url) !== started2 || typeof store.batch !== "function") return;
          try {
            await store.batch([{ type: "put", url, value: record2 }], {
              protectedUsers: [...protectedUsers.keys()],
              now: record2.savedAt,
              appMode
            });
          } catch {
          }
        });
      } else await persistValue(url, started2, store, record2, groupId(userId), appMode);
      checkBroker();
      if (generation(url) !== started2) throw error(404);
      source("network", body2, null, true);
      return value3;
    }
    if (response.status === 404 && !fresh && options.absence === "not-found" && (!isSummaryShard(url) || validSummaryDate(options.summaryDate)) && supportsAbsence(url) && !(userId && pendingUsers.has(groupId(userId)))) {
      const absentRecord = { body: "", etag: null, savedAt: now(), usedAt: now(), absent: "not-found", ...id ? { userId: id } : {} };
      if (!readFailed && (shared || id) && (!isSummaryShard(url) || validSummaryDate(options.summaryDate))) await persistValue(url, started2, store, absentRecord, id, appMode);
      source("network", "", null, true);
      if (visitLive(visit)) {
        snapshots.get(visit.id).set(url, { ...absentRecord });
        const dependency = visit.urls.get(url);
        if (dependency) dependency.saved = {
          body: "",
          etag: null,
          absent: "not-found",
          ...options.summaryDate !== void 0 ? { summaryDate: options.summaryDate } : {}
        };
      }
      throw error(404);
    }
    if (!response.ok) throw error(response.status);
    const body = await decodedResponseBody(response, decodeBody);
    checkBroker();
    const value2 = await validateBody(body), etag2 = response.headers?.get?.("etag") || null;
    const meta = id && !fresh ? { userId: id } : {};
    const record = {
      body,
      etag: etag2,
      savedAt: now(),
      usedAt: now(),
      ...meta,
      ...isSummaryShard(url) ? { summaryDate: options.summaryDate } : {}
    };
    if (readFailed) {
    } else if (brokerGuard) {
      await queueTask(async () => {
        checkBroker();
        if (generation(url) !== started2 || typeof store.batch !== "function") return;
        const controller = new AbortController();
        const work = { controller, valid: () => brokerGuard() && !storedSelections.has(url) };
        brokerWrites.add(work);
        const signal = {
          get aborted() {
            return controller.signal.aborted || !brokerGuard() || storedSelections.has(url);
          },
          addEventListener: (...args) => controller.signal.addEventListener(...args)
        };
        const timer = setInterval(() => {
          if (!brokerGuard()) controller.abort();
        }, 5);
        try {
          await store.batch([{ type: "put", url, value: record }], {
            protectedUsers: [...protectedUsers.keys()],
            now: record.savedAt,
            signal,
            appMode
          });
        } finally {
          clearInterval(timer);
          brokerWrites.delete(work);
        }
      });
    } else if (!isSummaryShard(url) || validSummaryDate(options.summaryDate)) await persistValue(url, started2, store, record, id && !fresh ? id : null, appMode);
    checkBroker();
    source("network", body, etag2, true, generation(url) === started2 && activeGeneration === startedAssetGeneration);
    return value2;
  };
  if (fresh) return network();
  checkBroker();
  const savedGeneration = generation(url), savedAssetGeneration = activeGeneration;
  const saved = await safeStore(store, "get", url);
  readFailed = appMode && saved === null;
  checkBroker();
  if (!saved || typeof saved.body !== "string" || isSummaryShard(url) && !sameSummaryDate(saved.summaryDate, options.summaryDate)) return network();
  if (saved.absent === "not-found") {
    source("saved", "", null);
    if (visitLive(visit)) {
      snapshots.get(visit.id).set(url, {
        body: "",
        etag: null,
        absent: "not-found",
        ...saved.summaryDate !== void 0 ? { summaryDate: saved.summaryDate } : {}
      });
      const dependency2 = visit.urls.get(url);
      if (dependency2) dependency2.saved = { body: "", etag: null, absent: "not-found", ...saved.summaryDate !== void 0 ? { summaryDate: saved.summaryDate } : {} };
    }
    const dependency = visitLive(visit) ? visit.urls.get(url) : null;
    if (dependency && !visit.candidates.has(url)) {
      visit.candidates.set(url, {
        state: "waiting",
        body: null,
        etag: null,
        error: null,
        startedGeneration: dependency.startedGeneration,
        protectedUser: null
      });
      try {
        schedule(() => {
          if (visitLive(visit)) startCandidate(visit, url, dependency);
        });
      } catch {
        visit.candidates.delete(url);
      }
    }
    throw error(404);
  }
  let value;
  try {
    value = await validateBody(saved.body);
  } catch (failure) {
    if (failure?.assetLifecycle) throw failure;
    const started2 = generation(url);
    if (brokerGuard) return network();
    await writeAtGeneration(url, started2, store, "delete", url);
    return network();
  }
  checkBroker();
  const etag = saved.etag || null;
  source(
    "saved",
    saved.body,
    etag,
    false,
    generation(url) === savedGeneration && activeGeneration === savedAssetGeneration
  );
  const started = generation(url);
  if (brokerGuard && visit?.committedUrls.has(url)) return value;
  if (!brokerGuard && !(now() - (saved.usedAt || 0) < DAY_MS))
    await writeAtGeneration(url, started, store, "put", url, { ...saved, usedAt: now() });
  if (id) {
    if (visitLive(visit) && visit.firstPaint && visit.urls.get(url)?.source === "saved" && !visit.urls.get(url)?.networkSelected)
      startCandidate(visit, url, visit.urls.get(url));
  } else if (!(shared && visitLive(visit) && visit.urls.get(url)?.networkSelected) && !pendingRevalidations.has(url)) {
    const owner = started;
    revalidationOwners.set(url, owner);
    pendingRevalidations.add(url);
    const dependency = visitLive(visit) && !url.includes("/lib/") ? visit.urls.get(url) : null;
    if (dependency && !visit.candidates.has(url))
      visit.candidates.set(url, {
        state: "waiting",
        body: null,
        etag: null,
        error: null,
        startedGeneration: dependency.startedGeneration,
        protectedUser: null
      });
    try {
      schedule(async () => {
        try {
          if (visitLive(visit) && !url.includes("/lib/")) {
            startCandidate(visit, url, visit.urls.get(url));
            return;
          }
          const r = await fetchImpl(url, {
            cache: "no-cache",
            headers: { "if-none-match": saved.etag || "" }
          });
          if (r.status === 304) {
            if (!(now() - saved.savedAt < DAY_MS))
              await writeAtGeneration(url, started, store, "put", url, {
                ...saved,
                savedAt: now(),
                usedAt: now()
              });
          } else if (r.ok) {
            const body = await decodedResponseBody(r, decodeBody);
            parse(body);
            await writeAtGeneration(url, started, store, "put", url, {
              body,
              etag: r.headers?.get?.("etag") || null,
              savedAt: now(),
              usedAt: now()
            });
          }
        } catch {
        } finally {
          if (revalidationOwners.get(url) === owner) {
            pendingRevalidations.delete(url);
            revalidationOwners.delete(url);
          }
        }
      });
    } catch {
      pendingRevalidations.delete(url);
      revalidationOwners.delete(url);
    }
  }
  return value;
}
function cachedFetchText(url, options) {
  return load(url, options);
}
function cachedFetchJson(url, options) {
  return load(url, { ...options, json: true });
}
var LEDGER_KEY, DAY_MS, CLEANUP_EVERY_MS, CLEANUP_STAMP_KEY, IDB_OPEN_TIMEOUT_MS, IDB_OP_TIMEOUT_MS, MAX_USER_COUNT, MAX_USER_BYTES, MAX_SHARED_COUNT, MAX_SHARED_BYTES, DOC_GIST_IDS, INF_RELEASE_API, USER_PATHS, SHELF_LIB_URL2, RECOMMENDATION_PREFIX, CACHE_URLS, pendingRevalidations, revalidationOwners, generations, visits, protectedUsers, pendingUsers, snapshots, sharedSelections, storedSelections, documentLibs, brokerWrites, workerBroker, activeVisitId, activeGeneration, cleanupScheduled, dbPromise, globalWriteQueue, noopStore, indexedDbStore, localStamp;
var init_asset_cache = __esm({
  "services/asset-cache.js"() {
    init_config2();
    init_config();
    LEDGER_KEY = "__asset_ledger_v1__";
    DAY_MS = 864e5;
    CLEANUP_EVERY_MS = 7 * DAY_MS;
    CLEANUP_STAMP_KEY = "ohsorry-asset-cache-cleanup";
    IDB_OPEN_TIMEOUT_MS = 1500;
    IDB_OP_TIMEOUT_MS = 3e3;
    MAX_USER_COUNT = 20;
    MAX_USER_BYTES = 64 * 1024 * 1024;
    MAX_SHARED_COUNT = 1e3;
    MAX_SHARED_BYTES = 64 * 1024 * 1024;
    DOC_GIST_IDS = /* @__PURE__ */ new Set([TABS.rating.noticeGistId, DEV_DOCS_GIST_ID, "c3da608194c44f431abd2f1a7a4a9f5e", "30c3ba6f87df9847291c42ea216a8d2a"]);
    INF_RELEASE_API = "https://api.github.com/repos/OhSorry-DP/INFOhSorry/releases/latest";
    USER_PATHS = [
      /^user\/([A-Za-z0-9]+)\.json$/,
      /^hist\/([A-Za-z0-9]+)\.json$/,
      /^uslice\/([A-Za-z0-9]+)\.json$/,
      /^uslice\/([A-Za-z0-9]+)-vec-dp\.json$/,
      /^uslice\/([A-Za-z0-9]+)-(?:r|h)-(?:dp|sp)-(?:0[0-9]|1[0-5])\.json$/,
      /^dbr\/([A-Z0-9]+)\.json$/,
      /^phys\/user\/([A-Za-z0-9]+)\.json$/,
      /^arrange\/([A-Za-z0-9]+)\.json$/
    ];
    SHELF_LIB_URL2 = "https://data.iidx.in/data/shelf-overrides.json";
    RECOMMENDATION_PREFIX = "recs:v2:";
    CACHE_URLS = /* @__PURE__ */ new Set([
      SONGS_URL,
      TEXTAGE_META_URL2,
      TEXTAGE_META_1112_URL,
      RATING_DATA_URL,
      RATING_DATA_SLIM_URL,
      ZASA_DATA_URL2,
      ERETER_DATA_URL,
      DBR_RECOMMEND_URL2,
      SERIES_NAME_URL2,
      RATE_REF_URL,
      WEAKNESS_POPMEAN_URL2,
      FEATURE_SCORES_URL2,
      SP_FEATURE_SCORES_URL2,
      SP_CLEAR_STAR_URL,
      SP_CLEAR_MAP_URL,
      SP_ARRANGE_URL2,
      SP_CPI_URL2,
      SERVICE_STATUS_URL2,
      SP11_TIER_URL2,
      SP_TIER12_URL2,
      SP_OSR_URL2,
      SP_RATE_REF_URL2,
      PATTERNS_1112_URL,
      PATTERNS_0810_URL,
      PATTERNS_REST_URL,
      NORM_TITLE_URL2,
      CALC_WEAKNESS_URL2,
      RECOMMEND_URL2,
      REACH_NPS_URL2,
      RECOMMEND_SP_ORIGIN_V1_URL,
      ANALYSIS_RENDER_PROD_URL,
      ANALYSIS_RENDER_DEV_PATH,
      USERS_LIST_FULL_URL,
      SP_FALLBACK_TIER_URL2,
      OH_SORRY_SHELF_LIB_URL
    ]);
    pendingRevalidations = /* @__PURE__ */ new Set();
    revalidationOwners = /* @__PURE__ */ new Map();
    generations = /* @__PURE__ */ new Map();
    visits = /* @__PURE__ */ new Map();
    protectedUsers = /* @__PURE__ */ new Map();
    pendingUsers = /* @__PURE__ */ new Set();
    snapshots = /* @__PURE__ */ new Map();
    sharedSelections = /* @__PURE__ */ new Map();
    storedSelections = /* @__PURE__ */ new Map();
    documentLibs = /* @__PURE__ */ new Map();
    brokerWrites = /* @__PURE__ */ new Set();
    workerBroker = null;
    activeVisitId = null;
    activeGeneration = 0;
    cleanupScheduled = false;
    globalWriteQueue = Promise.resolve();
    noopStore = {
      get: async () => null,
      put: async () => {
      },
      delete: async () => {
      },
      keys: async () => [],
      batch: async () => false
    };
    indexedDbStore = {
      get: (url) => operation("get", url),
      put: (url, value) => indexedDbStore.batch([{ type: "put", url, value }], { appMode: isIidxApp() }),
      delete: (url) => indexedDbStore.batch([{ type: "delete", url }], { appMode: isIidxApp() }),
      keys: async () => (await operation("getAllKeys") || []).filter((key2) => key2 !== LEDGER_KEY),
      // batch는 후보 쓰기와 LRU 정리를 한 트랜잭션으로 적용한다.
      async batch(ops, {
        protectedUsers: protectedIds = [],
        now = Date.now(),
        signal,
        isValid = () => true,
        appMode = false,
        reconcile = false,
        cleanupInvalid = false,
        deleteUserId = null
      } = {}) {
        const db = await openDb();
        if (!db) return false;
        const runBatch = (trim, reconcilePass = false) => new Promise((resolve) => {
          let tx, timer, settled = false, operationError = null, timedOut = false;
          const quotaError = (error) => error?.name === "QuotaExceededError";
          const finish = (ok, error = null) => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            resolve({ ok, quota: !timedOut && !signal?.aborted && quotaError(error || operationError || tx?.error) });
          };
          const writeOperation = (store, op) => {
            const request = op.type === "delete" ? store.delete(op.url) : store.put({ ...op.value }, op.url);
            if (request) request.onerror = (event) => {
              operationError = event?.target?.error || request.error;
            };
          };
          try {
            tx = db.transaction("assets", "readwrite");
            const store = tx.objectStore("assets");
            const records = [], invalidUrls = [];
            if (signal?.aborted) {
              try {
                tx.abort();
              } catch {
              }
              finish(false);
              return;
            }
            signal?.addEventListener?.(
              "abort",
              () => {
                try {
                  tx.abort();
                } catch {
                }
                finish(false);
              },
              { once: true }
            );
            tx.oncomplete = () => finish(true);
            tx.onerror = tx.onabort = (event) => finish(false, event?.target?.error || tx.error);
            timer = setTimeout(() => {
              timedOut = true;
              try {
                tx.abort();
              } catch {
              }
              finish(false);
            }, IDB_OP_TIMEOUT_MS);
            const ledgerReq = typeof store.get === "function" ? store.get(LEDGER_KEY) : null;
            const readLedger = (initialLedger) => {
              let existingLedger = initialLedger;
              const apply = () => {
                try {
                  if (signal?.aborted || !isValid()) {
                    try {
                      tx.abort();
                    } catch {
                    }
                    finish(false);
                    return;
                  }
                  let ledger = validLedger(existingLedger) ? structuredClone(existingLedger) : buildLedger(records);
                  const operations = [...ops];
                  if (deleteUserId != null) {
                    for (const [url, entry] of Object.entries(ledger.entries))
                      if (entry.kind === "user" && entry.userId === deleteUserId && !operations.some((op) => op.type === "delete" && op.url === url)) operations.push({ type: "delete", url });
                  }
                  for (const op of operations) {
                    if (op.url === LEDGER_KEY) continue;
                    if (op.type === "delete") delete ledger.entries[op.url];
                    else {
                      const kind = assetKind(op.url, op.value);
                      if (!kind || typeof op.value?.body !== "string" || !Number.isFinite(op.value.usedAt)) {
                        try {
                          tx.abort();
                        } catch {
                        }
                        finish(false);
                        return;
                      }
                      ledger.entries[op.url] = {
                        kind,
                        bytes: bytes(op.value.body),
                        usedAt: op.value.usedAt,
                        ...kind === "user" ? { userId: groupId(op.value.userId) } : {}
                      };
                    }
                  }
                  const users = /* @__PURE__ */ new Map(), shared = [];
                  for (const [url, entry] of Object.entries(ledger.entries)) {
                    if (entry.kind === "user") {
                      const row = users.get(entry.userId) || { bytes: 0, usedAt: -Infinity, urls: [] };
                      row.bytes += entry.bytes;
                      row.usedAt = Math.max(row.usedAt, entry.usedAt);
                      row.urls.push(url);
                      users.set(entry.userId, row);
                    } else if (entry.kind === "shared-variable") shared.push([url, entry]);
                  }
                  const changedUserIds = new Set(ops.filter((op) => op.type === "put" && op.url !== LEDGER_KEY && assetKind(op.url, op.value) === "user").map((op) => groupId(op.value.userId)));
                  const evict = [];
                  let userBytes = [...users.values()].reduce((n, u) => n + u.bytes, 0);
                  const userCandidates = [...users].filter(([id]) => !protectedIds.includes(id) && !changedUserIds.has(id)).sort((a, b) => a[1].usedAt - b[1].usedAt || a[0].localeCompare(b[0]));
                  let userIndex = 0;
                  while ((!appMode || trim) && (users.size > MAX_USER_COUNT || userBytes > MAX_USER_BYTES)) {
                    const candidate = userCandidates[userIndex++];
                    if (!candidate) {
                      try {
                        tx.abort();
                      } catch {
                      }
                      finish(false);
                      return;
                    }
                    for (const url of candidate[1].urls) {
                      evict.push(url);
                      delete ledger.entries[url];
                    }
                    userBytes -= candidate[1].bytes;
                    users.delete(candidate[0]);
                  }
                  const protectedShared = new Set(ops.filter((op) => op.type === "put").map((op) => op.url));
                  for (const visit of visits.values()) if (visitLive(visit)) for (const url of visit.urls.keys()) protectedShared.add(url);
                  let sharedCount = shared.length, sharedBytes = shared.reduce((n, [, e]) => n + e.bytes, 0), sharedIndex = 0;
                  const sharedCandidates = shared.filter(([url]) => !protectedShared.has(url)).sort((a, b) => a[1].usedAt - b[1].usedAt || a[0].localeCompare(b[0]));
                  while ((!appMode || trim) && (sharedCount > MAX_SHARED_COUNT || sharedBytes > MAX_SHARED_BYTES)) {
                    const candidate = sharedCandidates[sharedIndex++];
                    if (!candidate) {
                      try {
                        tx.abort();
                      } catch {
                      }
                      finish(false);
                      return;
                    }
                    sharedCount--;
                    sharedBytes -= candidate[1].bytes;
                    evict.push(candidate[0]);
                    delete ledger.entries[candidate[0]];
                  }
                  for (const op of operations) writeOperation(store, op);
                  for (const url of invalidUrls) writeOperation(store, { type: "delete", url });
                  for (const url of evict) writeOperation(store, { type: "delete", url });
                  store.put(ledger, LEDGER_KEY);
                } catch (error) {
                  operationError = error;
                  try {
                    tx.abort();
                  } catch {
                  }
                  finish(false, error);
                }
              };
              const ledgerMissing = !validLedger(existingLedger);
              const needsRebuild = trim || reconcilePass || ledgerMissing;
              if (!needsRebuild) apply();
              else if (ledgerMissing && !trim && !reconcilePass && deleteUserId == null && ops.every((op) => op.type === "delete")) {
                try {
                  for (const op of ops) writeOperation(store, op);
                } catch (error) {
                  operationError = error;
                  try {
                    tx.abort();
                  } catch {
                  }
                  finish(false, error);
                }
              } else {
                try {
                  const cursorReq = store.openCursor();
                  cursorReq.onerror = (event) => {
                    operationError = event?.target?.error || cursorReq.error;
                    try {
                      tx.abort();
                    } catch {
                    }
                    finish(false, operationError);
                  };
                  cursorReq.onsuccess = () => {
                    try {
                      const cursor = cursorReq.result;
                      if (cursor) {
                        if (cursor.key !== LEDGER_KEY) {
                          records.push([cursor.key, cursor.value]);
                          if (cleanupInvalid && (!assetKind(cursor.key, cursor.value) || typeof cursor.value?.body !== "string" || !Number.isFinite(cursor.value.usedAt))) invalidUrls.push(cursor.key);
                        }
                        cursor.continue();
                        return;
                      }
                      for (const url of invalidUrls) {
                        const index = records.findIndex(([key2]) => key2 === url);
                        if (index >= 0) records.splice(index, 1);
                      }
                      const rebuilt = buildLedger(records);
                      existingLedger = rebuilt;
                      apply();
                    } catch (error) {
                      operationError = error;
                      try {
                        tx.abort();
                      } catch {
                      }
                      finish(false, error);
                    }
                  };
                } catch (error) {
                  operationError = error;
                  try {
                    tx.abort();
                  } catch {
                  }
                  finish(false, error);
                }
              }
            };
            if (ledgerReq) {
              ledgerReq.onerror = (event) => {
                operationError = event?.target?.error || ledgerReq.error;
                try {
                  tx.abort();
                } catch {
                }
                finish(false, operationError);
              };
              ledgerReq.onsuccess = () => {
                try {
                  readLedger(ledgerReq.result);
                } catch (error) {
                  operationError = error;
                  try {
                    tx.abort();
                  } catch {
                  }
                  finish(false, error);
                }
              };
            } else readLedger(null);
          } catch (error) {
            operationError = error;
            if (tx)
              try {
                tx.abort();
              } catch {
              }
            finish(false, error);
          }
        });
        const first = await runBatch(false, reconcile);
        if (appMode && first.quota && !signal?.aborted && isValid())
          return (await runBatch(true)).ok;
        return first.ok;
      }
    };
    localStamp = {
      get() {
        try {
          return Number(localStorage.getItem(CLEANUP_STAMP_KEY)) || 0;
        } catch {
          return 0;
        }
      },
      set(value) {
        try {
          localStorage.setItem(CLEANUP_STAMP_KEY, String(value));
        } catch {
        }
      }
    };
  }
});

// services/live-fresh.js
function normalizeLiveId(id) {
  return String(id || "").replace(/-/g, "").toUpperCase().trim();
}
function liveFetchInit(kind, iidxId, now = Date.now()) {
  const fresh = (freshUntil.get(`${kind}:${normalizeLiveId(iidxId)}`) || 0) > now;
  return { suffix: fresh ? "?fresh=1" : "", cache: fresh ? "no-store" : "no-cache" };
}
var freshUntil;
var init_live_fresh = __esm({
  "services/live-fresh.js"() {
    freshUntil = /* @__PURE__ */ new Map();
  }
});

// services/loaders.js
var SP_FALLBACK_TIER_URL3, MUSIC_RANKING_URLS, RECS_PHYS_MANIFEST_SHA256, RECS_PHYS_V4_MANIFEST_SHA256, RECS_PHYS_ACTIVE_DP_VERSION, SP_PHYS_AXES, SP_PHYS_VERSIONS, SP_PHYS_UNITS, RECS_PHYS_AXES, RECS_PHYS_VERSIONS, RECS_PHYS_V3_AXES, RECS_PHYS_V3_VERSIONS, RECS_PHYS_V3_UNITS, RECS_PHYS_V4_VERSIONS, RECS_PHYS_V4_CONFIG, RECS_PHYS_UNITS, RECS_PHYS_EXPECTED_CONTRACT, RECS_PHYS_USER_VERSIONS;
var init_loaders = __esm({
  "services/loaders.js"() {
    init_config2();
    init_live_fresh();
    init_asset_cache();
    init_helpers();
    SP_FALLBACK_TIER_URL3 = DATA_CDN_URL + "data/sp-fallback-tier.json";
    MUSIC_RANKING_URLS = Object.freeze(Object.fromEntries(["DP", "SP", "ALL"].flatMap((mode) => ["day", "week", "month"].map((period) => [mode + ":" + period, DATA_CDN_URL + `data/music-ranking-${mode.toLowerCase()}-${period}.json`]))));
    for (const url of Object.values(MUSIC_RANKING_URLS)) CACHE_URLS.add(url);
    RECS_PHYS_MANIFEST_SHA256 = "6449b622c6d5fa19869ec4bb77fc342a96b2b96db2e614c7d55f708034aac1ee";
    RECS_PHYS_V4_MANIFEST_SHA256 = "ad2fbcda73c9524a2120b1154749ddc504251e46837f96ce25111b5a383a94b5";
    RECS_PHYS_ACTIVE_DP_VERSION = /^[a-f0-9]{64}$/.test(RECS_PHYS_V4_MANIFEST_SHA256 || "") ? "v4" : "v2";
    SP_PHYS_AXES = Object.freeze(["NOTES", "CHORD", "PEAK", "CHARGE", "SCRATCH", "PHRASE", "JACK", "TRILL", "RAND", "STAIR_UP", "STAIR_DN", "K1", "K2", "K3", "K4", "K5", "K6", "K7", "DOUBLE_STAIR"]);
    SP_PHYS_VERSIONS = Object.freeze({ model_version: "phys-line-sp-v1", line_version: "phys-line-sp-v1", mean_version: "mean-os-pattern-span-sp-v1", q_version: "q-samehand-2s-v1", time_axis_version: "ta-20261004" });
    SP_PHYS_UNITS = Object.freeze(Object.fromEntries(SP_PHYS_AXES.map((axis) => [axis, "notes/s/side"])));
    RECS_PHYS_AXES = Object.freeze([
      "NOTES",
      "CHORD",
      "PEAK",
      "CHARGE",
      "SCRATCH",
      "PHRASE",
      "JACK",
      "TRILL",
      "RAND",
      "STAIR_UP_L",
      "STAIR_UP_R",
      "STAIR_DN_L",
      "STAIR_DN_R",
      "K1_L",
      "K1_R",
      "K2_L",
      "K2_R",
      "K3_L",
      "K3_R",
      "K4_L",
      "K4_R",
      "K5_L",
      "K5_R",
      "K6_L",
      "K6_R",
      "K7_L",
      "K7_R",
      "DOUBLE_STAIR_L",
      "DOUBLE_STAIR_R",
      "KEIMA_L",
      "KEIMA_R",
      "HSTAIR_ONEHAND",
      "HSTAIR_SYNC",
      "HSTAIR_SAMESHAPE",
      "HSTAIR_DIFFSHAPE"
    ]);
    RECS_PHYS_VERSIONS = Object.freeze({ model_version: "phys-line-v2", q_version: "q-samehand-2s-v1", time_axis_version: "ta-20261004" });
    RECS_PHYS_V3_AXES = Object.freeze([...RECS_PHYS_AXES, "HSTAIR_ONEHAND_L", "HSTAIR_ONEHAND_R"]);
    RECS_PHYS_V3_VERSIONS = Object.freeze({
      model_version: "phys-line-v3",
      line_version: "phys-line-v3",
      mean_version: "mean-os-pattern-span-v3",
      q_version: "q-samehand-2s-v1",
      time_axis_version: "ta-20261004"
    });
    RECS_PHYS_V3_UNITS = Object.freeze(Object.fromEntries(RECS_PHYS_V3_AXES.map((axis) => [
      axis,
      ["HSTAIR_SYNC", "HSTAIR_SAMESHAPE", "HSTAIR_DIFFSHAPE"].includes(axis) ? "notes/s/both-hands" : "notes/s/hand"
    ])));
    RECS_PHYS_V4_VERSIONS = Object.freeze({
      model_version: "phys-line-v4",
      line_version: "phys-line-v4",
      mean_version: "mean-os-pattern-span-v4",
      q_version: "q-samehand-2s-v1",
      time_axis_version: "ta-20261004"
    });
    RECS_PHYS_V4_CONFIG = {
      style: "DP",
      axes: RECS_PHYS_V3_AXES,
      versions: RECS_PHYS_V4_VERSIONS,
      units: RECS_PHYS_V3_UNITS,
      sha: RECS_PHYS_V4_MANIFEST_SHA256,
      model: "phys-line-v4",
      prefix: "recs-phys-phys-line-v4",
      userPath: "phys/user",
      unavailable: /^[a-f0-9]{64}$/.test(RECS_PHYS_V4_MANIFEST_SHA256 || "") ? null : "manifest_unconfigured"
    };
    RECS_PHYS_UNITS = Object.freeze(Object.fromEntries(RECS_PHYS_AXES.map((axis) => [
      axis,
      ["HSTAIR_SYNC", "HSTAIR_SAMESHAPE", "HSTAIR_DIFFSHAPE"].includes(axis) ? "notes/s/both-hands" : "notes/s/hand"
    ])));
    RECS_PHYS_EXPECTED_CONTRACT = Object.freeze({
      schema_version: "recs-phys/1",
      axes: RECS_PHYS_AXES,
      units: RECS_PHYS_UNITS,
      versions: RECS_PHYS_VERSIONS,
      source_manifest_sha256: RECS_PHYS_MANIFEST_SHA256
    });
    RECS_PHYS_USER_VERSIONS = Object.freeze({
      ...RECS_PHYS_VERSIONS,
      line_version: "phys-line-v2",
      mean_version: "mean-os-pattern-span-v2"
    });
  }
});

// legacy/shared/variants.js
function isVariantInfTextageId(id) {
  return !!id && VARIANT_INF_TEXTAGE_IDS.has(id);
}
function identityNorm(value, normFn) {
  return (normFn || identityDefaultNorm)(value);
}
function identityEntry(title, normFn) {
  var fn = normFn || identityDefaultNorm;
  var index = identityTitleCache.get(fn);
  if (!index) {
    index = /* @__PURE__ */ new Map();
    VARIANT_IDENTITY.forEach(function(v) {
      var key2 = fn(v.title);
      if (key2 === key2 && !index.has(key2)) index.set(key2, v);
    });
    identityTitleCache.set(fn, index);
  }
  return index.get(fn(title));
}
function ordinaryChartId(title, candidates, normFn) {
  if (!candidates) return null;
  var fn = normFn || identityDefaultNorm;
  var byNorm = identityCandidateCache.get(candidates);
  if (!byNorm) {
    byNorm = /* @__PURE__ */ new WeakMap();
    identityCandidateCache.set(candidates, byNorm);
  }
  var index = byNorm.get(fn);
  if (!index) {
    index = { titles: /* @__PURE__ */ new Map(), untitled: [] };
    Object.keys(candidates).forEach(function(id) {
      var c = candidates[id];
      if (c == null || c === false) return;
      if (!c.title) {
        index.untitled.push(id);
        return;
      }
      var key2 = fn(String(c.title).replace(/<[^>]*>/g, ""));
      if (key2 !== key2) return;
      var ids2 = index.titles.get(key2);
      if (!ids2) {
        ids2 = [];
        index.titles.set(key2, ids2);
      }
      ids2.push(id);
    });
    byNorm.set(fn, index);
  }
  var ids = index.titles.get(fn(title)) || [];
  return ids.length + index.untitled.length === 1 ? ids.length ? ids[0] : index.untitled[0] : null;
}
function resolveChartId(row, candidates, normFn, context) {
  row = row || {};
  context = context || {};
  var title = row.title || row.name || "";
  var entry = identityEntry(title, normFn);
  var fields = ["textageId", "__textageSongId", "textageSongId", "textage_song_id", "_sid"];
  var explicit = fields.map(function(k) {
    return row[k];
  }).filter(function(id2) {
    return id2 != null && id2 !== "";
  });
  if (explicit.length) {
    explicit = explicit.map(function(id2) {
      return id2 === "@inf" && entry ? entry.inf : id2;
    });
    var id = explicit[0];
    if (id === "@inf") return null;
    if (explicit.some(function(x) {
      return x !== id;
    })) return null;
    if (entry && id !== entry.ac && id !== entry.inf) return null;
    var owner = VARIANT_IDENTITY.filter(function(v) {
      return v.ac === id || v.inf === id;
    })[0];
    if (owner && entry !== owner && title) return null;
    if (candidates && (!Object.prototype.hasOwnProperty.call(candidates, id) || candidates[id] == null || candidates[id] === false)) return null;
    var candidate = candidates && candidates[id];
    if (candidate && candidate.title && title && identityNorm(String(candidate.title).replace(/<[^>]*>/g, ""), normFn) !== identityNorm(title, normFn)) return null;
    return id;
  }
  if (!entry) {
    return ordinaryChartId(title, candidates, normFn);
  }
  var version = row.played_version != null ? row.played_version : row.__playedVersion;
  if (row.played_version != null && row.__playedVersion != null && row.played_version !== row.__playedVersion) return null;
  if (version === -10) return null;
  var source = version === 0 ? "INF" : typeof version === "number" && Number.isFinite(version) && version > 0 ? "AC" : context.source;
  var want = source === "INF" ? entry.inf : source === "AC" ? entry.ac : null;
  if (!want) return null;
  return !candidates || Object.prototype.hasOwnProperty.call(candidates, want) && candidates[want] != null && candidates[want] !== false ? want : null;
}
function variantChartKey(title, diff, textageId, normFn) {
  var entry = identityEntry(title, normFn);
  var key2 = identityNorm(title, normFn) + "|" + diff;
  if (!entry) return key2;
  if (textageId === entry.inf) return key2.replace(/\|@inf$/, "") + "|@inf";
  return textageId === entry.ac && !/@inf$/.test(diff || "") ? key2 : null;
}
function ratingKeyOf(row, normFn, context) {
  row = row || {};
  var title = row.title || row.name;
  if (!title || !row.diff || /@inf$/.test(row.diff)) return null;
  var entry = identityEntry(title, normFn);
  var id = resolveChartId(row, entry ? Object.fromEntries([[entry.ac, true], [entry.inf, true]]) : null, normFn, context);
  if (VARIANT_IDENTITY.some(function(v) {
    return v.inf === id;
  })) return null;
  if (entry && id !== entry.ac) return null;
  return identityNorm(title, normFn) + "|" + row.diff;
}
var VARIANT_AC_TEXTAGE_IDS, VARIANT_INF_TEXTAGE_IDS, VARIANT_IDENTITY, identityDefaultNorm, identityTitleCache, identityCandidateCache;
var init_variants = __esm({
  "legacy/shared/variants.js"() {
    VARIANT_AC_TEXTAGE_IDS = /* @__PURE__ */ new Set([
      "lamour31",
      "vjarmy26",
      "max_300",
      "advanc32",
      "parasv31",
      "dproar30",
      "mdrugd25",
      "tpolak30",
      "_mdatn24",
      "nwcasl26"
    ]);
    VARIANT_INF_TEXTAGE_IDS = /* @__PURE__ */ new Set([
      "lamour",
      "vjarmy",
      "max300",
      "advance",
      "parasurv",
      "deeproar",
      "mdrugada",
      "tspola_k",
      "_mdatenc",
      "nwcastle"
    ]);
    VARIANT_IDENTITY = [
      { "title": "L'amour et la libert\xE9", "ac": "lamour31", "inf": "lamour" },
      { "title": "VJ ARMY", "ac": "vjarmy26", "inf": "vjarmy" },
      { "title": "MAX 300", "ac": "max_300", "inf": "max300" },
      { "title": "ADVANCE", "ac": "advanc32", "inf": "advance" },
      { "title": "PARANOIA survivor MAX", "ac": "parasv31", "inf": "parasurv" },
      { "title": "DEEP ROAR", "ac": "dproar30", "inf": "deeproar" },
      { "title": "madrugada", "ac": "mdrugd25", "inf": "mdrugada" },
      { "title": "THE SHINING POLARIS (kors k mix)", "ac": "tpolak30", "inf": "tspola_k" },
      { "title": "\u30DF\u30C3\u30C9\u30CA\u30A4\u30C8\u5815\u5929\u4F7F", "ac": "_mdatn24", "inf": "_mdatenc" },
      { "title": "New Castle Legions", "ac": "nwcasl26", "inf": "nwcastle" }
    ];
    identityDefaultNorm = function(s) {
      return String(s || "").toLowerCase();
    };
    identityTitleCache = /* @__PURE__ */ new WeakMap();
    identityCandidateCache = /* @__PURE__ */ new WeakMap();
  }
});

// services/router.js
var init_router = __esm({
  "services/router.js"() {
  }
});

// services/remote-entry.js
var init_remote_entry = __esm({
  "services/remote-entry.js"() {
    init_router();
    init_config2();
    init_user_profile();
    init_asset_cache();
  }
});

// services/auth.js
var init_auth = __esm({
  "services/auth.js"() {
    init_config2();
    init_user_profile();
    init_remote_entry();
    init_live_fresh();
    init_config2();
    init_asset_cache();
  }
});

// services/arrange.js
async function fetchChartArrange(fetchImpl, iidxId, options = {}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), ARRANGE_TIMEOUT_MS);
  try {
    const init = liveFetchInit("arrange", iidxId);
    const userId = String(iidxId).replace(/-/g, "").trim();
    const url = chartArrangeUrl(iidxId);
    if (init.cache === "no-store") {
      supersedeAssetCandidates({ userId });
      const res = await fetchImpl(url + init.suffix, {
        cache: init.cache,
        signal: controller.signal
      });
      if (res?.status === 404) return [];
      if (!res || res.ok === false) {
        throw new Error(`\uBC30\uCE58 \uBAA9\uB85D HTTP \uC2E4\uD328${res?.status === void 0 ? "" : ` (${res.status})`}`);
      }
      const data = await res.json();
      if (!data || !Array.isArray(data.rows))
        throw new Error("\uBC30\uCE58 \uBAA9\uB85D \uC751\uB2F5\uC758 rows\uAC00 \uBC30\uC5F4\uC774 \uC544\uB2D8");
      return data.rows;
    }
    const fetchWithTimeout = (requestUrl) => fetchImpl(requestUrl, {
      cache: init.cache,
      signal: controller.signal
    });
    const cacheOptions = {
      fetchImpl: fetchWithTimeout,
      userId,
      validate: (data) => {
        if (!data || !Array.isArray(data.rows))
          throw new Error("\uBC30\uCE58 \uBAA9\uB85D \uC751\uB2F5\uC758 rows\uAC00 \uBC30\uC5F4\uC774 \uC544\uB2D8");
      },
      error: (status) => {
        const error = new Error(`\uBC30\uCE58 \uBAA9\uB85D HTTP \uC2E4\uD328 (${status})`);
        error.status = status;
        return error;
      },
      onSource: options.onSource,
      visitId: options.visitId
    };
    if (options.store) cacheOptions.store = options.store;
    try {
      const data = await cachedFetchJson(url, cacheOptions);
      return data.rows;
    } catch (error) {
      if (error?.status === 404) return [];
      throw error;
    }
  } finally {
    clearTimeout(timeoutId);
  }
}
function loadArrangeShared(fetchImpl, iidxId, { visitId, onSource } = {}) {
  if (liveFetchInit("arrange", iidxId).cache === "no-store") {
    return fetchChartArrange(fetchImpl, iidxId, { visitId, onSource });
  }
  const key2 = String(iidxId).replace(/-/g, "").trim().toUpperCase();
  let entry = sharedArrange.get(key2);
  const isFirst = !entry;
  if (!entry) {
    entry = { promise: null, source: null };
    const current2 = entry;
    entry.promise = fetchChartArrange(fetchImpl, iidxId, {
      visitId,
      onSource: (event) => {
        current2.source = event;
      }
    });
    sharedArrange.set(key2, entry);
    entry.promise.then(() => {
      if (sharedArrange.get(key2) === current2) sharedArrange.delete(key2);
    }, () => {
      if (sharedArrange.get(key2) === current2) sharedArrange.delete(key2);
    });
  }
  const current = entry;
  return entry.promise.then((rows) => {
    if (current.source && typeof onSource === "function") {
      onSource({ source: current.source.source, visitId: isFirst ? current.source.visitId : visitId ?? null });
    }
    return rows;
  });
}
var sharedArrange;
var init_arrange = __esm({
  "services/arrange.js"() {
    init_config2();
    init_live_fresh();
    init_auth();
    init_asset_cache();
    sharedArrange = /* @__PURE__ */ new Map();
  }
});

// shared/arrange.js
function overlayArrangeRows(rows, arrangeList, playStyle) {
  if (!Array.isArray(rows)) return rows;
  const map = /* @__PURE__ */ new Map();
  if (Array.isArray(arrangeList)) {
    for (const a of arrangeList) {
      if (a && a.play_style === playStyle) map.set(a.song_id + "|" + a.diff, a.arrange);
    }
  }
  return rows.map((r) => {
    if (!r || typeof r !== "object" || r.song_id == null) return r;
    const key2 = r.song_id + "|" + r.diff;
    if (map.has(key2)) return { ...r, arrange: map.get(key2) };
    if ("arrange" in r) {
      const { arrange, ...rest } = r;
      return rest;
    }
    return r;
  });
}
function arrangeSig(arrangeList) {
  if (!Array.isArray(arrangeList) || arrangeList.length === 0) return "0";
  const joined = arrangeList.map((a) => `${a.play_style}:${a.song_id}:${a.diff}=${a.arrange}`).sort().join(",");
  let hash = 2166136261;
  for (let i = 0; i < joined.length; i += 1) {
    hash ^= joined.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  return `${arrangeList.length}-${hash.toString(16).padStart(8, "0")}`;
}
function overlayProfileArrange(profile, arrangeList, sig) {
  if (!profile || typeof profile !== "object") return profile;
  return {
    ...profile,
    dp: overlayArrangeRows(profile.dp, arrangeList, 1),
    sp: overlayArrangeRows(profile.sp, arrangeList, 0),
    _arrangeSig: sig === void 0 ? arrangeSig(arrangeList) : sig
  };
}
var init_arrange2 = __esm({
  "shared/arrange.js"() {
  }
});

// services/user-hist.js
function asError(reason) {
  return reason instanceof Error ? reason : new Error(String(reason));
}
function sha256Fallback(buffer) {
  const src = new Uint8Array(buffer);
  const bitLen = src.length * 8;
  const total = Math.ceil((src.length + 9) / 64) * 64;
  const msg = new Uint8Array(total);
  msg.set(src);
  msg[src.length] = 128;
  const view = new DataView(msg.buffer);
  view.setUint32(total - 8, Math.floor(bitLen / 4294967296));
  view.setUint32(total - 4, bitLen >>> 0);
  const h = new Uint32Array([1779033703, 3144134277, 1013904242, 2773480762, 1359893119, 2600822924, 528734635, 1541459225]);
  const w = new Uint32Array(64);
  const rotr = (x, n) => x >>> n | x << 32 - n;
  for (let off = 0; off < total; off += 64) {
    for (let i = 0; i < 16; i += 1) w[i] = view.getUint32(off + i * 4);
    for (let i = 16; i < 64; i += 1) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ w[i - 15] >>> 3;
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ w[i - 2] >>> 10;
      w[i] = w[i - 16] + s0 + w[i - 7] + s1 >>> 0;
    }
    let [a, b, c, d, e, f, g, k] = h;
    for (let i = 0; i < 64; i += 1) {
      const t1 = k + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + (e & f ^ ~e & g) + SHA256_K[i] + w[i] >>> 0;
      const t2 = (rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + (a & b ^ a & c ^ b & c) >>> 0;
      k = g;
      g = f;
      f = e;
      e = d + t1 >>> 0;
      d = c;
      c = b;
      b = a;
      a = t1 + t2 >>> 0;
    }
    h[0] += a;
    h[1] += b;
    h[2] += c;
    h[3] += d;
    h[4] += e;
    h[5] += f;
    h[6] += g;
    h[7] += k;
  }
  return Array.from(h, (x) => x.toString(16).padStart(8, "0")).join("");
}
async function sha256HexOfBuffer(buffer, subtle = globalThis.crypto?.subtle) {
  if (!subtle || typeof subtle.digest !== "function") return sha256Fallback(buffer);
  const digest = await subtle.digest("SHA-256", buffer);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
function createUserHistRequest(fetchImpl, iidxId, { preferFresh = false, store, onSource } = {}) {
  const url = DATA_CDN_URL + "hist/" + encodeURIComponent(iidxId) + ".json" + (preferFresh ? "?fresh=1" : "");
  async function attempt() {
    if (preferFresh) await Promise.resolve();
    const controller = new AbortController();
    let timedOut = false;
    const timeoutId = preferFresh ? setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, USER_DATA_TIMEOUT_MS) : null;
    try {
      if (!preferFresh) {
        try {
          const timedFetch = async (requestUrl, options = {}) => {
            let lastError;
            for (let retry = 0; retry < 2; retry += 1) {
              const requestController = new AbortController();
              let requestTimedOut = false;
              let fetching = true;
              const requestTimeout = setTimeout(() => {
                requestTimedOut = true;
                requestController.abort();
              }, USER_DATA_TIMEOUT_MS);
              try {
                const response2 = await fetchImpl(requestUrl, {
                  ...options,
                  cache: "no-cache",
                  signal: requestController.signal
                });
                if (!response2 || response2.status === 304 || response2.ok === false) {
                  clearTimeout(requestTimeout);
                  return response2;
                }
                fetching = false;
                const body = typeof response2.text === "function" ? await response2.text() : JSON.stringify(await response2.json());
                clearTimeout(requestTimeout);
                return {
                  ...response2,
                  ok: response2.ok,
                  status: response2.status,
                  headers: response2.headers,
                  text: async () => body
                };
              } catch (reason) {
                clearTimeout(requestTimeout);
                lastError = asError(reason);
                if (requestTimedOut) lastError.histTimeout = true;
                const retryable = requestTimedOut || fetching && lastError.name !== "SyntaxError" || !fetching && lastError instanceof TypeError;
                if (retry === 0 && retryable) continue;
                throw lastError;
              }
            }
            throw lastError || new Error("\uC720\uC800 \uD788\uC2A4\uD1A0\uB9AC \uC870\uD68C \uC2E4\uD328");
          };
          const rows2 = await cachedFetchJson(url, {
            fetchImpl: timedFetch,
            userId: iidxId,
            ...store ? { store } : {},
            validate(value) {
              if (!Array.isArray(value)) throw new Error("\uC751\uB2F5 \uBCF8\uBB38\uC774 \uBC30\uC5F4\uC774 \uC544\uB2D8");
            },
            onSource,
            error(status) {
              const error = new Error(`HTTP \uC751\uB2F5 \uC2E4\uD328${status === void 0 ? "" : ` (${status})`}`);
              if (typeof status === "number") error.status = status;
              return error;
            }
          });
          return { status: "ok", rows: rows2 };
        } catch (error) {
          if (error?.status === 404) return { status: "notfound" };
          return {
            status: "error",
            error: asError(error),
            ...error?.histTimeout ? { reason: "timeout", timeoutMs: USER_DATA_TIMEOUT_MS } : {}
          };
        }
      }
      let response;
      try {
        response = await fetchImpl(url, { cache: preferFresh ? "no-store" : "no-cache", signal: controller.signal });
      } catch (error) {
        return { status: "retryable", error: asError(error), timedOut };
      }
      if (!response || response.ok === false) {
        if (response?.status === 404) return { status: "notfound" };
        const statusStr = response?.status === void 0 ? "" : ` (${response.status})`;
        return { status: "error", error: new Error(`HTTP \uC751\uB2F5 \uC2E4\uD328${statusStr}`) };
      }
      let rows;
      let histRevision;
      try {
        if (preferFresh) {
          const bytes2 = await response.arrayBuffer();
          histRevision = await sha256HexOfBuffer(bytes2);
          rows = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes2));
        } else {
          rows = await response.json();
        }
      } catch (error) {
        const normalizedError = asError(error);
        if (timedOut || normalizedError instanceof TypeError) {
          return { status: "retryable", error: normalizedError, timedOut };
        }
        return { status: "error", error: normalizedError };
      }
      if (!Array.isArray(rows)) return { status: "error", error: new Error("\uC751\uB2F5 \uBCF8\uBB38\uC774 \uBC30\uC5F4\uC774 \uC544\uB2D8") };
      return { status: "ok", rows, ...preferFresh ? { histRevision } : {} };
    } finally {
      if (timeoutId !== null) clearTimeout(timeoutId);
    }
  }
  return (async () => {
    const first = await attempt();
    if (first.status !== "retryable") return first;
    const second = await attempt();
    if (second.status !== "retryable") return second;
    return {
      status: "error",
      error: second.error,
      ...second.timedOut ? { reason: "timeout", timeoutMs: USER_DATA_TIMEOUT_MS } : {}
    };
  })();
}
function createUserHistLoader(fetchImpl = globalThis.fetch, { store } = {}) {
  const cache = /* @__PURE__ */ new Map();
  const inFlight = /* @__PURE__ */ new Map();
  const generations2 = /* @__PURE__ */ new Map();
  function cacheKey(iidxId, { preserveCase = false } = {}) {
    return preserveCase ? String(iidxId || "").replace(/-/g, "").trim() : normalizeId(iidxId);
  }
  function invalidate(iidxId, options) {
    const key2 = cacheKey(iidxId, options);
    if (!key2) return;
    cache.delete(key2);
    inFlight.delete(key2);
    generations2.set(key2, (generations2.get(key2) || 0) + 1);
  }
  let assetEpoch = 0;
  function resetAssetState() {
    assetEpoch += 1;
    cache.clear();
    inFlight.clear();
    generations2.clear();
  }
  async function load2(iidxId, { preserveCase = false, preferFresh = false, onSource } = {}) {
    const normalized = cacheKey(iidxId, { preserveCase });
    if (normalized === "") {
      return { status: "invalid" };
    }
    if (!preferFresh && cache.has(normalized) && (!onSource || getActiveAssetVisit() == null)) {
      return cache.get(normalized);
    }
    if (!preferFresh && inFlight.has(normalized) && !onSource) {
      return inFlight.get(normalized);
    }
    if (preferFresh) supersedeAssetCandidates({ userId: normalized });
    const generation2 = (generations2.get(normalized) || 0) + (preferFresh ? 1 : 0);
    if (preferFresh) generations2.set(normalized, generation2);
    const epoch = assetEpoch;
    let promise;
    promise = (async () => {
      try {
        const result = await createUserHistRequest(fetchImpl, normalized, { preferFresh, store, onSource });
        if ((result.status === "ok" || result.status === "notfound") && epoch === assetEpoch && generation2 === (generations2.get(normalized) || 0)) {
          cache.set(normalized, result);
        } else if (result.status === "error") {
          if (result.reason === "timeout") {
            console.warn("[v3 user-hist] \uC720\uC800 \uD788\uC2A4\uD1A0\uB9AC \uC870\uD68C \uC2E4\uD328:", result.error, {
              reason: result.reason,
              timeoutMs: result.timeoutMs
            });
          } else {
            console.warn("[v3 user-hist] \uC720\uC800 \uD788\uC2A4\uD1A0\uB9AC \uC870\uD68C \uC2E4\uD328:", result.error);
          }
        }
        return result;
      } catch (reason) {
        const error = asError(reason);
        console.warn("[v3 user-hist] \uC608\uC0C1 \uC678 \uC5D0\uB7EC:", error);
        return { status: "error", error };
      }
    })();
    inFlight.set(normalized, promise);
    try {
      return await promise;
    } finally {
      if (epoch === assetEpoch && inFlight.get(normalized) === promise) inFlight.delete(normalized);
    }
  }
  return { load: load2, invalidate, resetAssetState };
}
function invalidateUserHist(iidxId, options) {
  return defaultLoader.invalidate(iidxId, options);
}
var SHA256_K, defaultLoader;
var init_user_hist = __esm({
  "services/user-hist.js"() {
    init_config2();
    init_user_profile();
    init_asset_cache();
    SHA256_K = new Uint32Array([
      1116352408,
      1899447441,
      3049323471,
      3921009573,
      961987163,
      1508970993,
      2453635748,
      2870763221,
      3624381080,
      310598401,
      607225278,
      1426881987,
      1925078388,
      2162078206,
      2614888103,
      3248222580,
      3835390401,
      4022224774,
      264347078,
      604807628,
      770255983,
      1249150122,
      1555081692,
      1996064986,
      2554220882,
      2821834349,
      2952996808,
      3210313671,
      3336571891,
      3584528711,
      113926993,
      338241895,
      666307205,
      773529912,
      1294757372,
      1396182291,
      1695183700,
      1986661051,
      2177026350,
      2456956037,
      2730485921,
      2820302411,
      3259730800,
      3345764771,
      3516065817,
      3600352804,
      4094571909,
      275423344,
      430227734,
      506948616,
      659060556,
      883997877,
      958139571,
      1322822218,
      1537002063,
      1747873779,
      1955562222,
      2024104815,
      2227730452,
      2361852424,
      2428436474,
      2756734187,
      3204031479,
      3329325298
    ]);
    defaultLoader = createUserHistLoader();
  }
});

// legacy/shared/dbr-history.js
var DBR_HISTORY_COLS;
var init_dbr_history = __esm({
  "legacy/shared/dbr-history.js"() {
    DBR_HISTORY_COLS = Object.freeze([
      "song_id",
      "diff",
      "lamp",
      "ex_score",
      "played_version",
      "date",
      "date_kst",
      "play_style",
      "bp",
      "note_count",
      "score_id"
    ]);
  }
});

// services/recent-data.js
var HIST_I;
var init_recent_data = __esm({
  "services/recent-data.js"() {
    init_dbr_history();
    HIST_I = {
      song_id: 0,
      diff: 1,
      lamp: 2,
      ex_score: 3,
      played_version: 4,
      date: 5,
      date_kst: 6,
      play_style: 7,
      bp: 8,
      note_count: 9
    };
  }
});

// services/remote-recent.js
function validRow(row) {
  return Array.isArray(row) && row.length === 10 && row[HIST_I.played_version] === 0 && (row[HIST_I.play_style] === 0 || row[HIST_I.play_style] === 1) && row[HIST_I.ex_score] > 0 && Number.isFinite(row[HIST_I.lamp]) && Number.isFinite(row[HIST_I.ex_score]) && Number.isFinite(row[HIST_I.diff]) && typeof row[HIST_I.date] === "string" && typeof row[HIST_I.date_kst] === "string" && row[HIST_I.song_id] !== void 0 && row[HIST_I.song_id] !== null;
}
function key(row) {
  return `${String(row[HIST_I.song_id])}|${row[HIST_I.diff]}|${row[HIST_I.played_version]}|${row[HIST_I.play_style]}`;
}
function createIidxRemoteRecent(iidxId, mappedRows, r2Profile, nowIso = (/* @__PURE__ */ new Date()).toISOString()) {
  const owner = normalizeId(iidxId);
  const r2Owner = normalizeId(r2Profile?.user?.iidx_id);
  const ownsProfile = owner !== "" && r2Owner === owner;
  const dateKst = new Date(Date.parse(nowIso) + 9 * 60 * 60 * 1e3).toISOString().slice(0, 10);
  const baseline = /* @__PURE__ */ new Map();
  if (ownsProfile) {
    for (const [style, rows2] of [[1, r2Profile?.dp], [0, r2Profile?.sp]]) {
      for (const row of Array.isArray(rows2) ? rows2 : []) {
        if (!row || (row.played_version ?? 0) !== 0) continue;
        const rowKey = `${String(row.song_id)}|${row.diff}|0|${style}`;
        const previous = baseline.get(rowKey) || { lamp: -Infinity, ex: -Infinity };
        baseline.set(rowKey, {
          lamp: Number.isFinite(row.lamp) ? Math.max(previous.lamp, row.lamp) : previous.lamp,
          ex: Number.isFinite(row.ex_score) ? Math.max(previous.ex, row.ex_score) : previous.ex
        });
      }
    }
  }
  const merged = /* @__PURE__ */ new Map();
  for (const row of Array.isArray(mappedRows) ? mappedRows : []) {
    if (row?.song_id == null || row.song_id === "" || !Number.isFinite(row.diff) || row.diff < 0 || row.diff > 4 || ![0, 1].includes(row.play_style) || !Number.isFinite(row.lamp) || !Number.isFinite(row.ex_score) || row.ex_score <= 0) continue;
    const rowKey = `${String(row.song_id)}|${row.diff}|0|${row.play_style}`;
    const old = baseline.get(rowKey) || { lamp: -Infinity, ex: -Infinity };
    const previous = merged.get(rowKey);
    merged.set(rowKey, {
      song_id: previous?.song_id ?? row.song_id,
      diff: row.diff,
      play_style: row.play_style,
      lamp: Math.max(old.lamp, row.lamp, previous?.lamp ?? -Infinity),
      ex_score: Math.max(old.ex, row.ex_score, previous?.ex_score ?? -Infinity),
      bp: row.bp ?? null,
      note_count: row.note_count ?? null
    });
  }
  const rows = [...merged.entries()].filter(([rowKey, row]) => {
    const old = baseline.get(rowKey) || { lamp: -Infinity, ex: -Infinity };
    return row.lamp > old.lamp || row.ex_score > old.ex;
  }).map(([, row]) => [
    row.song_id,
    row.diff,
    row.lamp,
    row.ex_score,
    0,
    nowIso,
    dateKst,
    row.play_style,
    row.bp,
    row.note_count
  ]);
  return {
    iidx_id: owner,
    date_kst: dateKst,
    cdn_revision: ownsProfile && r2Profile._v != null ? String(r2Profile._v) : null,
    rows
  };
}
function mergeRemoteRecent(cdnRows, envelope, histOwnerId, { remote = false } = {}) {
  if (!remote || !envelope || !Array.isArray(envelope.rows) || normalizeId(envelope.iidx_id) !== normalizeId(histOwnerId)) return cdnRows;
  const synthetic = /* @__PURE__ */ new Map();
  for (const row of envelope.rows) {
    if (!validRow(row)) continue;
    const rowKey = key(row);
    const existing = synthetic.get(rowKey);
    if (!existing) synthetic.set(rowKey, row.slice());
    else {
      existing[HIST_I.lamp] = Math.max(existing[HIST_I.lamp], row[HIST_I.lamp]);
      existing[HIST_I.ex_score] = Math.max(existing[HIST_I.ex_score], row[HIST_I.ex_score]);
      for (let i = 0; i < row.length; i += 1) {
        if (i !== HIST_I.lamp && i !== HIST_I.ex_score) existing[i] = row[i];
      }
    }
  }
  const cdn = Array.isArray(cdnRows) ? cdnRows : [];
  const retained = [];
  for (const [rowKey, row] of synthetic) {
    const dominated = cdn.some((cdnRow) => Array.isArray(cdnRow) && key(cdnRow) === rowKey && cdnRow[HIST_I.lamp] >= row[HIST_I.lamp] && cdnRow[HIST_I.ex_score] >= row[HIST_I.ex_score]);
    if (!dominated) retained.push(row);
  }
  return [...cdn, ...retained];
}
var init_remote_recent = __esm({
  "services/remote-recent.js"() {
    init_recent_data();
    init_user_profile();
  }
});

// shared/arrange-code.js
var init_arrange_code = __esm({
  "shared/arrange-code.js"() {
    init_i18n();
    init_ui_lang();
  }
});

// services/service-status.js
function slotOf(diff, isSp) {
  const L = DIFF_TO_SLOT_LETTER[diff];
  return L ? (isSp ? "SP" : "DP") + L : null;
}
function buildNotInKeySet(status, normFn) {
  const set = /* @__PURE__ */ new Set();
  if (!status || typeof status !== "object") return set;
  for (const e of [...Array.isArray(status.notInAC) ? status.notInAC : [], ...Array.isArray(status.notInINF) ? status.notInINF : []]) {
    if (!e || !e.title || !e.diff) continue;
    const n = normFn(e.title);
    for (const token of String(e.diff).split(",")) {
      const s = token.trim().toUpperCase();
      if (s) set.add(n + "|" + s);
    }
  }
  return set;
}
function isNotIn(keySet, normFn, title, slot) {
  if (!keySet || keySet.size === 0 || !title || !slot) return false;
  return keySet.has(normFn(title) + "|" + String(slot).trim().toUpperCase());
}
var DIFF_TO_SLOT_LETTER, STATUS_TTL_MS;
var init_service_status = __esm({
  "services/service-status.js"() {
    init_config2();
    init_asset_cache();
    DIFF_TO_SLOT_LETTER = { BEGINNER: "B", NORMAL: "N", HYPER: "H", ANOTHER: "A", LEGGENDARIA: "L" };
    STATUS_TTL_MS = 5 * 60 * 1e3;
  }
});

// services/song-pipeline.js
function isInfVariantSong(userMask, row, normFn) {
  if (userMask !== 2) return false;
  const id = row?.textageSongId;
  if (id != null && String(id) !== "") {
    const textageId = String(id);
    return isVariantInfTextageId(textageId) || VARIANT_AC_TEXTAGE_IDS.has(textageId);
  }
  if (!row?.title) return false;
  const resolvedId = resolveChartId({ title: row.title }, null, normFn, { source: "INF" });
  return isVariantInfTextageId(resolvedId);
}
var init_song_pipeline = __esm({
  "services/song-pipeline.js"() {
    init_arrange_code();
    init_loaders();
    init_variants();
    init_service_status();
  }
});

// services/user-profile.js
function asError2(reason) {
  return reason instanceof Error ? reason : new Error(String(reason));
}
function normalizeId(id) {
  return String(id || "").replace(/-/g, "").toUpperCase();
}
function desktopRadar(radar) {
  if (!radar || typeof radar !== "object") return null;
  const value = (number) => typeof number === "number" && Number.isFinite(number) ? number : 0;
  const out = {
    NOTES: value(radar.notes),
    PEAK: value(radar.peak),
    CHARGE: value(radar.charge),
    CHORD: value(radar.chord),
    SCRATCH: value(radar.scratch),
    "SOF-LAN": value(radar.soft)
  };
  out.total = Number(Object.values(out).reduce((sum, number) => sum + number, 0).toFixed(2));
  return out;
}
function desktopChart(title, slot, cell, isSp) {
  const diff = IIDX_SLOTS[slot];
  const lamp = typeof cell.lamp === "string" ? cell.lamp : "NP";
  const base = {
    title,
    diff,
    slot,
    ...isSp ? { playStyle: "SP" } : {},
    lamp,
    lampNum: IIDX_LAMPS[lamp] ?? 0,
    exScore: Number.isFinite(cell.exScore) ? cell.exScore : 0,
    prevLamp: null,
    prevExScore: null,
    prevPlayedVersion: null,
    djLevel: cell.letter || null,
    prevDjLevel: null,
    gameLevel: Number.isFinite(cell.level) ? cell.level : null,
    level: null,
    zasaLevel: null,
    ereterLevel: null,
    pgreat: null,
    great: null,
    missCount: Number.isFinite(cell.missCount) && cell.missCount >= 0 ? cell.missCount : null,
    noteCount: Number.isFinite(cell.noteCount) && cell.noteCount > 0 ? cell.noteCount : null,
    unlocked: cell.unlocked ?? true,
    date: null,
    __songId: null,
    __playedVersion: 0,
    __textageSongId: null
  };
  if (isSp) {
    base.level = null;
  }
  return base;
}
function desktopRows(rows, resources = null) {
  const dp = [], sp = [];
  for (const row of rows) {
    if (!row || typeof row.title !== "string" || !row.charts || typeof row.charts !== "object") continue;
    for (const [slot, cell] of Object.entries(row.charts)) {
      if (!IIDX_SLOTS[slot] || !cell || typeof cell !== "object") continue;
      const chart = desktopChart(row.title, slot, cell, slot.startsWith("SP"));
      if (slot.startsWith("SP")) {
        sp.push(chart);
        continue;
      }
      dp.push(chart);
    }
  }
  if (resources) classifyDesktopDp(dp, resources);
  const norm = resources?.OhsorryNorm?.norm;
  const textageSongs = resources?.textage?.songs;
  if (typeof norm === "function" && textageSongs && typeof textageSongs === "object") {
    for (const chart of [...dp, ...sp]) {
      chart.__textageSongId = resolveChartId(
        { title: chart.title, diff: chart.diff },
        textageSongs,
        norm,
        { source: "INF" }
      ) ?? null;
    }
  }
  const dpIndexes = /* @__PURE__ */ new Set();
  const classifiedDp = dp.filter((chart) => {
    const key2 = `${typeof norm === "function" ? norm(chart.title) : normTitle(chart.title)}|${chart.diff}`;
    if (dpIndexes.has(key2)) return false;
    dpIndexes.add(key2);
    return true;
  });
  return { dp: classifiedDp, sp };
}
function classifyDesktopDp(charts, resources) {
  const norm = resources?.OhsorryNorm?.norm;
  if (typeof norm !== "function") return;
  const index = (items) => {
    const result = /* @__PURE__ */ new Map();
    for (const item of Array.isArray(items) ? items : []) {
      if (typeof item?.title !== "string" || typeof item?.diff !== "string") continue;
      const key2 = `${norm(item.title)}|${item.diff}`;
      if (!result.has(key2)) result.set(key2, item);
    }
    return result;
  };
  const ereter = index(resources.ereter?.charts);
  const ratings = index(resources.rating?.ratings);
  const zasa = index(resources.zasa);
  for (const chart of charts) {
    const isVariant = isInfVariantSong(2, { title: chart.title }, norm);
    const key2 = `${norm(chart.title)}|${chart.diff}`;
    const ereterRow = ereter.get(key2);
    const ratingRow = chart.gameLevel === 12 ? ratings.get(key2) : null;
    const zasaRow = zasa.get(key2);
    chart.ereterLevel = isVariant ? null : Number.isFinite(ereterRow?.level) ? ereterRow.level : null;
    chart.level = isVariant ? null : Number.isFinite(ratingRow?.zasaLevel) ? ratingRow.zasaLevel : null;
    const zasaMatchesGameLevel = !Number.isFinite(zasaRow?.gameLevel) || zasaRow.gameLevel === chart.gameLevel;
    chart.zasaLevel = isVariant ? null : zasaMatchesGameLevel && Number.isFinite(zasaRow?.level) ? zasaRow.level : Number.isFinite(ratingRow?.zasaLevel) ? ratingRow.zasaLevel : null;
    const textageSongs = resources.textage?.songs;
    const textageSongId = textageSongs && typeof textageSongs === "object" ? resolveChartId({ title: chart.title, diff: chart.diff }, textageSongs, norm, { source: "INF" }) : null;
    chart.__textageSongId = textageSongId ?? null;
  }
  charts.sort((a, b) => Number(b.level !== null || b.zasaLevel !== null || b.ereterLevel !== null) - Number(a.level !== null || a.zasaLevel !== null || a.ereterLevel !== null));
}
function desktopEnvelope(value, command, id) {
  if (!value || typeof value !== "object" || value.ok !== true || value.version !== 1 || !Number.isSafeInteger(value.generation) || !Number.isSafeInteger(value.revision))
    throw new Error(`IIDX ${command} \uC751\uB2F5\uC774 \uACC4\uC57D\uACFC \uB2E4\uB974\uB2E4`);
  if ((command === "snapshot" || command === "plays") && normalizeId(value.iidxId) !== id)
    throw new Error(`IIDX ${command} \uC751\uB2F5 \uACC4\uC815\uC774 \uC694\uCCAD\uACFC \uB2E4\uB974\uB2E4`);
  return value;
}
async function createDesktopStarResources(fetchImpl, resourceCache, {
  visitId,
  store,
  setTimeoutImpl = setTimeout,
  clearTimeoutImpl = clearTimeout
} = {}) {
  const pending = resourceCache.pendingStarLoads ??= /* @__PURE__ */ new Map();
  const visitKey = visitId === void 0 ? "__no_visit__" : `${typeof visitId}:${String(visitId)}`;
  if (pending.has(visitKey)) return pending.get(visitKey);
  const epoch = resourceCache.starEpoch ??= 0;
  const load2 = loadDesktopStarResourcesOnce(fetchImpl, resourceCache, {
    visitId,
    store,
    setTimeoutImpl,
    clearTimeoutImpl,
    epoch
  });
  pending.set(visitKey, load2);
  try {
    return await load2;
  } finally {
    if (pending.get(visitKey) === load2) pending.delete(visitKey);
  }
}
async function loadDesktopStarResourcesOnce(fetchImpl, resourceCache, {
  visitId,
  store,
  setTimeoutImpl,
  clearTimeoutImpl,
  epoch
}) {
  const win = globalThis.window;
  const scripts = [
    [NORM_TITLE_URL2, "OhsorryNorm"],
    [DATA_CDN_URL + "lib/OSR13.5%2B.js", "OSR135"],
    [DATA_CDN_URL + "lib/onlyOSR.js", "onlyOSR"],
    [DATA_CDN_URL + "lib/onlyOSRtoEreter.js", "onlyOSRtoEreter"],
    [DATA_CDN_URL + "lib/userRateStar.js", "userRateStar"],
    [DATA_CDN_URL + "lib/cpiStar.js", "cpiStar"],
    [DATA_CDN_URL + "lib/spSkillCpi.js", "spSkillCpi"]
  ];
  const options = { visitId, fetchImpl, ...store === void 0 ? {} : { store } };
  for (const [url, key2] of scripts) {
    if (key2 === "OhsorryNorm" && typeof win?.OhsorryNorm?.norm === "function") {
      win.OhsorryNorm.norm = wrapNormFunction(win.OhsorryNorm.norm);
    }
    let timer;
    const timeout = new Promise((_, reject) => {
      timer = setTimeoutImpl(() => reject(new Error(`${url} \uC694\uCCAD \uC2DC\uAC04 \uCD08\uACFC`)), CDN_TIMEOUT_MS);
    });
    try {
      const body = await Promise.race([cachedFetchText(url, options), timeout]);
      if (key2 === "OhsorryNorm" && typeof win?.OhsorryNorm?.norm === "function") {
        win.OhsorryNorm.norm = wrapNormFunction(win.OhsorryNorm.norm);
      }
      if (key2 === "OhsorryNorm" ? typeof win?.OhsorryNorm?.norm !== "function" : !win?.[key2]) {
        (0, eval)(body);
      }
      if (key2 === "OhsorryNorm" && typeof win?.OhsorryNorm?.norm === "function") {
        win.OhsorryNorm.norm = wrapNormFunction(win.OhsorryNorm.norm);
      }
    } catch {
    } finally {
      if (timer !== void 0) clearTimeoutImpl(timer);
    }
    if (!win?.[key2]) break;
  }
  const specs = [
    ["rating", RATING_DATA_URL],
    ["ereter", ERETER_DATA_URL],
    ["cpi", SP_CPI_URL2],
    ["zasa", ZASA_DATA_URL2],
    ["textage", TEXTAGE_META_URL2],
    ["status", SERVICE_STATUS_URL2]
  ];
  const values = await Promise.all(specs.map(async ([key2, url]) => {
    const previous = resourceCache.get(key2);
    let timer;
    const timeout = new Promise((_, reject) => {
      timer = setTimeoutImpl(() => reject(new Error(`${url} \uC694\uCCAD \uC2DC\uAC04 \uCD08\uACFC`)), CDN_TIMEOUT_MS);
    });
    try {
      const value = await Promise.race([cachedFetchJson(url, options), timeout]);
      if (resourceCache.starEpoch === epoch) resourceCache.set(key2, { value });
      return value;
    } catch {
      return previous?.value;
    } finally {
      if (timer !== void 0) clearTimeoutImpl(timer);
    }
  }));
  const [rating, ereter, cpi, zasa, textage, status] = values;
  const resources = {
    OhsorryNorm: win?.OhsorryNorm,
    onlyOSRtoEreter: win?.onlyOSRtoEreter,
    userRateStar: win?.userRateStar,
    spSkillCpi: win?.spSkillCpi,
    rating,
    ereter,
    cpi,
    zasa,
    textage,
    status
  };
  if (typeof resources.OhsorryNorm?.norm !== "function" || typeof resources.onlyOSRtoEreter?.inferEreter !== "function" || typeof resources.userRateStar?.inferUserRStar !== "function" || typeof resources.spSkillCpi?.computeSpStarGuarded !== "function")
    throw new Error("\uBCC4\uAC12 \uACC4\uC0B0 \uC804\uC5ED \uBBF8\uB4F1\uB85D");
  return resources;
}
function desktopExcludedCharts(status, norm) {
  const excluded = /* @__PURE__ */ new Set();
  if (!status || typeof status !== "object" || !Array.isArray(status.notInINF)) return excluded;
  for (const item of status.notInINF) {
    if (item?.title == null || item?.diff == null) continue;
    const normalizedTitle = norm(String(item.title).trim());
    for (const value of String(item.diff).split(",")) {
      const slot = value.trim().toUpperCase();
      if (!slot) continue;
      excluded.add(`${normalizedTitle}|${slot}`);
    }
  }
  return excluded;
}
async function computeDesktopStars(user, rows, resources, excluded, accumulatedDpRows) {
  const { OhsorryNorm, onlyOSRtoEreter, userRateStar, spSkillCpi, rating, ereter, cpi } = resources;
  if (!(excluded instanceof Set)) {
    user.star_estimate = null;
    user.native_star = null;
    user.ereter_star = null;
    user.r_star = null;
    user.sp_cpi = null;
    user.sp_star = null;
    return;
  }
  const norm = OhsorryNorm.norm;
  const charts = desktopRows(rows);
  const usable = (chart) => !excluded.has(`${norm(chart.title)}|${chart.slot.toUpperCase()}`) && !isInfVariantSong(2, { title: chart.title }, norm);
  const dpRows = charts.dp.filter(usable);
  const accumulatedDp = accumulatedDpRows.filter((chart) => !isInfVariantSong(2, { title: chart.title }, norm));
  const spRows = charts.sp.filter((chart) => chart.gameLevel === 12 && usable(chart));
  const finite = (value) => typeof value === "number" && Number.isFinite(value) ? value : null;
  try {
    const result = await onlyOSRtoEreter.inferEreter(
      accumulatedDp.map(({ title, diff, lampNum }) => ({ title, diff, lampNum })),
      rating,
      { charts: ereter.charts, players: {} },
      user.star != null ? { prevStar: user.star } : void 0
    );
    const maxFinite = (previous, next) => {
      const values = [finite(previous), finite(next)].filter((value) => value !== null);
      return values.length ? Math.max(...values) : null;
    };
    const inferredEreterStar = finite(result?.ereterStar);
    const inferredNativeStar = finite(result?.ohsorryStar) ?? inferredEreterStar;
    user.star_estimate = maxFinite(user.star, inferredEreterStar);
    user.native_star = maxFinite(user.native_star, inferredNativeStar);
    user.ereter_star = maxFinite(user.ereter_star, inferredEreterStar);
  } catch {
  }
  try {
    const rStarCharts = dpRows.filter((chart) => chart.lampNum > 0 || chart.exScore > 0).map(({ title, diff, exScore, noteCount }) => ({ title, diff, exScore, noteCount }));
    const previousRStar = finite(user.r_star);
    if (rStarCharts.length) {
      const result = await userRateStar.inferUserRStar(
        rStarCharts,
        rating,
        { normFn: norm, scale: rating.rateStar?.scale ?? null, prevRStar: previousRStar }
      );
      const inferredRStar = finite(result?.rStar);
      user.r_star = inferredRStar === null ? previousRStar : previousRStar === null ? inferredRStar : Math.max(previousRStar, inferredRStar);
    } else {
      user.r_star = previousRStar;
    }
  } catch {
  }
  try {
    if (spRows.length) {
      const result = await spSkillCpi.computeSpStarGuarded(spRows.map(({ title, diff, lampNum }) => ({ title, diff, gameLevel: 12, lampNum })), cpi, { normFn: norm });
      user.sp_cpi = finite(result?.cpiInt);
      user.sp_star = finite(result?.starRounded);
    }
  } catch {
  }
}
async function buildIidxRemoteUser(local, { resources, accumulatedDpRows, isCurrent = () => true } = {}) {
  if (!local || local.status !== "ok" || !local.profile?.user || !Array.isArray(local.rows))
    return { status: "notready" };
  const id = normalizeId(local.selfId || local.profile.user.iidx_id);
  if (!id || normalizeId(local.profile.user.iidx_id) !== id) return { status: "notready" };
  const stamp = { generation: local.generation, revision: local.revision };
  const current = () => typeof isCurrent === "function" && isCurrent({ iidxId: id, ...stamp });
  if (!current()) return { status: "stale" };
  const norm = resources?.OhsorryNorm?.norm;
  if (typeof norm !== "function" || typeof resources?.onlyOSRtoEreter?.inferEreter !== "function" || typeof resources?.userRateStar?.inferUserRStar !== "function" || typeof resources?.spSkillCpi?.computeSpStarGuarded !== "function") return { status: "notready" };
  const charts = desktopRows(local.rows, resources);
  const user = {
    ...local.profile.user,
    charts_json: charts.dp,
    sp_charts_json: charts.sp,
    ...local.__desktopStarsComputed ? {} : {
      star_estimate: null,
      native_star: null,
      ereter_star: null,
      r_star: null,
      sp_cpi: null,
      sp_star: null
    }
  };
  const accumulated = Array.isArray(accumulatedDpRows) ? accumulatedDpRows : charts.dp;
  if (!local.__desktopStarsComputed)
    await computeDesktopStars(user, local.rows, resources, desktopExcludedCharts(resources.status, norm), accumulated);
  if (!current()) return { status: "stale" };
  return { status: "ok", user: {
    iidx_id: id,
    dj_name: user.dj_name ?? null,
    star_estimate: user.star_estimate ?? null,
    native_star: user.native_star ?? null,
    ereter_star: user.star_estimate ?? null,
    r_star: user.r_star ?? null,
    sp_cpi: user.sp_cpi ?? null,
    sp_star: user.sp_star ?? null,
    sp_tier12: user.sp_tier12 ?? null,
    sp_rank: typeof user.sp_rank === "string" && user.sp_rank ? user.sp_rank : "-",
    dp_rank: typeof user.dp_rank === "string" && user.dp_rank ? user.dp_rank : "-",
    series: "INF",
    played_version: 0,
    charts_json: charts.dp,
    sp_charts_json: charts.sp,
    notes_radar: { sp: user.notes_radar?.sp ?? null, dp: user.notes_radar?.dp ?? null },
    os_pattern_score: null,
    _ratingData: null,
    plays: normalizeId(user.iidx_id) === id && Array.isArray(user.plays) ? user.plays.slice(-100) : []
  } };
}
async function createIidxSelf(iidxId, {
  invoke,
  runtime,
  isCurrent = () => true,
  requestId = null,
  screen = null,
  style = null
} = {}) {
  const id = normalizeId(iidxId);
  if (!id) return { status: "invalid" };
  const call = (feature, command, args) => invoke ? invoke(command, args) : invokeIidxFeature(feature, command, args, runtime);
  const current = (stamp) => typeof isCurrent === "function" && isCurrent({ requestId, iidxId: id, screen, style, ...stamp });
  try {
    const status = desktopEnvelope(await call("status", "iidx_status"), "status", id);
    const accounts = desktopEnvelope(await call("accounts", "iidx_accounts"), "accounts", id);
    if (!current({ generation: status.generation, revision: status.revision }) || status.generation !== accounts.generation || status.revision !== accounts.revision)
      return { status: "stale" };
    if (!Array.isArray(accounts.accounts) || accounts.accounts.some((account) => !account || typeof account.iidxId !== "string" || !normalizeId(account.iidxId)))
      throw new Error("IIDX accounts \uC751\uB2F5\uC758 \uACC4\uC815 \uBAA9\uB85D\uC774 \uC720\uD6A8\uD558\uC9C0 \uC54A\uB2E4");
    if (!accounts.accounts.some((account) => normalizeId(account.iidxId) === id))
      return { status: "notfound" };
    const [snapshotValue, playsValue] = await Promise.all([
      call("snapshot", "iidx_snapshot", { iidxId: id }),
      call("plays", "iidx_plays", { iidxId: id })
    ]);
    const snapshot = desktopEnvelope(snapshotValue, "snapshot", id);
    const playResult = desktopEnvelope(playsValue, "plays", id);
    const stamp = { generation: snapshot.generation, revision: snapshot.revision };
    if (!current(stamp) || normalizeId(snapshot.meta?.iidxId) !== id || snapshot.generation !== status.generation || playResult.generation !== status.generation || snapshot.revision !== playResult.revision || snapshot.revision !== status.revision || !Array.isArray(snapshot.rows) || !Array.isArray(playResult.plays)) return { status: "stale" };
    const latestStatus = desktopEnvelope(await call("status", "iidx_status"), "status", id);
    if (!current(stamp) || latestStatus.generation !== stamp.generation || latestStatus.revision !== stamp.revision)
      return { status: "stale" };
    const meta = snapshot.meta;
    const charts = desktopRows(snapshot.rows);
    const user = {
      iidx_id: id,
      dj_name: meta.djName ?? null,
      star_estimate: null,
      native_star: null,
      ereter_star: null,
      r_star: null,
      sp_cpi: null,
      sp_star: null,
      sp_rank: typeof meta.spRank === "string" && meta.spRank ? meta.spRank : "-",
      dp_rank: typeof meta.dpRank === "string" && meta.dpRank ? meta.dpRank : "-",
      series: "INF",
      played_version: 0,
      charts_json: charts.dp,
      sp_charts_json: charts.sp,
      sp_tier12: null,
      notes_radar: { sp: desktopRadar(meta.spRadar), dp: desktopRadar(meta.dpRadar) },
      os_pattern_score: null,
      _ratingData: null,
      game_recognized: status.gameRecognized === true,
      plays: playResult.plays.slice(-100)
    };
    return {
      status: "ok",
      selfId: id,
      generation: stamp.generation,
      revision: stamp.revision,
      rows: snapshot.rows,
      profile: { user, dp: charts.dp, sp: charts.sp }
    };
  } catch (error) {
    return { status: "error", error };
  }
}
function emptyIidxR2Profile(iidxId) {
  return {
    _v: null,
    user: { iidx_id: iidxId },
    radars: [],
    osPattern: [],
    persona: null,
    spPersona: null,
    dp: [],
    sp: [],
    dpRecent: [],
    spRecent: [],
    reachNps: null
  };
}
function rankToIidxInt(value) {
  const index = IIDX_DAN_NAMES.indexOf(value);
  return index < 0 ? null : index - 6;
}
function pickIidxSongId(candidates) {
  if (!candidates.length) return null;
  if (candidates.length === 1) return candidates[0].song_id;
  return (candidates.find((song) => (Number(song.ac) & 2) !== 0) || candidates[0]).song_id;
}
function composeIidxProfile(local, r2Profile, songs) {
  if (!local || local.status !== "ok" || !local.profile?.user) return local;
  const id = normalizeId(local.selfId || local.profile.user.iidx_id);
  const r2Owner = normalizeId(r2Profile?.user?.iidx_id);
  const r2 = r2Profile && r2Owner === id ? JSON.parse(JSON.stringify(r2Profile)) : emptyIidxR2Profile(id);
  r2.user = { ...r2.user || {} };
  const remote = local.profile.user;
  const fields = {
    dj_name: "dj_name",
    star: "star_estimate",
    native_star: "native_star",
    ereter_star: "ereter_star",
    r_star: "r_star",
    sp_cpi: "sp_cpi",
    sp_star: "sp_star"
  };
  for (const [target, source] of Object.entries(fields)) {
    if (remote[source] !== null && remote[source] !== void 0) r2.user[target] = remote[source];
  }
  for (const field of ["sp_rank", "dp_rank"]) {
    const rank = rankToIidxInt(remote[field]);
    if (rank !== null) r2.user[field] = rank;
  }
  r2.user.iidx_id = id;
  r2.user.plays = normalizeId(r2.user.iidx_id) === id && Array.isArray(remote.plays) ? remote.plays.slice(-100) : [];
  if (Array.isArray(remote.charts_json)) r2.user.charts_json = remote.charts_json;
  if (Array.isArray(remote.sp_charts_json)) r2.user.sp_charts_json = remote.sp_charts_json;
  const songIndex = /* @__PURE__ */ new Map();
  for (const song of Array.isArray(songs) ? songs : []) {
    if (typeof song?.title !== "string" || song.song_id == null) continue;
    const key2 = normTitle(song.title);
    const candidates = songIndex.get(key2) || [];
    candidates.push(song);
    songIndex.set(key2, candidates);
  }
  const mappedRows = [];
  for (const [style, charts] of [["dp", remote.charts_json], ["sp", remote.sp_charts_json]]) {
    const rows = Array.isArray(r2[style]) ? r2[style] : r2[style] = [];
    for (const chart of Array.isArray(charts) ? charts : []) {
      const songId = pickIidxSongId(songIndex.get(normTitle(String(chart.title ?? ""))) || []);
      const diff = IIDX_DIFFS[chart.diff];
      if (songId == null || diff === void 0) continue;
      mappedRows.push({
        song_id: songId,
        diff,
        play_style: style === "dp" ? 1 : 0,
        lamp: chart.lampNum,
        ex_score: chart.exScore,
        bp: chart.missCount ?? null,
        note_count: chart.noteCount ?? null
      });
      const row = rows.find((item) => item?.song_id === songId && item?.diff === diff && item?.played_version === 0);
      if (row) {
        row.lamp = chart.lampNum;
        row.ex_score = chart.exScore;
        if (chart.missCount != null) row.bp = chart.missCount;
        if (chart.noteCount != null) row.note_count = chart.noteCount;
      } else if (!(chart.lampNum === 0 && chart.exScore === 0)) {
        rows.push({
          song_id: songId,
          diff,
          lamp: chart.lampNum,
          ex_score: chart.exScore,
          played_version: 0,
          date: null,
          bp: chart.missCount ?? null,
          note_count: chart.noteCount ?? null
        });
      }
    }
  }
  const remoteRecent = createIidxRemoteRecent(id, mappedRows, r2Profile);
  r2.remote_recent = {
    ...remoteRecent,
    rows: mergeRemoteRecent([], remoteRecent, id, { remote: true })
  };
  return {
    status: "ok",
    selfId: id,
    generation: local.generation,
    revision: local.revision,
    rows: local.rows,
    profile: r2
  };
}
function composeSelfProfile(r2, inf, selfId) {
  if (!r2 || typeof r2 !== "object" || !inf || typeof inf !== "object") return inf;
  const owner = normalizeId(selfId);
  if (!owner || normalizeId(inf.user?.iidx_id) !== owner) return r2;
  const out = { ...r2, user: { ...r2.user || {} } };
  for (const field of INF_USER_FIELDS) {
    const value = inf.user?.[field];
    if (value !== null && value !== void 0) out.user[field] = value;
  }
  if (Array.isArray(inf.user?.plays)) out.user.plays = inf.user.plays;
  for (const key2 of ["dp", "sp"]) {
    const rows = Array.isArray(r2[key2]) ? r2[key2].map((row) => ({ ...row })) : [];
    const remoteRows = Array.isArray(inf[key2]) ? inf[key2] : [];
    for (const remoteRow of remoteRows) {
      if (remoteRow?.played_version !== 0) continue;
      const index = rows.findIndex((row) => row?.song_id === remoteRow.song_id && row?.diff === remoteRow.diff && row?.played_version === 0);
      if (index < 0) rows.push({
        song_id: remoteRow.song_id,
        diff: remoteRow.diff,
        lamp: remoteRow.lamp,
        ex_score: remoteRow.ex_score,
        played_version: 0,
        date: null,
        bp: remoteRow.bp ?? null,
        note_count: remoteRow.note_count ?? null
      });
      else {
        rows[index] = {
          ...rows[index],
          lamp: remoteRow.lamp,
          ex_score: remoteRow.ex_score,
          ...remoteRow.bp == null ? {} : { bp: remoteRow.bp },
          ...remoteRow.note_count == null ? {} : { note_count: remoteRow.note_count }
        };
      }
    }
    out[key2] = rows;
  }
  if (Object.hasOwn(inf, "remote_recent")) out.remote_recent = inf.remote_recent;
  return out;
}
function createSelfProfileMemo() {
  let previousId, previousR2, previousInf, previousResult;
  const memo = (r2, inf, selfId) => {
    const id = normalizeId(selfId);
    if (previousResult && previousId === id && previousR2 === r2 && previousInf === inf) return previousResult;
    previousId = id;
    previousR2 = r2;
    previousInf = inf;
    previousResult = composeSelfProfile(r2, inf, id);
    return previousResult;
  };
  memo.reset = () => {
    previousId = previousR2 = previousInf = previousResult = void 0;
  };
  return memo;
}
function createRemoteProfileRequest(fetchImpl, invalidate = () => {
}, onLiveChanged = () => {
}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REMOTE_TIMEOUT_MS);
  const readProfile = async (attempt = 0) => {
    const access = lanAccess;
    if (!access?.token) {
      if (!isLanRemoteMode()) return fetchImpl(REMOTE_PROFILE_URL, { cache: "no-store", signal: controller.signal });
      return { blocked: true };
    }
    const response = await fetchImpl(REMOTE_PROFILE_URL, {
      cache: "no-store",
      signal: controller.signal,
      headers: { "X-IIDX-LAN-Access": access.token }
    });
    if (response?.status === 401) {
      lanAccess = null;
      if (attempt === 0 && refreshLanAccess) {
        try {
          await refreshLanAccess();
        } catch {
          invalidate();
          return { blocked: true };
        }
        return readProfile(1);
      }
      invalidate();
      return { blocked: true };
    }
    if (response?.status === 409) {
      lanAccess = null;
      invalidate();
      onLiveChanged();
      return { blocked: true };
    }
    return response;
  };
  return Promise.resolve().then(() => readProfile()).then((response) => {
    if (response?.blocked) return { status: "unregistered" };
    if (!response || response.ok === false) {
      if (response?.status === 404) return { status: "notfound" };
      throw Object.assign(new Error(`HTTP \uC751\uB2F5 \uC2E4\uD328${response?.status === void 0 ? "" : ` (${response.status})`}`), { status: response?.status });
    }
    return response.json().then((profile) => {
      if (!profile || typeof profile !== "object" || !profile.user || typeof profile.user !== "object") {
        throw new Error("\uC6D0\uACA9 \uD504\uB85C\uD544\uC5D0 user \uAC1D\uCCB4\uAC00 \uC5C6\uC74C");
      }
      const selfId = normalizeId(profile.user.iidx_id);
      if (!selfId) throw new Error("\uC6D0\uACA9 \uD504\uB85C\uD544\uC5D0 \uBCF8\uC778 id\uAC00 \uC5C6\uC74C");
      return { status: "ok", profile, selfId };
    });
  }).catch((reason) => ({ status: "error", error: asError2(reason) })).finally(() => clearTimeout(timeoutId));
}
function createUserProfileRequest(fetchImpl, iidxId, preferFresh = false, { setTimeoutImpl = setTimeout, clearTimeoutImpl = clearTimeout } = {}) {
  const url = DATA_CDN_URL + "user/" + encodeURIComponent(iidxId) + ".json" + (preferFresh ? "?fresh=1" : "");
  const runAttempt = async () => {
    const controller = new AbortController();
    let timedOut = false;
    const timeoutId = setTimeoutImpl(() => {
      timedOut = true;
      controller.abort();
    }, USER_DATA_TIMEOUT_MS);
    try {
      let response;
      try {
        response = await fetchImpl(url, { cache: preferFresh ? "no-store" : "no-cache", signal: controller.signal });
      } catch (reason) {
        const error = asError2(reason);
        return error.name === "AbortError" && !timedOut ? { kind: "result", result: { status: "error", error } } : { kind: "network", error, timedOut };
      }
      if (!response || response.ok === false) {
        if (response?.status === 404) return { kind: "result", result: { status: "notfound" } };
        const statusStr = response?.status === void 0 ? "" : ` (${response.status})`;
        return { kind: "result", result: { status: "error", error: new Error(`HTTP \uC751\uB2F5 \uC2E4\uD328${statusStr}`) } };
      }
      let body;
      try {
        body = await response.json();
      } catch (reason) {
        const error = asError2(reason);
        return timedOut || error instanceof TypeError ? { kind: "network", error, timedOut } : { kind: "result", result: { status: "error", error } };
      }
      if (!body || typeof body !== "object" || !("user" in body)) {
        return { kind: "result", result: { status: "error", error: new Error("\uCD5C\uC0C1\uC704\uC5D0 user \uAC1D\uCCB4\uAC00 \uC5C6\uC74C") } };
      }
      return { kind: "result", result: { status: "ok", profile: body } };
    } finally {
      clearTimeoutImpl(timeoutId);
    }
  };
  return (async () => {
    let firstTimeout = false;
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const outcome = await runAttempt();
      if (outcome.kind === "result") return outcome.result;
      if (attempt === 0) {
        firstTimeout = outcome.timedOut;
        continue;
      }
      return { status: "error", error: outcome.error, ...outcome.timedOut ? { reason: "timeout", timeoutMs: USER_DATA_TIMEOUT_MS } : {} };
    }
    return { status: "error", error: new Error("\uD504\uB85C\uD544 \uC694\uCCAD \uC2E4\uD328"), ...firstTimeout ? { reason: "timeout", timeoutMs: USER_DATA_TIMEOUT_MS } : {} };
  })();
}
function createUserProfileLoader(fetchImpl = globalThis.fetch, {
  remote = REMOTE_MODE2,
  arrange = false,
  invalidateHist = (id) => invalidateUserHist(id),
  setTimeoutImpl = setTimeout,
  clearTimeoutImpl = clearTimeout,
  store,
  loadDesktopStarResources,
  onRemoteLiveChanged = () => {
  }
} = {}) {
  const desktopStarResourceCache = /* @__PURE__ */ new Map();
  const loadStars = loadDesktopStarResources ?? ((options) => createDesktopStarResources(
    fetchImpl,
    desktopStarResourceCache,
    { visitId: options?.visitId, store, setTimeoutImpl, clearTimeoutImpl }
  ));
  const cache = /* @__PURE__ */ new Map();
  const r2FailedIds = /* @__PURE__ */ new Set();
  const inFlight = /* @__PURE__ */ new Map();
  const desktopR2Cache = /* @__PURE__ */ new Map();
  const desktopR2LastSuccess = /* @__PURE__ */ new Map();
  const desktopR2InFlight = /* @__PURE__ */ new Map();
  let desktopSongsCache = null;
  let desktopSongsLastSuccess = null;
  const desktopSongsInFlight = /* @__PURE__ */ new Map();
  const sourceByPromise = /* @__PURE__ */ new WeakMap();
  const revisions = /* @__PURE__ */ new Map();
  const desktopDpLamps = /* @__PURE__ */ new Map();
  let remoteSelfId = null;
  let remoteProfile = null;
  const selfProfileMemo = createSelfProfileMemo();
  let remoteInFlight = null;
  let remoteInitialPromise = null;
  let explicitInitialStarted = false;
  let explicitInitialPending = false;
  const remoteRevisions = /* @__PURE__ */ new Map();
  const clearRemoteIdentity = () => {
    remoteSelfId = null;
    remoteProfile = null;
    try {
      globalThis.localStorage?.removeItem(remoteMemoryKey);
    } catch {
    }
  };
  const overlays = /* @__PURE__ */ new Map();
  const retries = /* @__PURE__ */ new Map();
  const subscribers = /* @__PURE__ */ new Set();
  let disposed = false;
  let assetEpoch = 0;
  const arrangeGenerations = /* @__PURE__ */ new Map();
  const validArrangeLists = /* @__PURE__ */ new Map();
  async function guardedProfileFetch(requestUrl, init = {}) {
    let lastError;
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const controller = new AbortController();
      let timedOut = false;
      const timeoutId = setTimeoutImpl(() => {
        timedOut = true;
        controller.abort();
      }, USER_DATA_TIMEOUT_MS);
      try {
        const response = await fetchImpl(requestUrl, {
          ...init,
          cache: "no-cache",
          signal: controller.signal
        });
        let body;
        if (typeof response?.text === "function") body = await response.text();
        else if (typeof response?.json === "function") body = JSON.stringify(await response.json());
        else {
          clearTimeoutImpl(timeoutId);
          return response;
        }
        clearTimeoutImpl(timeoutId);
        return { ok: response.ok, status: response.status, headers: response.headers, text: async () => body };
      } catch (reason) {
        clearTimeoutImpl(timeoutId);
        const error = asError2(reason);
        lastError = error;
        if (timedOut) error.profileTimeout = true;
        const retryable = !(error instanceof SyntaxError) && error.name !== "AbortError";
        if (attempt === 0 && (timedOut || retryable)) continue;
        throw error;
      }
    }
    throw lastError || new Error("\uD504\uB85C\uD544 \uC694\uCCAD \uC2E4\uD328");
  }
  async function loadDesktopR2(iidxId, options) {
    const id = normalizeId(iidxId);
    const now = Date.now();
    const cached = desktopR2Cache.get(id);
    const url = DATA_CDN_URL + "user/" + encodeURIComponent(id) + ".json";
    const registerVisit = async () => {
      if (options.preferFresh === true || options.visitId === void 0 && typeof options.onSource !== "function" || options.visitId !== void 0 && getActiveAssetVisit() !== options.visitId) return null;
      const validate = (body) => {
        if (!body || typeof body !== "object" || !("user" in body)) throw new Error("\uCD5C\uC0C1\uC704\uC5D0 user \uAC1D\uCCB4\uAC00 \uC5C6\uC74C");
      };
      try {
        const profile = await cachedFetchJson(url, {
          userId: id,
          visitId: options.visitId,
          validate,
          onSource: options.onSource,
          fetchImpl: guardedProfileFetch,
          error: (status) => Object.assign(new Error(`HTTP \uC751\uB2F5 \uC2E4\uD328 (${status})`), { status }),
          ...store === void 0 ? {} : { store }
        });
        return { status: "ok", profile };
      } catch (error) {
        if (error?.status === 404) return { status: "notfound" };
        return {
          status: "error",
          error: asError2(error),
          ...error?.profileTimeout ? { reason: "timeout", timeoutMs: USER_DATA_TIMEOUT_MS } : {}
        };
      }
    };
    const activeVisit = options.visitId !== void 0 && getActiveAssetVisit() === options.visitId;
    if (activeVisit) {
      if (desktopR2InFlight.has(id)) {
        const sharedEpoch = assetEpoch;
        const shared = await desktopR2InFlight.get(id);
        if (shared.status === "error") return shared;
        if (shared.status === "notfound") {
          if (assetEpoch === sharedEpoch)
            desktopR2Cache.set(id, { result: shared, expires: Date.now() + 6e4 });
          return shared;
        }
        const visitResult = await registerVisit();
        if (visitResult?.status === "error")
          return { ...visitResult, profile: desktopR2LastSuccess.get(id) ?? null };
        if (visitResult) {
          if (assetEpoch === sharedEpoch) {
            if (visitResult.status === "ok") desktopR2LastSuccess.set(id, visitResult.profile);
            desktopR2Cache.set(id, { result: visitResult, expires: Date.now() + 6e4 });
          }
          return visitResult;
        }
        return shared;
      }
      const epoch2 = assetEpoch;
      const request2 = (async () => {
        const result = await registerVisit();
        if (!result) return loadRaw(id, options);
        if (result.status === "error") return { ...result, profile: desktopR2LastSuccess.get(id) ?? null };
        if (epoch2 === assetEpoch) {
          if (result.status === "ok") desktopR2LastSuccess.set(id, result.profile);
          desktopR2Cache.set(id, { result, expires: Date.now() + 6e4 });
        }
        return result;
      })();
      desktopR2InFlight.set(id, request2);
      try {
        return await request2;
      } finally {
        if (epoch2 === assetEpoch && desktopR2InFlight.get(id) === request2) desktopR2InFlight.delete(id);
      }
    }
    if (cached && cached.expires > now) return cached.result;
    if (desktopR2InFlight.has(id)) return desktopR2InFlight.get(id);
    const epoch = assetEpoch;
    const refresh = options.preferFresh === true || cached?.result?.status === "notfound";
    const request = (async () => {
      let result;
      try {
        result = await loadRaw(id, refresh ? { ...options, preferFresh: true } : options);
      } catch (error) {
        result = { status: "error", error: asError2(error) };
      }
      if (result.status === "ok" && epoch === assetEpoch) desktopR2LastSuccess.set(id, result.profile);
      else if (result.status === "error") {
        result = { ...result, profile: desktopR2LastSuccess.get(id) ?? null };
      }
      if (epoch === assetEpoch) {
        desktopR2Cache.set(id, { result, expires: Date.now() + 6e4 });
      }
      return result;
    })();
    desktopR2InFlight.set(id, request);
    try {
      return await request;
    } finally {
      if (epoch === assetEpoch && desktopR2InFlight.get(id) === request) desktopR2InFlight.delete(id);
    }
  }
  async function loadDesktopSongs({ visitId } = {}) {
    const key2 = visitId ?? "default";
    if (desktopSongsInFlight.has(key2)) return desktopSongsInFlight.get(key2);
    const epoch = assetEpoch;
    const memory = desktopSongsCache?.expires > Date.now() ? desktopSongsCache : null;
    const request = (async () => {
      let timeoutId;
      let timedOut = false;
      const timeout = new Promise((_, reject) => {
        timeoutId = setTimeoutImpl(() => {
          timedOut = true;
          reject(Object.assign(new Error("songs.json \uC694\uCCAD \uC2DC\uAC04 \uCD08\uACFC"), {
            profileTimeout: true,
            timeoutMs: USER_DATA_TIMEOUT_MS
          }));
        }, USER_DATA_TIMEOUT_MS);
      });
      try {
        const value = await Promise.race([
          cachedFetchJson(SONGS_URL, {
            visitId,
            fetchImpl,
            validate(songs) {
              if (!Array.isArray(songs)) throw new Error("songs.json \uC751\uB2F5\uC774 \uBC30\uC5F4\uC774 \uC544\uB2C8\uB2E4");
            },
            ...store === void 0 ? {} : { store }
          }),
          timeout
        ]);
        if (epoch === assetEpoch) {
          desktopSongsLastSuccess = value;
          desktopSongsCache = { status: "ok", value, expires: Date.now() + 36e5 };
        }
        return { status: "ok", value };
      } catch (error) {
        if (memory) return memory;
        return {
          status: "error",
          value: desktopSongsLastSuccess,
          error: asError2(error),
          ...timedOut ? { reason: "timeout", timeoutMs: USER_DATA_TIMEOUT_MS } : {}
        };
      } finally {
        if (timeoutId !== void 0) clearTimeoutImpl(timeoutId);
      }
    })();
    desktopSongsInFlight.set(key2, request);
    try {
      return await request;
    } finally {
      if (desktopSongsInFlight.get(key2) === request) desktopSongsInFlight.delete(key2);
    }
  }
  function receiveRemote(result) {
    if (disposed) return result;
    const owner = result.selfId;
    const envelope = result.profile.remote_recent;
    if (envelope && Array.isArray(envelope.rows) && normalizeId(envelope.iidx_id) === owner) {
      const rows = mergeRemoteRecent([], { ...envelope, rows: [...overlays.get(owner) || [], ...envelope.rows] }, owner, { remote: true });
      overlays.set(owner, rows);
      result = { ...result, profile: { ...result.profile, remote_recent: { ...envelope, rows } } };
      const revision = envelope.cdn_revision;
      if (revision != null && remoteRevisions.get(owner) !== revision) {
        remoteRevisions.set(owner, revision);
        invalidateHist(owner);
        if (retries.has(owner)) clearTimeoutImpl(retries.get(owner));
        const timer = setTimeoutImpl(() => {
          if (retries.get(owner) !== timer || remoteRevisions.get(owner) !== revision) return;
          retries.delete(owner);
          invalidateHist(owner);
          for (const callback of subscribers) {
            try {
              callback({ iidx_id: owner, cdn_revision: revision });
            } catch (error) {
              console.warn("[v3 user-profile] hist \uAC31\uC2E0 \uAD6C\uB3C5 \uC2E4\uD328:", error);
            }
          }
        }, 3e4);
        timer?.unref?.();
        retries.set(owner, timer);
      }
    }
    remoteSelfId = owner;
    remoteProfile = result.profile;
    try {
      globalThis.localStorage?.setItem(remoteMemoryKey, JSON.stringify({ id: owner, savedAt: Date.now() }));
    } catch {
    }
    return result;
  }
  async function loadRemote() {
    if (!remote || disposed) return { status: "off" };
    if (!remoteInFlight) remoteInFlight = createRemoteProfileRequest(fetchImpl, clearRemoteIdentity, onRemoteLiveChanged).then((result) => {
      result = result.status === "ok" ? receiveRemote(result) : result;
      return result;
    }).finally(() => {
      remoteInFlight = null;
    });
    return remoteInFlight;
  }
  async function loadInitialRemote() {
    if (!remote || disposed) return { status: "off" };
    if (!remoteInitialPromise) remoteInitialPromise = loadRemote();
    return remoteInitialPromise;
  }
  async function loadRemoteSelf2() {
    if (!remote || disposed) return { status: "off" };
    if (explicitInitialPending) return loadInitialRemote();
    if (explicitInitialStarted) return loadRemote();
    explicitInitialStarted = true;
    explicitInitialPending = true;
    try {
      return await loadInitialRemote();
    } finally {
      explicitInitialPending = false;
    }
  }
  async function loadRaw(iidxId, {
    preferFresh = false,
    publishedOnly = false,
    remoteFresh = false,
    visitId,
    onSource
  } = {}) {
    const normalized = normalizeId(iidxId);
    if (normalized === "") {
      return { status: "invalid" };
    }
    if (remote && remoteSelfId === null && !(preferFresh === true && publishedOnly === true))
      void loadInitialRemote();
    const canUseRemote = !(preferFresh === true && publishedOnly === true) && remote && (remoteSelfId === null || normalized === remoteSelfId);
    if (canUseRemote) {
      if (!remoteFresh && remoteSelfId === null) void loadInitialRemote();
    }
    if (!preferFresh && cache.has(normalized) && !inFlight.has(normalized)) {
      return cache.get(normalized);
    }
    if (!preferFresh && inFlight.has(normalized)) {
      const sharedPromise = inFlight.get(normalized);
      const result = await sharedPromise;
      const source2 = sourceByPromise.get(sharedPromise);
      if (source2 && typeof onSource === "function") onSource({ source: source2.source, visitId: visitId ?? null });
      return result;
    }
    if (preferFresh) {
      supersedeAssetCandidates({ userId: normalized });
      revisions.set(normalized, (revisions.get(normalized) || 0) + 1);
    }
    const revision = revisions.get(normalized) || 0;
    const epoch = assetEpoch;
    let source;
    const recordSource = (event) => {
      source = { source: event.source };
      if (typeof onSource === "function") onSource(event);
    };
    const promise = (async () => {
      try {
        let result;
        if (preferFresh) {
          result = await createUserProfileRequest(fetchImpl, normalized, true, { setTimeoutImpl, clearTimeoutImpl });
        } else {
          const validate = (body) => {
            if (!body || typeof body !== "object" || !("user" in body))
              throw new Error("\uCD5C\uC0C1\uC704\uC5D0 user \uAC1D\uCCB4\uAC00 \uC5C6\uC74C");
          };
          try {
            const profile = await cachedFetchJson(DATA_CDN_URL + "user/" + encodeURIComponent(normalized) + ".json", {
              userId: normalized,
              visitId,
              validate,
              onSource: recordSource,
              fetchImpl: guardedProfileFetch,
              error: (status) => Object.assign(new Error(`HTTP \uC751\uB2F5 \uC2E4\uD328 (${status})`), { status }),
              ...store === void 0 ? {} : { store }
            });
            result = { status: "ok", profile };
          } catch (error) {
            result = error?.status === 404 ? { status: "notfound" } : {
              status: "error",
              error: asError2(error),
              ...error?.profileTimeout ? { reason: "timeout", timeoutMs: USER_DATA_TIMEOUT_MS } : {}
            };
          }
        }
        if ((result.status === "ok" || result.status === "notfound") && epoch === assetEpoch && revision === (revisions.get(normalized) || 0)) {
          cache.set(normalized, result);
          r2FailedIds.delete(normalized);
        } else if (result.status === "error") {
          console.warn(
            "[v3 user-profile] \uC720\uC800 \uD504\uB85C\uD544 \uC870\uD68C \uC2E4\uD328:",
            result.error,
            ...result.reason === "timeout" ? [{ reason: result.reason, timeoutMs: result.timeoutMs }] : []
          );
        }
        if (result.status === "error" || result.status === "notfound") {
          const current = epoch === assetEpoch && revision === (revisions.get(normalized) || 0);
          if (current) r2FailedIds.add(normalized);
          return result;
        }
        return result;
      } catch (reason) {
        const error = asError2(reason);
        console.warn("[v3 user-profile] \uC608\uC0C1 \uC678 \uC5D0\uB7EC:", error);
        return { status: "error", error };
      }
    })();
    if (!preferFresh) {
      inFlight.set(normalized, promise);
      promise.then(() => {
        if (source) sourceByPromise.set(promise, source);
      });
    }
    try {
      return await promise;
    } finally {
      if (!preferFresh && epoch === assetEpoch && inFlight.get(normalized) === promise) inFlight.delete(normalized);
    }
  }
  const arrangeCache = /* @__PURE__ */ new Map();
  let overlaid = /* @__PURE__ */ new WeakMap();
  function trackArrange(id, promise) {
    const generation2 = arrangeGenerations.get(id) || 0;
    const epoch = assetEpoch;
    promise.then((list) => {
      if (epoch === assetEpoch && generation2 === (arrangeGenerations.get(id) || 0)) validArrangeLists.set(id, list);
    }, () => {
    });
    return promise;
  }
  function getArrange(id, options) {
    if (liveFetchInit("arrange", id).cache === "no-store") {
      arrangeGenerations.set(id, (arrangeGenerations.get(id) || 0) + 1);
      validArrangeLists.delete(id);
      arrangeCache.delete(id);
      return trackArrange(id, loadArrangeShared(fetchImpl, id, options));
    }
    if (!arrangeCache.has(id)) {
      const p = trackArrange(id, loadArrangeShared(fetchImpl, id, options));
      arrangeCache.set(id, p);
      p.catch(() => {
        if (arrangeCache.get(id) === p) arrangeCache.delete(id);
      });
    }
    return arrangeCache.get(id);
  }
  async function applyArrange(result, arrangePromise) {
    if (!arrangePromise) return result;
    if (!result || result.status !== "ok" || !result.profile) {
      arrangePromise.catch(() => {
      });
      return result;
    }
    let list;
    try {
      list = await arrangePromise;
    } catch (reason) {
      console.warn("[v3 user-profile] \uBC30\uCE58 \uBAA9\uB85D \uC870\uD68C \uC2E4\uD328 \u2014 \uBC30\uCE58 \uC5C6\uC774 \uC9C4\uD589:", asError2(reason).message);
      return { ...result, profile: overlayProfileArrange(result.profile, [], "error") };
    }
    const hit = overlaid.get(result.profile);
    if (hit && hit.list === list) return { ...result, profile: hit.profile };
    const profile = overlayProfileArrange(result.profile, list);
    overlaid.set(result.profile, { list, profile });
    return { ...result, profile };
  }
  async function load2(iidxId, options = {}) {
    const normalized = normalizeId(iidxId);
    let desktopPublicOnly = false;
    if (isIidxApp(options.runtime) && !(options.preferFresh === true && options.publishedOnly === true)) {
      const current = (stamp = {}) => typeof options.isCurrent !== "function" || options.isCurrent({
        requestId: options.requestId,
        iidxId: normalized,
        screen: options.screen,
        style: options.style,
        ...stamp
      });
      const local = await createIidxSelf(normalized, {
        invoke: options.invoke,
        runtime: options.runtime,
        requestId: options.requestId,
        screen: options.screen,
        style: options.style,
        isCurrent: options.isCurrent
      });
      if (local.status === "notfound") {
        if (!current()) return { status: "stale" };
        desktopPublicOnly = true;
      } else {
        if (local.status !== "ok" || !current()) return local.status === "ok" ? { status: "stale" } : local;
        const [r2Read, songsRead] = await Promise.allSettled([
          loadDesktopR2(normalized, options),
          loadDesktopSongs({ visitId: options.visitId })
        ]);
        if (!current({ generation: local.generation, revision: local.revision })) return { status: "stale" };
        let latestStatus;
        try {
          latestStatus = desktopEnvelope(await (options.invoke ? options.invoke("iidx_status") : invokeIidxFeature("status", "iidx_status", void 0, options.runtime)), "status", normalized);
        } catch (error) {
          return { status: "error", error: asError2(error) };
        }
        if (!current({ generation: local.generation, revision: local.revision }) || latestStatus.generation !== local.generation || latestStatus.revision !== local.revision)
          return { status: "stale" };
        if (r2Read.status === "rejected") return { status: "error", error: asError2(r2Read.reason) };
        if (songsRead.status === "rejected") return { status: "error", error: asError2(songsRead.reason) };
        const r2Result = r2Read.value;
        const songsResult = songsRead.value;
        const songs = songsResult.value;
        if (!current({ generation: local.generation, revision: local.revision })) return { status: "stale" };
        try {
          latestStatus = desktopEnvelope(await (options.invoke ? options.invoke("iidx_status") : invokeIidxFeature("status", "iidx_status", void 0, options.runtime)), "status", normalized);
        } catch (error) {
          return { status: "error", error: asError2(error) };
        }
        if (!current({ generation: local.generation, revision: local.revision }) || latestStatus.generation !== local.generation || latestStatus.revision !== local.revision)
          return { status: "stale" };
        let starResources = null;
        try {
          starResources = await loadStars(options);
        } catch {
          starResources = null;
        }
        if (!current({ generation: local.generation, revision: local.revision })) return { status: "stale" };
        try {
          latestStatus = desktopEnvelope(await (options.invoke ? options.invoke("iidx_status") : invokeIidxFeature("status", "iidx_status", void 0, options.runtime)), "status", normalized);
        } catch (error) {
          return { status: "error", error: asError2(error) };
        }
        if (!current({ generation: local.generation, revision: local.revision }) || latestStatus.generation !== local.generation || latestStatus.revision !== local.revision)
          return { status: "stale" };
        if (starResources) {
          const classifiedCharts = desktopRows(local.rows, starResources);
          local.profile.user.charts_json = classifiedCharts.dp;
          local.profile.user.sp_charts_json = classifiedCharts.sp;
          local.profile.dp = classifiedCharts.dp;
          local.profile.sp = classifiedCharts.sp;
          const r2User = r2Result.status === "ok" && normalizeId(r2Result.profile?.user?.iidx_id) === normalized ? r2Result.profile.user : {};
          const computedUser = {
            ...local.profile.user,
            star: r2User.star,
            native_star: r2User.native_star,
            ereter_star: r2User.ereter_star,
            r_star: r2User.r_star
          };
          let nextLamps = new Map(desktopDpLamps.get(`${normalized}|${local.generation}`) || []);
          for (const row of local.rows) {
            if (!row || typeof row.title !== "string" || !row.charts || typeof row.charts !== "object") continue;
            for (const [slot, cell] of Object.entries(row.charts)) {
              if (!slot.startsWith("DP") || !IIDX_SLOTS[slot] || !cell || typeof cell !== "object" || cell.unlocked === false) continue;
              const chart = desktopChart(row.title, slot, cell, false);
              const key2 = `${row.title}|${chart.diff}`;
              const previous = nextLamps.get(key2);
              if (!previous || chart.lampNum > previous.lampNum)
                nextLamps.set(key2, { title: row.title, diff: chart.diff, slot, lampNum: chart.lampNum });
            }
          }
          try {
            const excluded = desktopExcludedCharts(starResources.status, starResources.OhsorryNorm.norm);
            await computeDesktopStars(computedUser, local.rows, starResources, excluded, [...nextLamps.values()]);
          } catch {
          }
          if (!current({ generation: local.generation, revision: local.revision })) return { status: "stale" };
          local.profile.user = computedUser;
          local.__desktopStarsComputed = true;
          const remoteResult = await buildIidxRemoteUser(local, {
            resources: starResources,
            accumulatedDpRows: [...nextLamps.values()],
            isCurrent: (stamp) => current({ generation: stamp.generation, revision: stamp.revision })
          });
          if (remoteResult.status === "stale" || !current({ generation: local.generation, revision: local.revision }))
            return { status: "stale" };
          const remoteUser = remoteResult.status === "ok" ? remoteResult.user : null;
          try {
            latestStatus = desktopEnvelope(await (options.invoke ? options.invoke("iidx_status") : invokeIidxFeature("status", "iidx_status", void 0, options.runtime)), "status", normalized);
          } catch (error) {
            return { status: "error", error: asError2(error) };
          }
          if (!current({ generation: local.generation, revision: local.revision }) || latestStatus.generation !== local.generation || latestStatus.revision !== local.revision)
            return { status: "stale" };
          local.profile.user = computedUser;
          local.remoteUser = remoteUser;
          const scope = `${normalized}|${local.generation}`;
          if (!desktopDpLamps.has(scope)) desktopDpLamps.clear();
          desktopDpLamps.set(scope, nextLamps);
        }
        const composed = composeIidxProfile(local, r2Result.status === "ok" ? r2Result.profile : r2Result.status === "error" ? r2Result.profile : null, songs);
        if (!current({ generation: composed.generation, revision: composed.revision }) || composed.generation !== latestStatus.generation || composed.revision !== latestStatus.revision)
          return { status: "stale" };
        composed.profile._remote = {
          ...composed.profile._remote || {},
          cdn: r2Result.status,
          songs: songsResult.status === "ok" ? "ok" : "error"
        };
        composed.remoteUser = local.remoteUser || null;
        const arrangePromise2 = arrange && normalized !== "" ? getArrange(normalized, { visitId: options.visitId }) : null;
        return applyArrange(composed, arrangePromise2);
      }
    }
    const remoteFreshPromise = normalized !== "" && remote && (remoteSelfId === null || remoteSelfId === normalized) && !desktopPublicOnly && !(options.preferFresh === true && options.publishedOnly === true) && options.remoteFresh ? loadRemote() : null;
    const arrangePromise = arrange && normalized !== "" ? getArrange(normalized, { visitId: options.visitId }) : null;
    let result;
    if (!options.preferFresh && cache.get(normalized)?.status === "ok" && (options.visitId !== void 0 || typeof options.onSource === "function")) {
      if (remote && !desktopPublicOnly && !(options.preferFresh === true && options.publishedOnly === true)) {
        if (remoteSelfId === null) void loadInitialRemote();
      }
      const validate = (body) => {
        if (!body || typeof body !== "object" || !("user" in body)) throw new Error("\uCD5C\uC0C1\uC704\uC5D0 user \uAC1D\uCCB4\uAC00 \uC5C6\uC74C");
      };
      try {
        const profile = await cachedFetchJson(DATA_CDN_URL + "user/" + encodeURIComponent(normalized) + ".json", {
          userId: normalized,
          visitId: options.visitId,
          validate,
          onSource: options.onSource,
          fetchImpl,
          error: (status) => Object.assign(new Error(`HTTP \uC751\uB2F5 \uC2E4\uD328 (${status})`), { status }),
          ...store === void 0 ? {} : { store }
        });
        result = { status: "ok", profile };
      } catch (error) {
        result = error?.status === 404 ? { status: "notfound" } : cache.get(normalized);
      }
    } else result = await loadRaw(iidxId, options);
    if (remoteFreshPromise) await remoteFreshPromise;
    const remoteFreshMatches = !remoteFreshPromise || remoteSelfId === normalized && normalizeId(remoteProfile?.user?.iidx_id) === normalized;
    if ((result?.status === "error" || result?.status === "notfound") && r2FailedIds.has(normalized) && !desktopPublicOnly && remote && !(options.preferFresh === true && options.publishedOnly === true) && remoteFreshMatches && (remoteSelfId === null || remoteSelfId === normalized)) {
      const pendingRemote = remoteProfile && remoteSelfId === normalized ? Promise.resolve({ status: "ok", selfId: remoteSelfId, profile: remoteProfile }) : remoteInitialPromise || remoteInFlight;
      const remoteResult = pendingRemote ? await pendingRemote : await loadInitialRemote();
      if (remoteResult.status === "ok" && remoteResult.selfId === normalized && remoteSelfId === normalized)
        result = { status: "ok", profile: remoteResult.profile };
    }
    if (result?.status === "ok" && !desktopPublicOnly && remote && remoteFreshMatches && remoteSelfId === normalized && remoteProfile && normalizeId(remoteProfile.user?.iidx_id) === normalized)
      result = { ...result, profile: selfProfileMemo(result.profile, remoteProfile, normalized) };
    return applyArrange(result, arrangePromise);
  }
  function invalidateArrange(iidxId) {
    const id = normalizeId(iidxId);
    arrangeGenerations.set(id, (arrangeGenerations.get(id) || 0) + 1);
    arrangeCache.delete(id);
    validArrangeLists.delete(id);
  }
  function resetAssetState() {
    assetEpoch += 1;
    desktopStarResourceCache.starEpoch = (desktopStarResourceCache.starEpoch || 0) + 1;
    desktopStarResourceCache.pendingStarLoads?.clear();
    cache.clear();
    r2FailedIds.clear();
    inFlight.clear();
    desktopR2Cache.clear();
    desktopR2LastSuccess.clear();
    desktopR2InFlight.clear();
    desktopSongsCache = null;
    desktopSongsLastSuccess = null;
    desktopSongsInFlight.clear();
    arrangeCache.clear();
    arrangeGenerations.clear();
    validArrangeLists.clear();
    overlaid = /* @__PURE__ */ new WeakMap();
    for (const key2 of ["rating", "ereter", "cpi", "zasa", "textage", "status"]) desktopStarResourceCache.delete(key2);
  }
  function peek(iidxId) {
    const id = normalizeId(iidxId);
    const result = cache.get(id);
    if (r2FailedIds.has(id)) return remoteProfile && remoteSelfId === id ? remoteProfile : null;
    if (result?.status !== "ok") return null;
    const selected = remoteProfile && remoteSelfId === id && normalizeId(remoteProfile.user?.iidx_id) === id ? selfProfileMemo(result.profile, remoteProfile, id) : result.profile;
    const list = validArrangeLists.get(id);
    if (list === void 0) return selected;
    const hit = overlaid.get(selected);
    if (hit && hit.list === list) return hit.profile;
    const profile = overlayProfileArrange(selected, list);
    overlaid.set(selected, { list, profile });
    return profile;
  }
  function subscribeRemoteHistRefresh(callback) {
    subscribers.add(callback);
    return () => subscribers.delete(callback);
  }
  function dispose() {
    disposed = true;
    for (const timer of retries.values()) clearTimeoutImpl(timer);
    retries.clear();
    subscribers.clear();
  }
  return {
    load: load2,
    peek,
    selfId: () => remoteSelfId,
    loadRemoteSelf: loadRemoteSelf2,
    invalidateArrange,
    subscribeRemoteHistRefresh,
    dispose,
    resetAssetState
  };
}
var IIDX_SLOTS, IIDX_LAMPS, IIDX_DIFFS, IIDX_DAN_NAMES, INF_USER_FIELDS, remoteMemoryKey, lanAccess, refreshLanAccess, remoteLiveChanged, defaultLoader2;
var init_user_profile = __esm({
  "services/user-profile.js"() {
    init_config2();
    init_arrange();
    init_arrange2();
    init_live_fresh();
    init_user_hist();
    init_remote_recent();
    init_recent_data();
    init_asset_cache();
    init_helpers();
    init_variants();
    init_song_pipeline();
    IIDX_SLOTS = Object.freeze({
      SPB: "BEGINNER",
      SPN: "NORMAL",
      SPH: "HYPER",
      SPA: "ANOTHER",
      SPL: "LEGGENDARIA",
      DPN: "NORMAL",
      DPH: "HYPER",
      DPA: "ANOTHER",
      DPL: "LEGGENDARIA"
    });
    IIDX_LAMPS = Object.freeze({ NP: 0, F: 1, AC: 2, EC: 3, NC: 4, HC: 5, EX: 6, FC: 7, PFC: 7 });
    IIDX_DIFFS = Object.freeze({ BEGINNER: 0, NORMAL: 1, HYPER: 2, ANOTHER: 3, LEGGENDARIA: 4 });
    IIDX_DAN_NAMES = Object.freeze(["\u4E03\u7D1A", "\u516D\u7D1A", "\u4E94\u7D1A", "\u56DB\u7D1A", "\u4E09\u7D1A", "\u4E8C\u7D1A", "\u4E00\u7D1A", "\u521D\u6BB5", "\u4E8C\u6BB5", "\u4E09\u6BB5", "\u56DB\u6BB5", "\u4E94\u6BB5", "\u516D\u6BB5", "\u4E03\u6BB5", "\u516B\u6BB5", "\u4E5D\u6BB5", "\u5341\u6BB5", "\u4E2D\u4F1D", "\u7686\u4F1D"]);
    INF_USER_FIELDS = ["dj_name", "star", "native_star", "ereter_star", "r_star", "sp_cpi", "sp_star", "sp_rank", "dp_rank"];
    remoteMemoryKey = "ohSorry.remoteSelf";
    lanAccess = null;
    refreshLanAccess = null;
    remoteLiveChanged = null;
    defaultLoader2 = createUserProfileLoader(globalThis.fetch, { arrange: true, onRemoteLiveChanged: () => remoteLiveChanged?.() });
  }
});

// services/charts.js
var init_charts = __esm({
  "services/charts.js"() {
    init_loaders();
    init_variants();
  }
});

// services/inf-dp-analysis.js
var init_inf_dp_analysis = __esm({
  "services/inf-dp-analysis.js"() {
  }
});

// services/weakness.js
var init_weakness = __esm({
  "services/weakness.js"() {
    init_charts();
    init_loaders();
    init_user_profile();
    init_inf_dp_analysis();
    init_inf_dp_analysis();
  }
});

// pages/grid-shelf.js
init_i18n();
init_ui_lang();
init_config();
init_helpers();

// legacy/services/loaders.js
init_config();
init_helpers();
init_asset_cache();
init_config2();

// pages/grid-shelf.js
init_loaders();

// services/grid-data.js
init_loaders();
init_helpers();
init_variants();
init_loaders();
init_user_profile();
init_charts();
init_asset_cache();
init_song_pipeline();
function songsByNorm(songsById, normFn) {
  const byNorm = /* @__PURE__ */ new Map();
  for (const rec of songsById.values()) {
    const k = normFn(rec.title);
    if (!k) continue;
    if (!byNorm.has(k)) byNorm.set(k, []);
    byNorm.get(k).push(rec);
    if (/[Øø]/.test(rec.title)) {
      const alt = normFn(rec.title.replace(/[Øø]/g, "O"));
      if (alt && alt !== k) {
        if (!byNorm.has(alt)) byNorm.set(alt, []);
        byNorm.get(alt).push(rec);
      }
    }
  }
  return byNorm;
}
function infChartUniverse({ songsById, textageMeta, ratingData, normFn }) {
  const songs = textageMeta && textageMeta.songs;
  if (!songsById || !songs) return [];
  const byNorm = songsByNorm(songsById, normFn);
  const stripHtml = (s) => (s || "").replace(/<[^>]*>/g, "");
  const DP = [
    { tk: "DN", diff: "NORMAL", col: "ac" },
    { tk: "DH", diff: "HYPER", col: "ac" },
    { tk: "DA", diff: "ANOTHER", col: "ac" },
    { tk: "DX", diff: "LEGGENDARIA", col: "legen" }
  ];
  const zasaByKey = /* @__PURE__ */ new Map();
  if (ratingData && Array.isArray(ratingData.ratings)) {
    for (const r of ratingData.ratings) {
      if (!r.title || !r.diff || typeof r.zasaLevel !== "number") continue;
      const kk = ratingKeyOf(r, normFn, { source: "AC" });
      if (!kk) continue;
      if (!zasaByKey.has(kk)) zasaByKey.set(kk, r.zasaLevel);
    }
  }
  const out = [], seen = /* @__PURE__ */ new Set();
  for (const cands of byNorm.values()) {
    for (const rec of cands) {
      const id = resolveChartId(rec, songs, normFn, { source: "INF" });
      const tx = id && songs[id];
      if (!tx?.levels) continue;
      const title = stripHtml(tx.title);
      for (const d of DP) {
        const gameLevel = tx.levels[d.tk];
        if (!(gameLevel >= 1 && gameLevel <= 12) || !(rec[d.col] & 2)) continue;
        const key2 = variantChartKey(title, d.diff, id, normFn);
        if (!key2 || seen.has(key2)) continue;
        seen.add(key2);
        const rk = ratingKeyOf({ title, diff: d.diff, textage_song_id: id }, normFn);
        out.push({ title, diff: d.diff, gameLevel, level: rk ? zasaByKey.get(rk) ?? null : null, textage_song_id: id });
      }
    }
  }
  return out;
}
function spChartUniverse({ songsById, textageMeta, normFn }, opts) {
  const mask = opts && opts.ac ? 1 : 2;
  const level = opts && typeof opts.level === "number" ? opts.level : 12;
  const songs = textageMeta && textageMeta.songs;
  if (!songsById || !songs) return [];
  const byNorm = songsByNorm(songsById, normFn);
  const stripHtml = (s) => (s || "").replace(/<[^>]*>/g, "");
  const SP = [
    { tk: "SN", diff: "NORMAL", col: "ac" },
    { tk: "SH", diff: "HYPER", col: "ac" },
    { tk: "SA", diff: "ANOTHER", col: "ac" },
    { tk: "SX", diff: "LEGGENDARIA", col: "legen" }
  ];
  const out = [], seen = /* @__PURE__ */ new Set();
  for (const cands of byNorm.values()) {
    for (const rec of cands) {
      const id = resolveChartId(rec, songs, normFn, { source: mask === 1 ? "AC" : "INF" });
      const tx = id && songs[id];
      if (!tx?.levels) continue;
      const title = stripHtml(tx.title);
      for (const d of SP) {
        const gameLevel = tx.levels[d.tk];
        if (gameLevel !== level || !(rec[d.col] & mask)) continue;
        const key2 = variantChartKey(title, d.diff, id, normFn);
        if (!key2 || seen.has(key2)) continue;
        seen.add(key2);
        out.push({ title, diff: d.diff, gameLevel, textage_song_id: id });
      }
    }
  }
  return out;
}
function growthDpUniverse({ environment, songsById, textageMeta, ratingData, zasaData, normFn }) {
  const songs = textageMeta?.songs || {};
  if (environment === "INF") {
    return infChartUniverse({ songsById, textageMeta: { songs }, ratingData, normFn }).filter((row) => !isInfVariantSong(2, { title: row.title, textageSongId: row.textage_song_id }, normFn));
  }
  if (environment !== "AC") throw new TypeError("environment must be AC or INF");
  const charts = Array.isArray(zasaData?.charts) ? zasaData.charts : Array.isArray(zasaData) ? zasaData : [];
  return charts.map((row) => {
    const id = resolveChartId(row, songs, normFn, { source: "AC" });
    const field = { NORMAL: "DN", HYPER: "DH", ANOTHER: "DA", LEGGENDARIA: "DX" }[row?.diff];
    return { ...row, textage_song_id: id, gameLevel: row?.gameLevel ?? songs?.[id]?.levels?.[field] };
  });
}

// pages/grid-shelf.js
init_user_profile();
init_service_status();

// services/grid-stale.js
init_config2();
init_user_profile();

// legacy/user/logic/staleProbe.js
init_config();

// legacy/services/api.js
init_config();
init_helpers();
init_variants();
init_dbr_history();
init_asset_cache();
init_config2();
var HEADERS = {
  apikey: SUPABASE_KEY,
  Authorization: "Bearer " + SUPABASE_KEY,
  "Content-Type": "application/json"
};
var USERS_CACHE_TTL = 10 * 60 * 1e3;

// services/grid-stale.js
init_asset_cache();

// pages/grid-shelf.js
init_config2();
init_user_profile();
init_user_hist();
init_user_profile();
init_loaders();
init_loaders();
init_variants();
init_song_pipeline();

// services/shelf-overrides.js
init_asset_cache();
init_helpers();
init_variants();
init_config();
var DIFFS = /* @__PURE__ */ new Set(["NORMAL", "HYPER", "ANOTHER", "LEGGENDARIA"]);
var SP11_BUCKETS = ["S+", "S", "A+", "A", "B+", "B", "C+", "C", "D+", "D", "E", "F"];
var SOURCES = /* @__PURE__ */ new Set([
  "sp11_official",
  "sp11_model_backfill",
  "sp12_external_rank",
  "sp12_fallback_est",
  "dp_zasa",
  "dp_rating_zasa_backfill",
  "dp_inf_rating_zasa",
  "unclassified",
  "admin_override"
]);
var EMPTY_DOCUMENT = Object.freeze({ schemaVersion: 1, revision: 0, updatedAt: null, overrides: Object.freeze({}) });
var writeQueue = Promise.resolve();
var shelfDpBaseGroupCache = /* @__PURE__ */ new WeakMap();
var shelfTierIndexes = /* @__PURE__ */ new WeakMap();
var shelfTierCautions = /* @__PURE__ */ new WeakMap();
function shelfDpBaseGroups(gameLevel, zasaCharts, ratings, textageSongs) {
  if (!Array.isArray(zasaCharts) || !Array.isArray(ratings) || !textageSongs || typeof textageSongs !== "object") return [];
  let byRatings = shelfDpBaseGroupCache.get(zasaCharts);
  if (!byRatings) shelfDpBaseGroupCache.set(zasaCharts, byRatings = /* @__PURE__ */ new WeakMap());
  let byMeta = byRatings.get(ratings);
  if (!byMeta) byRatings.set(ratings, byMeta = /* @__PURE__ */ new WeakMap());
  let byLevel = byMeta.get(textageSongs);
  if (!byLevel) byMeta.set(textageSongs, byLevel = /* @__PURE__ */ new Map());
  if (byLevel.has(gameLevel)) return byLevel.get(gameLevel).slice();
  const groups = /* @__PURE__ */ new Set();
  const add = (value) => {
    if (typeof value === "number" && Number.isFinite(value)) groups.add(value);
  };
  for (const c of zasaCharts) if (c.gameLevel === gameLevel) add(c.level);
  for (const r of ratings) if (r.gameLevel === gameLevel) add(r.zasaLevel);
  let ratingIndex;
  let zasaIndex;
  for (const id of Object.keys(textageSongs)) {
    if (!/^\d+$/.test(id)) continue;
    const meta = textageSongs[id];
    const chart = [{ field: "DN", diff: "NORMAL" }, { field: "DH", diff: "HYPER" }, { field: "DA", diff: "ANOTHER" }, { field: "DX", diff: "LEGGENDARIA" }].find((item) => meta?.levels?.[item.field] === gameLevel);
    if (!chart) continue;
    if (!ratingIndex) {
      ratingIndex = /* @__PURE__ */ new Map();
      for (const row of ratings) {
        if (!row?.title || !row.diff) continue;
        const key3 = JSON.stringify([ratingKeyOf(row, normTitle, { source: "AC" }), row.diff]);
        if (!ratingIndex.has(key3)) ratingIndex.set(key3, row);
      }
      zasaIndex = /* @__PURE__ */ new Map();
      for (const row of zasaCharts) {
        if (!row?.title || !row.diff) continue;
        const key3 = JSON.stringify([normTitle(row.title), row.diff]);
        if (!zasaIndex.has(key3)) zasaIndex.set(key3, row);
      }
    }
    const title = String(meta.title || "").replace(/<[^>]*>/g, "");
    const key2 = ratingKeyOf({ title, diff: chart.diff, textage_song_id: id }, normTitle);
    const rating = ratingIndex.get(JSON.stringify([key2, chart.diff]));
    add(rating?.zasaLevel);
    add(zasaIndex.get(JSON.stringify([normTitle(title), chart.diff]))?.level);
  }
  const result = [...groups];
  byLevel.set(gameLevel, result);
  return result.slice();
}
var displayResults = { objects: /* @__PURE__ */ new WeakMap(), primitives: /* @__PURE__ */ new Map() };
var displayDpCache = /* @__PURE__ */ new WeakMap();
function prepareShelfDisplay({ zasaCharts, ratings, textageSongs, sp11Tier, sp12Tier, normFn = normTitle } = {}) {
  const inputs = [zasaCharts, ratings, textageSongs, sp11Tier, sp12Tier, normFn];
  let resultNode = displayResults;
  for (const input of inputs) {
    const objectKey = input !== null && (typeof input === "object" || typeof input === "function");
    const children = objectKey ? resultNode.objects : resultNode.primitives;
    let next = children.get(input);
    if (!next) children.set(input, next = { objects: /* @__PURE__ */ new WeakMap(), primitives: /* @__PURE__ */ new Map() });
    resultNode = next;
  }
  if (resultNode.result) return resultNode.result;
  const dpAllowedByLevel = /* @__PURE__ */ new Map(), spAllowedByLevel = /* @__PURE__ */ new Map(), spHardByLevel = /* @__PURE__ */ new Map(), spHardCautionByLevel = /* @__PURE__ */ new Map();
  const dpReady = Array.isArray(zasaCharts) && Array.isArray(ratings) && textageSongs && typeof textageSongs === "object";
  let dpLevels;
  if (dpReady) {
    let byRatings = displayDpCache.get(zasaCharts);
    if (!byRatings) displayDpCache.set(zasaCharts, byRatings = /* @__PURE__ */ new WeakMap());
    let bySongs = byRatings.get(ratings);
    if (!bySongs) byRatings.set(ratings, bySongs = /* @__PURE__ */ new WeakMap());
    dpLevels = bySongs.get(textageSongs);
    if (!dpLevels) bySongs.set(textageSongs, dpLevels = /* @__PURE__ */ new Map());
  }
  for (const level of [11, 12]) {
    let dp = dpLevels?.get(level);
    if (!dp) {
      dp = dpReady ? allowedBuckets({
        playStyle: "DP",
        gameLevel: level,
        table: "zasa",
        dpBaseGroups: shelfDpBaseGroups(level, zasaCharts, ratings, textageSongs)
      }) : [];
      dpLevels?.set(level, dp);
    }
    dpAllowedByLevel.set(level, dp);
    const tier = level === 11 ? sp11Tier : sp12Tier?.[12] || sp12Tier;
    spAllowedByLevel.set(level, allowedBuckets({
      playStyle: "SP",
      gameLevel: level,
      table: "hard",
      sp12Ranks: tier?.hard?.ranks
    }));
    let hard;
    if (level === 11 && tier && typeof tier === "object") {
      let byNorm = shelfTierIndexes.get(tier);
      if (!byNorm) shelfTierIndexes.set(tier, byNorm = /* @__PURE__ */ new WeakMap());
      hard = byNorm.get(normFn);
      if (!hard) {
        hard = buildShelfHardIndex(tier, normFn);
        byNorm.set(normFn, hard);
      }
    } else {
      hard = buildShelfHardIndex(tier, normFn);
    }
    spHardByLevel.set(level, hard);
    spHardCautionByLevel.set(level, shelfTierCautions.get(hard) || /* @__PURE__ */ new Map());
  }
  return resultNode.result = { dpAllowedByLevel, spAllowedByLevel, spHardByLevel, spHardCautionByLevel };
}
function buildShelfHardIndex(tier, normFn) {
  const index = /* @__PURE__ */ new Map();
  const cautions = /* @__PURE__ */ new Map();
  if (Array.isArray(tier?.hard?.entries)) for (const entry of tier.hard.entries) {
    if (!entry?.title || !entry.diff || !entry.rank) continue;
    const key2 = `${normFn(entry.title)}|${entry.diff}`;
    if (!index.has(key2)) {
      index.set(key2, entry.rank);
      cautions.set(key2, entry.caution === true);
    }
  }
  shelfTierCautions.set(index, cautions);
  return index;
}
function resolveShelfDisplay({ document: document2, identity, baseValue, allowed, defaultCaution } = {}) {
  const cautionRequested = Object.prototype.hasOwnProperty.call(arguments[0] || {}, "defaultCaution");
  const key2 = makeOverrideKey(identity);
  if (!key2 || identity.gameLevel !== 11 && identity.gameLevel !== 12 || identity.playStyle === "SP" && typeof baseValue !== "string" && baseValue !== null || identity.playStyle === "DP" && typeof baseValue !== "number" && baseValue !== null) {
    return cautionRequested ? { value: baseValue, hasOverride: false, finalCaution: false } : { value: baseValue, hasOverride: false };
  }
  const overrides = document2?.overrides;
  if (!overrides || !Object.prototype.hasOwnProperty.call(overrides, key2)) {
    return cautionRequested ? { value: baseValue, hasOverride: false, finalCaution: identity.playStyle === "SP" && defaultCaution === true } : { value: baseValue, hasOverride: false };
  }
  const sp = identity.playStyle === "SP";
  const bucketId = sp ? typeof baseValue === "string" ? baseValue : "unclassified" : typeof baseValue === "number" && Number.isFinite(baseValue) ? `zasa:${baseValue}` : "unclassified";
  const permitted = Array.isArray(allowed) ? allowed : [];
  const canonical = allowedBuckets({
    ...identity,
    sp12Ranks: sp ? permitted.filter((bucket) => bucket !== "unclassified") : void 0,
    dpBaseGroups: sp ? void 0 : permitted.filter((bucket) => typeof bucket === "string" && bucket.startsWith("zasa:")).map((bucket) => Number(bucket.slice(5))).filter(Number.isFinite)
  });
  const baseCaution = defaultCaution === true;
  const result = applyShelfOverride(
    { key: key2, bucketId, source: "unclassified", caution: baseCaution },
    document2,
    permitted.filter((bucket) => canonical.includes(bucket))
  );
  const finalCaution = cautionRequested ? result.finalCaution : void 0;
  if (!result.hasOverride) return cautionRequested ? { value: baseValue, hasOverride: false, finalCaution } : { value: baseValue, hasOverride: false };
  if (result.finalBucketId === "unclassified") return cautionRequested ? { value: null, hasOverride: true, finalCaution } : { value: null, hasOverride: true };
  return cautionRequested ? { value: sp ? result.finalBucketId : Number(result.finalBucketId.slice(5)), hasOverride: true, finalCaution } : { value: sp ? result.finalBucketId : Number(result.finalBucketId.slice(5)), hasOverride: true };
}
function resolveShelfRank({ entry, fallbackEntry, gauge, ranks = [], allowFallback = true } = {}) {
  const rankByNum = /* @__PURE__ */ new Map();
  const external = entry != null;
  const estimate = !external && allowFallback ? fallbackEntry?.est?.[gauge] || fallbackEntry?.[gauge] : null;
  const rank = external ? entry.rank : estimate?.finalRank;
  const rankIndex = ranks.indexOf(rank);
  if (rankIndex < 0) return { rkNum: null, caution: external && entry.caution === true, est: false, rankByNum };
  const rkNum = (ranks.length - rankIndex) * 10;
  rankByNum.set(rkNum, rank);
  return { rkNum, caution: external && entry.caution === true, est: !external, rankByNum };
}
function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function validText(value) {
  return typeof value === "string" && value.length > 0 && !/[\u0000-\u001f\u007f-\u009f]/u.test(value);
}
function validIdentity(identity) {
  return isRecord(identity) && validText(identity.textageSongId) && (identity.playStyle === "SP" || identity.playStyle === "DP") && DIFFS.has(identity.diff) && (identity.gameLevel === 11 || identity.gameLevel === 12) && (identity.playStyle === "SP" && (identity.table === "hard" || identity.table === "normal") || identity.playStyle === "DP" && identity.table === "zasa");
}
function documentTimestamp(value) {
  return value === null || typeof value === "string" && !Number.isNaN(Date.parse(value));
}
function normalizeAllowed(allowed) {
  if (Array.isArray(allowed)) return allowed;
  return isRecord(allowed) && Array.isArray(allowed.buckets) ? allowed.buckets : [];
}
function makeOverrideKey(identity) {
  if (!validIdentity(identity)) return null;
  return JSON.stringify([identity.textageSongId, identity.playStyle, identity.diff, identity.gameLevel, identity.table]);
}
function parseOverrideKey(key2) {
  if (typeof key2 !== "string") return null;
  try {
    const parts = JSON.parse(key2);
    if (!Array.isArray(parts) || parts.length !== 5) return null;
    const [textageSongId, playStyle, diff, gameLevel, table] = parts;
    const identity = { textageSongId, playStyle, diff, gameLevel, table };
    return validIdentity(identity) && makeOverrideKey(identity) === key2 ? identity : null;
  } catch {
    return null;
  }
}
function allowedBuckets(context) {
  if (!isRecord(context)) return [];
  const { playStyle, gameLevel, table } = context;
  if (playStyle !== "SP" && playStyle !== "DP" || gameLevel !== 11 && gameLevel !== 12) return [];
  if (playStyle === "SP" && (table !== "hard" && table !== "normal")) return [];
  if (playStyle === "DP" && table !== "zasa") return [];
  if (playStyle === "SP" && gameLevel === 11) return [...SP11_BUCKETS];
  if (playStyle === "SP") {
    if (!Array.isArray(context.sp12Ranks)) return [];
    const ranks = [];
    for (const rank of context.sp12Ranks) {
      if (validText(rank) && !ranks.includes(rank)) ranks.push(rank);
    }
    return [...ranks, "unclassified"];
  }
  if (!Array.isArray(context.dpBaseGroups)) return [];
  const groups = [];
  for (const value of context.dpBaseGroups) {
    if (typeof value !== "number" || !Number.isFinite(value)) return [];
    const bucket = `zasa:${String(value)}`;
    if (!groups.includes(bucket)) groups.push(bucket);
  }
  return [...groups, "unclassified"];
}
function validateOverrideDocument(doc) {
  if (!isRecord(doc) || doc.schemaVersion !== 1 || !Number.isSafeInteger(doc.revision) || doc.revision < 0 || !documentTimestamp(doc.updatedAt) || !isRecord(doc.overrides)) {
    return { valid: false, reason: "invalid_document" };
  }
  for (const key2 of Object.keys(doc.overrides)) {
    const identity = parseOverrideKey(key2);
    const row = doc.overrides[key2];
    const hasCaution = isRecord(row) && Object.prototype.hasOwnProperty.call(row, "caution");
    if (!identity || !isRecord(row) || typeof row.bucketId !== "string" || !validText(row.updatedBy) || identity.playStyle === "DP" && hasCaution || identity.playStyle === "SP" && hasCaution && typeof row.caution !== "boolean" || typeof row.updatedAt !== "string" || Number.isNaN(Date.parse(row.updatedAt))) {
      return { valid: false, reason: "invalid_document" };
    }
  }
  return { valid: true, document: doc };
}
function applyShelfOverride(base, doc, allowed) {
  const allowedList = normalizeAllowed(allowed);
  const identity = parseOverrideKey(base?.key);
  const baseBucketId = base?.bucketId;
  const baseSource = base?.source;
  const baseCaution = base?.caution === true;
  let overrideBucketId = null;
  let overrideCaution = null;
  let hasOverride = false;
  if (isRecord(base) && typeof base.key === "string" && parseOverrideKey(base.key) && validateOverrideDocument(doc).valid && isRecord(doc.overrides) && Object.prototype.hasOwnProperty.call(doc.overrides, base.key)) {
    const row = doc.overrides[base.key];
    if (isRecord(row) && allowedList.includes(row.bucketId)) {
      overrideBucketId = row.bucketId;
      if (identity.playStyle === "SP" && Object.prototype.hasOwnProperty.call(row, "caution") && typeof row.caution === "boolean") overrideCaution = row.caution;
      hasOverride = true;
    }
  }
  const finalBucketId = hasOverride ? overrideBucketId : baseBucketId;
  const finalSource = hasOverride ? "admin_override" : baseSource;
  const finalCaution = identity?.playStyle === "SP" ? overrideCaution === null ? baseCaution : overrideCaution : false;
  return {
    ...base,
    baseBucketId,
    baseSource,
    overrideBucketId,
    finalBucketId,
    finalSource: SOURCES.has(finalSource) ? finalSource : baseSource,
    hasOverride,
    baseCaution: identity?.playStyle === "SP" ? baseCaution : false,
    overrideCaution: identity?.playStyle === "SP" ? overrideCaution : null,
    finalCaution
  };
}

// pages/grid-shelf.js
var shelfRankResolver = typeof resolveShelfRank === "function" ? resolveShelfRank : (input) => {
  const rankByNum = /* @__PURE__ */ new Map();
  const external = input.entry != null;
  const estimate = !external && input.allowFallback ? input.fallbackEntry?.est?.[input.gauge] || input.fallbackEntry?.[input.gauge] : null;
  const rank = external ? input.entry.rank : estimate?.finalRank;
  const index = input.ranks.indexOf(rank);
  if (index < 0) return { rkNum: null, caution: external && input.entry.caution === true, est: false, rankByNum };
  const rkNum = (input.ranks.length - index) * 10;
  rankByNum.set(rkNum, rank);
  return { rkNum, caution: external && input.entry.caution === true, est: !external, rankByNum };
};
function isVariantInfRow(row, isInfFormat) {
  if (!isInfFormat || !row) return false;
  return isInfVariantSong(2, {
    title: row.title,
    textageSongId: row.textage_song_id ?? row.textageSongId
  }, normTitle);
}
function buildSpList(gauge, universe, tierData, level, useFallback, adminUnion = false, deps = {}) {
  const {
    normTitle: normTitle2,
    resolveChartId: resolveChartId2,
    textageSongs,
    isInfFormat,
    spUserById,
    spUserByKey,
    spChartsFiltered,
    spChartsRaw,
    spFallbackByKey,
    spFallbackRaw
  } = deps;
  const tbl = tierData && tierData[gauge] || {};
  const ranks = tbl.ranks || [];
  const rankByNum = /* @__PURE__ */ new Map();
  const tierByKey = /* @__PURE__ */ new Map();
  for (const e of tbl.entries || []) {
    if (e && e.title && e.diff) tierByKey.set(normTitle2(e.title) + "|" + e.diff, e);
  }
  const tierFirstByKey = adminUnion ? /* @__PURE__ */ new Map() : null;
  if (adminUnion) {
    (tbl.entries || []).forEach((row, index) => {
      if (!row || !row.diff) return;
      for (const source of ["AC", "INF"]) {
        const id = resolveChartId2(row, textageSongs, normTitle2, { source });
        if (id == null || String(id) === "") continue;
        const key2 = JSON.stringify([String(id), row.diff]);
        let bySource = tierFirstByKey.get(key2);
        if (!bySource) tierFirstByKey.set(key2, bySource = /* @__PURE__ */ new Map());
        if (!bySource.has(source)) bySource.set(source, { row, index });
      }
    });
  }
  const fallbackFirstByKey = adminUnion && useFallback && spFallbackByKey ? /* @__PURE__ */ new Map() : null;
  if (fallbackFirstByKey) {
    (spFallbackRaw?.entries || []).forEach((row, index) => {
      if (!row || !row.diff) return;
      for (const source of ["AC", "INF"]) {
        const id = resolveChartId2(row, textageSongs, normTitle2, { source });
        if (id == null || String(id) === "") continue;
        const key2 = JSON.stringify([String(id), row.diff]);
        let bySource = fallbackFirstByKey.get(key2);
        if (!bySource) fallbackFirstByKey.set(key2, bySource = /* @__PURE__ */ new Map());
        if (!bySource.has(source)) bySource.set(source, { row, index });
      }
    });
  }
  const seen = /* @__PURE__ */ new Set();
  const mk = (title, diff, rkNum, caution, est, original) => {
    const originalId = resolveChartId2(original, textageSongs, normTitle2, { source: original.__adminSources?.includes("AC") ? "AC" : original.__adminSources?.includes("INF") ? "INF" : isInfFormat ? "INF" : "AC" });
    const u = adminUnion && originalId ? spUserById.get(JSON.stringify([String(originalId), diff, level])) : adminUnion && !original.__adminSources ? original : spUserByKey.get(normTitle2(title) + "|" + diff);
    return {
      title,
      diff,
      gameLevel: level,
      __rk: rkNum,
      __caution: caution === true,
      __est: !!est,
      textage_song_id: original.textage_song_id,
      lampNum: u ? u.lampNum : 0,
      lamp: u ? u.lamp : "NP",
      exScore: u && typeof u.exScore === "number" ? u.exScore : 0,
      djLevel: u ? u.djLevel || "" : "",
      noteCount: u && typeof u.noteCount === "number" ? u.noteCount : 0
    };
  };
  const adminChartIds = adminUnion ? /* @__PURE__ */ new Map() : null;
  const chartIdForSource = (chart, source) => {
    let bySource = adminChartIds.get(chart);
    if (!bySource) adminChartIds.set(chart, bySource = /* @__PURE__ */ new Map());
    if (!bySource.has(source)) bySource.set(source, resolveChartId2(chart, textageSongs, normTitle2, { source }));
    return bySource.get(source);
  };
  const firstAdminRow = (index, chart) => {
    const candidates = [];
    for (const source of chart.__adminSources || []) {
      const id = chartIdForSource(chart, source);
      if (id == null || String(id) === "") continue;
      const bySource = index.get(JSON.stringify([String(id), chart.diff]));
      const candidate = bySource?.get(source);
      if (candidate) candidates.push(candidate);
    }
    if (!candidates.length) return null;
    candidates.sort((a, b) => a.index - b.index);
    return candidates[0].row;
  };
  const rkNumFor = (key2, chart) => {
    const e = adminUnion ? firstAdminRow(tierFirstByKey, chart) : tierByKey.get(key2);
    const estRow = !e && useFallback && spFallbackByKey ? adminUnion ? firstAdminRow(fallbackFirstByKey, chart) : spFallbackByKey?.get(key2) : null;
    const resolved = shelfRankResolver({ entry: e, fallbackEntry: estRow, gauge, ranks, allowFallback: useFallback });
    for (const [num, rank] of resolved.rankByNum) rankByNum.set(num, rank);
    return resolved;
  };
  const list = [];
  for (const c of Array.isArray(universe) ? universe : []) {
    if (!c || c.gameLevel !== level || !c.title || !c.diff) continue;
    if (!adminUnion && isVariantInfRow(c, isInfFormat)) continue;
    const resolvedId = adminUnion ? resolveChartId2(c, textageSongs, normTitle2, { source: c.__adminSources?.includes("AC") ? "AC" : "INF" }) : null;
    const k = adminUnion && resolvedId ? JSON.stringify([String(resolvedId), c.diff, c.gameLevel]) : normTitle2(c.title) + "|" + c.diff;
    if (seen.has(k)) continue;
    seen.add(k);
    const r = rkNumFor(k, c);
    list.push(mk(c.title, c.diff, r.rkNum, r.caution, r.est, c));
  }
  for (const c of adminUnion ? Array.isArray(spChartsRaw) ? spChartsRaw : [] : spChartsFiltered) {
    if (!c || c.gameLevel !== level || !c.title || !c.diff) continue;
    if (!adminUnion && isVariantInfRow(c, isInfFormat)) continue;
    const resolvedId = adminUnion ? resolveChartId2(c, textageSongs, normTitle2, { source: isInfFormat ? "INF" : "AC" }) : null;
    const k = adminUnion && resolvedId ? JSON.stringify([String(resolvedId), c.diff, c.gameLevel]) : normTitle2(c.title) + "|" + c.diff;
    if (seen.has(k)) continue;
    seen.add(k);
    const r = rkNumFor(k, c);
    list.push(mk(c.title, c.diff, r.rkNum, r.caution, r.est, c));
  }
  return { list, rankByNum };
}

// functions/_shared/coach-sp-shelf.js
init_charts();
init_variants();
init_helpers();

// functions/_shared/coach-sp-inputs.js
init_charts();
init_weakness();
init_service_status();
init_loaders();
init_helpers();

// functions/_shared/coach-sp-shelf.js
init_song_pipeline();
init_service_status();
var GROWTH_DIFFS = ["NORMAL", "HYPER", "ANOTHER", "LEGGENDARIA"];
function growthSongIndex(songs) {
  const byTextage = /* @__PURE__ */ new Map();
  const rows = songs instanceof Map ? [...songs.values()] : Array.isArray(songs) ? songs : Object.values(songs || {});
  for (const song of rows) if (song?.textage_song_id != null && song?.song_id != null) {
    const key2 = String(song.textage_song_id);
    if (!byTextage.has(key2)) byTextage.set(key2, String(song.song_id));
  }
  return byTextage;
}
function growthBand(value) {
  return Number.isFinite(value) ? value.toFixed(1) : null;
}
function makeGrowthMode(order) {
  return { order, totals: Object.fromEntries(order.map((key2) => [key2, 0])), tiers: {} };
}
function addGrowthChart(mode, chart, bucket, songByTextage, key2) {
  if (!bucket) return;
  mode.totals[bucket] = (mode.totals[bucket] || 0) + 1;
  const songId = chart?.textage_song_id == null ? null : songByTextage.get(String(chart.textage_song_id));
  if (songId != null) mode.tiers[`${songId}|${key2}`] = bucket;
}
function buildGrowthShelf({ environment, songs, textageMeta, ratingData, zasaData, spTier12, spFallback, overrides, serviceStatus } = {}) {
  const normFn = normTitle;
  const songsById = songs instanceof Map ? songs : new Map((Array.isArray(songs) ? songs : Object.values(songs || {})).filter((song) => song?.song_id != null).map((song) => [String(song.song_id), song]));
  const songByTextage = growthSongIndex(songs);
  const textageSongs = textageMeta?.songs || textageMeta || {};
  const notIn = buildNotInKeySet(serviceStatus, normFn);
  const isInf = environment === "INF";
  if (environment !== "AC" && environment !== "INF") throw new TypeError("environment must be AC or INF");
  const zasaCharts = Array.isArray(zasaData?.charts) ? zasaData.charts : Array.isArray(zasaData) ? zasaData : [];
  if (!Array.isArray(ratingData?.ratings)) throw new TypeError("ratingData.ratings must be an array");
  const ratings = ratingData.ratings;
  const tier12 = spTier12?.[12] || spTier12 || {};
  const ratingZasa = /* @__PURE__ */ new Map();
  for (const row of ratings) if (row?.title && row?.diff && typeof row.zasaLevel === "number")
    ratingZasa.set(`${normFn(row.title)}|${row.diff}`, row.zasaLevel);
  const dpUniverse = growthDpUniverse({ environment, songsById, textageMeta: { songs: textageSongs }, ratingData, zasaData, normFn });
  const dp = makeGrowthMode([]);
  const preparedDp = prepareShelfDisplay({ zasaCharts, ratings, textageSongs, sp12Tier: tier12, normFn });
  let dpUnmatched = 0;
  const seenDp = /* @__PURE__ */ new Set();
  for (const row of dpUniverse) {
    if (!row?.title || !GROWTH_DIFFS.includes(row.diff) || row.gameLevel !== 12) continue;
    if (isNotIn(notIn, normFn, row.title, slotOf(row.diff, false))) continue;
    const id = row.textage_song_id ?? resolveChartId(row, textageSongs, normFn, { source: isInf ? "INF" : "AC" });
    if (id == null || !variantChartKey(row.title, row.diff, id, normFn)) continue;
    const unique = `${id}|${row.diff}`;
    if (seenDp.has(unique)) continue;
    seenDp.add(unique);
    const rating = ratingZasa.get(`${normFn(row.title)}|${row.diff}`);
    const raw = row.level;
    const value = typeof rating === "number" && (raw === 11 || raw === 12) ? rating : raw;
    const identity = { playStyle: "DP", gameLevel: 12, table: "zasa", textageSongId: String(id), diff: row.diff };
    const overrideResult = resolveShelfDisplay({
      document: overrides,
      identity,
      baseValue: value,
      allowed: preparedDp.dpAllowedByLevel.get(12)
    });
    const bucket = growthBand(overrideResult.value);
    if (!bucket) continue;
    if (!dp.order.includes(bucket)) dp.order.push(bucket);
    addGrowthChart(dp, { ...row, textage_song_id: id }, bucket, songByTextage, { NORMAL: 1, HYPER: 2, ANOTHER: 3, LEGGENDARIA: 4 }[row.diff]);
    if (!songByTextage.has(String(id))) dpUnmatched++;
  }
  dp.order.sort((a, b) => Number(a) - Number(b));
  const ranks = tier12?.hard?.ranks || [];
  const spOrder = [...ranks].reverse().flatMap((rank) => [`\uC9C0\uB825${String(rank).replaceAll("+", "\uFF0B")}`, `\uAC1C\uC778\uCC28${String(rank).replaceAll("+", "\uFF0B")}`]);
  const sp = makeGrowthMode(spOrder);
  const rawUniverse = spChartUniverse({ songsById, textageMeta: { songs: textageSongs }, normFn }, { ac: !isInf, level: 12 });
  const universe = isInf ? rawUniverse.filter((chart) => !isInfVariantSong(2, { title: chart.title, textageSongId: chart.textage_song_id }, normFn)) : rawUniverse;
  const fallbackByKey = /* @__PURE__ */ new Map();
  for (const entry of spFallback?.entries || []) if (entry?.title && entry?.diff && entry.est)
    fallbackByKey.set(`${normFn(entry.title)}|${entry.diff}`, entry.est);
  const built = buildSpList("hard", universe, tier12, 12, true, false, {
    normTitle: normFn,
    resolveChartId,
    textageSongs,
    isInfFormat: isInf,
    spUserById: /* @__PURE__ */ new Map(),
    spUserByKey: /* @__PURE__ */ new Map(),
    spChartsFiltered: [],
    spChartsRaw: [],
    spFallbackByKey: fallbackByKey,
    spFallbackRaw: spFallback
  });
  const display = prepareShelfDisplay({ sp12Tier: tier12, textageSongs, normFn });
  const allowed = display.spAllowedByLevel.get(12);
  let spUnmatched = 0;
  const seenSp = /* @__PURE__ */ new Set();
  for (const chart of built.list) {
    const id = chart.textage_song_id;
    const unique = `${id}|${chart.diff}`;
    if (seenSp.has(unique) || !GROWTH_DIFFS.includes(chart.diff)) continue;
    seenSp.add(unique);
    const base = built.rankByNum.get(chart.__rk) ?? null;
    const identity = { playStyle: "SP", gameLevel: 12, table: "hard", textageSongId: id == null ? null : String(id), diff: chart.diff };
    const result = resolveShelfDisplay({ document: overrides, identity, baseValue: base, allowed, defaultCaution: chart.__caution });
    if (!result.value) continue;
    const bucket = `${result.finalCaution ? "\uAC1C\uC778\uCC28" : "\uC9C0\uB825"}${String(result.value).replaceAll("+", "\uFF0B")}`;
    addGrowthChart(sp, chart, bucket, songByTextage, { NORMAL: 1, HYPER: 2, ANOTHER: 3, LEGGENDARIA: 4 }[chart.diff]);
    if (id == null || !songByTextage.has(String(id))) spUnmatched++;
  }
  return { dp, sp, unmatched: { dp: dpUnmatched, sp: spUnmatched } };
}
export {
  buildGrowthShelf
};
