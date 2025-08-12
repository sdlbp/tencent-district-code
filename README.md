# 腾讯行政区划集

[数据来源](https://lbs.qq.com/service/webService/webServiceGuide/search/webServiceDistrict)

![腾讯数据集](https://github.com/sdlbp/tencent-district-code/blob/master/datasource/img/lbs_snip.png?raw=true)


## 安装

```bash
npm install tencent-district-code -S
```

## 使用

```typescript
import {
  nestedDistrictCode,
} from "tencent-district-code";

```

数据结构

```typescript
interface DataItem {
  value: string;
  label: string;
  children?: DataItem[];
}

const data: DataItem[] = nestedDistrictCode
```

## 版本历史

| 版本 | 数据集日期       | npm发布日期 | 备注|
|----|-------------| ---- | --- |
|  250308.0.0  | 2024年03月28日 | 20250812 | |  
|    |             |  |
