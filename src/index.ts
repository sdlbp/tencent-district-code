import json from './json/20250328.json'

interface DataItem {
  value: string;
  label: string;
  children?: DataItem[];
}

const nestedDistrictCode: DataItem[] = json

export { nestedDistrictCode }
