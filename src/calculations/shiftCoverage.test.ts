import { describe, expect, it } from 'vitest'
import { sourceData } from '../data'
import { calculateShiftCoverage } from './shiftCoverage'

describe('shift coverage', () => {
  it('uses source 48 useful hours and 7 hours per shift', () => {
    expect(sourceData.staffingAssumptions.usefulWorkHoursRequiredPerDay).toBe(48)
    expect(sourceData.staffingAssumptions.usefulHoursPerManagerShift).toBe(7)
    expect(sourceData.currentTeam.managersOnContractorStaff).toBe(12)
    expect(sourceData.currentTeam.averageManagersPerShift).toBe(9.2)
  })

  it('recalculates load, capacity, difference, and status at 1, 7, and 12', () => {
    const min = calculateShiftCoverage(1)
    const boundary = calculateShiftCoverage(7)
    const max = calculateShiftCoverage(12)

    expect(min.loadPerManager).toBe(48 / 1)
    expect(min.shiftCapacity).toBe(7)
    expect(min.difference).toBe(7 - 48)
    expect(min.status).toBe('deficit')

    expect(boundary.loadPerManager).toBe(48 / 7)
    expect(boundary.shiftCapacity).toBe(49)
    expect(boundary.difference).toBe(1)
    expect(boundary.status).toBe('minimum')

    expect(max.loadPerManager).toBe(48 / 12)
    expect(max.shiftCapacity).toBe(84)
    expect(max.difference).toBe(36)
    expect(max.status).toBe('reserve')
  })

  it('rejects values outside 1 to 12', () => {
    expect(() => calculateShiftCoverage(0)).toThrow(/greater than zero|between 1 and 12/)
    expect(() => calculateShiftCoverage(13)).toThrow(/between 1 and 12/)
    expect(() => calculateShiftCoverage(7.5)).toThrow(/integer/)
  })
})
