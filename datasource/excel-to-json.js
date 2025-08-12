const fs = require('fs')
const path = require('path')
const XLSX = require('xlsx')

/**
 * 将Excel文件转换为JSON数据
 * @param {string} excelFilePath - Excel文件路径
 * @param {string} outputPath - 输出JSON文件路径
 */
function convertExcelToJson(excelFilePath, outputPath) {
  try {
    // 读取Excel文件
    console.log(`正在读取Excel文件: ${excelFilePath}`)
    const workbook = XLSX.readFile(excelFilePath)

    // 获取第一个工作表
    const sheetName = workbook.SheetNames[0]
    const worksheet = workbook.Sheets[sheetName]

    console.log(`工作表名称: ${sheetName}`)

    // 将工作表转换为JSON
    const jsonData = XLSX.utils.sheet_to_json(worksheet, {
      header: 1, // 使用数组格式，第一行作为标题
      defval: '', // 空单元格的默认值
      raw: false // 保持原始数据类型
    })

    // 提取标题行和数据行
    const [headers, ...rows] = jsonData

    console.log(`标题行: ${headers.join(', ')}`)
    console.log(`数据行数: ${rows.length}`)

    // 验证标题行
    if (!headers || headers.length < 2 || headers[0] !== 'adcode' || headers[1] !== 'name') {
      throw new Error('Excel文件格式不正确，需要包含 "adcode" 和 "name" 两列')
    }

    // 转换数据格式
    const result = rows
      .filter(row => row.length >= 2 && row[0] && row[1]) // 过滤空行
      .map((row, index) => {
        const adcode = row[0]
        const name = row[1]

        // 验证adcode是否为数字
        if (typeof adcode !== 'number' && isNaN(Number(adcode))) {
          console.warn(`警告: 第${index + 2}行的adcode不是有效数字: ${adcode}`)
        }

        return {
          adcode: typeof adcode === 'number' ? adcode : Number(adcode),
          name: String(name).replace(/,,+/g, ',') // 清理双逗号
        }
      })

    console.log(`有效数据行数: ${result.length}`)

    // 确保输出目录存在
    const outputDir = path.dirname(outputPath)
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true })
    }

    // 写入JSON文件
    const jsonContent = JSON.stringify(result, null, 2)
    fs.writeFileSync(outputPath, jsonContent, 'utf8')

    console.log(`转换完成！JSON文件已保存到: ${outputPath}`)
    console.log('数据示例:')
    console.log(JSON.stringify(result.slice(0, 3), null, 2))

    return result

  } catch (error) {
    console.error('转换失败:', error.message)
    throw error
  }
}

/**
 * 将扁平数据转换为嵌套结构
 * @param {Array} flatData - 扁平数据数组
 * @returns {Array} 嵌套结构数据
 */
function convertToNestedStructure(flatData) {
  // 按adcode排序，确保父级在子级之前
  const sortedData = flatData.sort((a, b) => a.adcode - b.adcode)

  // 创建映射表，用于快速查找
  const codeMap = new Map()
  const result = []

  // 第一遍：创建所有节点
  sortedData.forEach(item => {
    const adcodeStr = String(item.adcode)
    const nameParts = item.name.split(',').filter(part => part.trim())
    const label = nameParts[nameParts.length - 1] || item.name

    const node = {
      value: String(item.adcode),
      label: label,
      children: []
    }

    codeMap.set(item.adcode, node)

    // 根据adcode长度判断层级
    if (adcodeStr.length === 6) {
      // 省级
      if (adcodeStr.endsWith('0000')) {
        result.push(node)
      }
    }
  })

  // 第二遍：建立父子关系
  sortedData.forEach(item => {
    const adcodeStr = String(item.adcode)
    const currentCode = item.adcode

    if (adcodeStr.length === 6) {
      if (adcodeStr.endsWith('0000')) {
        // 省级，不需要处理
        return
      } else if (adcodeStr.endsWith('00')) {
        // 市级，查找省级父节点
        const provinceCode = Math.floor(currentCode / 10000) * 10000
        const provinceNode = codeMap.get(provinceCode)
        if (provinceNode) {
          provinceNode.children.push(codeMap.get(currentCode))
        } else {
          console.log('没有找到省级父节点', currentCode)
        }
      } else {
        // 区县级，查找市级父节点
        const cityCode = Math.floor(currentCode / 100) * 100
        const cityNode = codeMap.get(cityCode)
        if (cityNode) {
          cityNode.children.push(codeMap.get(currentCode))
        } else {
          console.log('没有找到市级父节点, 挂载到省级', currentCode)
          const provinceCode = Math.floor(currentCode / 10000) * 10000
          const provinceNode = codeMap.get(provinceCode)
          if (provinceNode) {
            provinceNode.children.push(codeMap.get(currentCode))
          } else {
            console.log('没有找到省级父节点', currentCode)
          }
        }
      }
    }
  })

  // 清理空的children数组
  function cleanEmptyChildren(nodes) {
    nodes.forEach(node => {
      if (node.children && node.children.length === 0) {
        delete node.children
      } else if (node.children) {
        cleanEmptyChildren(node.children)
      }
    })
  }

  cleanEmptyChildren(result)

  return result
}

/**
 * 主函数
 */
function main() {
  const name = '行政区划编码表_20250328'
  const excelFile = path.join(__dirname, 'excel', `${name}.xlsx`)
  const flatOutputFile = path.join(__dirname, 'json', `${name}.json`)
  const nestedOutputFile = path.join(__dirname, 'json', `${name}_nested.json`)

  // 检查Excel文件是否存在
  if (!fs.existsSync(excelFile)) {
    console.error(`Excel文件不存在: ${excelFile}`)
    console.log('请确保Excel文件存在于 datasource/excel/ 目录中')
    process.exit(1)
  }

  try {
    // 转换Excel为扁平JSON
    console.log('🔄 开始转换Excel为扁平JSON...')
    const flatData = convertExcelToJson(excelFile, flatOutputFile)

    // 转换为嵌套结构
    console.log('🔄 开始转换为嵌套结构...')
    const nestedData = convertToNestedStructure(flatData)

    // 保存嵌套结构JSON
    const nestedContent = JSON.stringify(nestedData, null, 2)
    fs.writeFileSync(nestedOutputFile, nestedContent, 'utf8')

    console.log(`✅ 嵌套结构JSON已保存到: ${nestedOutputFile}`)
    console.log('📊 嵌套结构数据示例:')
    console.log(JSON.stringify(nestedData.slice(0, 2), null, 2))

    console.log('✅ 所有转换任务完成！')
  } catch (error) {
    console.error('❌ 转换失败:', error.message)
    process.exit(1)
  }
}

// 如果直接运行此脚本，则执行主函数
if (require.main === module) {
  main()
}

module.exports = { convertExcelToJson, convertToNestedStructure }
