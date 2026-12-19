export function assertFiniteNumber(value: number, name: string): void {
  if (!Number.isFinite(value)) {
    throw new RangeError(`${name} must be a finite number`)
  }
}

export function assertNonNegative(value: number, name: string): void {
  assertFiniteNumber(value, name)
  if (value < 0) {
    throw new RangeError(`${name} must not be negative`)
  }
}

export function assertPositive(value: number, name: string): void {
  assertFiniteNumber(value, name)
  if (value <= 0) {
    throw new RangeError(`${name} must be greater than zero`)
  }
}

export function divide(numerator: number, denominator: number, label: string): number {
  assertFiniteNumber(numerator, `${label} numerator`)
  assertFiniteNumber(denominator, `${label} denominator`)
  if (denominator === 0) {
    throw new RangeError(`${label}: division by zero`)
  }
  return numerator / denominator
}

export function percentOf(part: number, whole: number, label: string): number {
  return divide(part, whole, label) * 100
}
