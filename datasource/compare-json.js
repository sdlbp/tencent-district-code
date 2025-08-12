const fs = require('fs')
const path = require('path')

/**
 * 将编码格式统一为6位字符串
 */
function normalizeAdcode(code) {
  const str = String(code).trim()
  if (!str) return ''
  // 去掉小数点后内容（如有），并确保是整数
  const intStr = String(parseInt(str, 10))
  // adcode 通常是6位，不足则左侧补0
  return intStr.padStart(6, '0')
}

/**
 * 读取JSON文件
 */
function readJson(filePath) {
  const abs = path.resolve(filePath)
  if (!fs.existsSync(abs)) {
    throw new Error(`文件不存在: ${abs}`)
  }
  const raw = fs.readFileSync(abs, 'utf8')
  return JSON.parse(raw)
}

/**
 * 从扁平数据收集所有 adcode
 */
function collectFlatAdcodes(flatArray) {
  const adcodes = new Map()
  for (const item of flatArray) {
    if (!item) continue
    const code = normalizeAdcode(item.adcode)
    if (!code) continue
    adcodes.set(code, { adcode: code, name: item.name })
  }
  return adcodes
}

/**
 * 从嵌套数据收集所有 value（即adcode）
 */
function collectNestedValues(nestedArray) {
  const values = new Map()
  function dfs(nodes) {
    if (!Array.isArray(nodes)) return
    for (const node of nodes) {
      if (!node) continue
      const code = normalizeAdcode(node.value)
      if (code) {
        values.set(code, { value: code, label: node.label })
      }
      if (Array.isArray(node.children) && node.children.length > 0) {
        dfs(node.children)
      }
    }
  }
  dfs(nestedArray)
  return values
}

/**
 * 主执行函数
 */
function main() {
  // 可根据需要修改名称，或通过环境变量传入 NAME
  const NAME = process.env.NAME || '行政区划编码表_20250328'
  const flatFile = path.join(__dirname, 'json', `${NAME}.json`)
  const nestedFile = path.join(__dirname, 'json', `${NAME}_nested.json`)

  console.log(`读取扁平数据: ${flatFile}`)
  console.log(`读取嵌套数据: ${nestedFile}`)

  const flat = readJson(flatFile)
  const nested = readJson(nestedFile)

  const flatMap = collectFlatAdcodes(flat)
  const nestedMap = collectNestedValues(nested)

  // 差集：扁平有而嵌套没有
  const onlyInFlat = []
  for (const [code, info] of flatMap.entries()) {
    if (!nestedMap.has(code)) {
      onlyInFlat.push(info)
    }
  }
  // 差集：嵌套有而扁平没有
  const onlyInNested = []
  for (const [code, info] of nestedMap.entries()) {
    if (!flatMap.has(code)) {
      onlyInNested.push(info)
    }
  }

  // 结果输出
  const result = {
    summary: {
      flatTotal: flatMap.size,
      nestedTotal: nestedMap.size,
      onlyInFlat: onlyInFlat.length,
      onlyInNested: onlyInNested.length,
    },
    onlyInFlat, // { adcode, name }
    onlyInNested, // { value(adcode), label }
  }

  const outPath = path.join(__dirname, 'json', `diff_${NAME}.json`)
  fs.writeFileSync(outPath, JSON.stringify(result, null, 2), 'utf8')

  console.log('比较完成:')
  console.log(`  扁平总数: ${result.summary.flatTotal}`)
  console.log(`  嵌套总数: ${result.summary.nestedTotal}`)
  console.log(`  扁平有而嵌套没有: ${result.summary.onlyInFlat}`)
  console.log(`  嵌套有而扁平没有: ${result.summary.onlyInNested}`)
  console.log(`差集详情已写入: ${outPath}`)
}

if (require.main === module) {
  try {
    main()
  } catch (err) {
    console.error('比较失败:', err.message)
    process.exit(1)
  }
}

module.exports = {
  normalizeAdcode,
  collectFlatAdcodes,
  collectNestedValues,
}