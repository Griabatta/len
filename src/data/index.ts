import sourceDataJson from './sourceData.json'
import type { SourceData } from '../types/sourceData'

export const sourceData: SourceData = sourceDataJson

export type { SourceData }
export { PLACEHOLDER } from './placeholders'
export { SECTIONS, getSection } from './sections'
export type { AppSection } from './sections'
