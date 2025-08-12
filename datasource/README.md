# 数据源转换工具
[数据来源](https://lbs.qq.com/service/webService/webServiceGuide/search/webServiceDistrict) 

![腾讯数据集](./img/lbs_snip.png)

这个目录包含了将Excel数据转换为JSON格式的工具脚本。       



## 文件结构

```
datasource/
├── excel/                    # Excel源文件目录
│   └── 行政区划编码表_202503028.xlsx
├── json/                     # 转换后的JSON文件目录
│   └── 行政区划编码表_202503028.json
├── excel-to-json.js         # 转换脚本
└── README.md                # 说明文档
```

## 使用方法

### 1. 下载需要转换的数据集

### 2. 运行转换脚本

#### 2.1 修改脚本文件名
![腾讯数据集](./img/change_name.png)

#### 2.2 运行脚本

使用npm脚本运行（推荐）：
```bash
pnpm run convert:excel
```

或者直接运行Node脚本：
```bash
node datasource/excel-to-json.js
```

### 2. 脚本功能

- 读取 `excel/**.xlsx` 文件
- 验证Excel文件格式（必须包含 `adcode` 和 `name` 两列）
- 将数据转换为JSON格式
- 保存到 `json/**.json` 文件

### 3. 输出格式

转换后的JSON数据为对象数组，每个对象包含两个属性：

```json
[
  {
    "adcode": 110000,
    "name": "中国,北京市"
  },
  {
    "adcode": 110100,
    "name": "中国,北京市"
  },
  {
    "adcode": 110101,
    "name": "中国,北京市,东城区"
  }
]
```

### 4. 数据验证

脚本会自动验证：
- Excel文件是否存在
- 标题行是否包含必需的列名
- adcode列是否为有效数字
- 过滤空行和无效数据

### 5. 错误处理

如果转换过程中出现错误，脚本会：
- 显示详细的错误信息
- 输出警告信息（如无效的adcode值）
- 以非零退出码退出

## 依赖要求

- Node.js >= 18
- xlsx 包（已安装）

## 注意事项

- 确保Excel文件存在于 `excel/` 目录中
- Excel文件的第一行必须是标题行，包含 `adcode` 和 `name` 列
- 脚本会自动创建 `json/` 目录（如果不存在）
- 转换过程中会显示详细的进度信息
- 脚本会自动清理数据中的双逗号问题

## 使用示例

运行示例文件查看如何使用转换后的数据：

```bash
node datasource/example-usage.js
```

示例包含以下功能：
- 根据adcode查找地区名称
- 根据地区名称查找adcode
- 获取所有省级行政区
- 获取指定省份下的所有城市
- 数据统计信息 
