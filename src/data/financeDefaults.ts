export interface FinanceInputs {
  netSalary: string
  personalTaxRate: string
  insuranceRate: string
  dmsPerEmployee: string
  otherEmployeeCosts: string
  fixedTeamCosts: string
  outsourcingCost: string
  monthlyBudget: string
}

export const emptyFinanceInputs: FinanceInputs = {
  netSalary: '',
  personalTaxRate: '',
  insuranceRate: '',
  dmsPerEmployee: '',
  otherEmployeeCosts: '',
  fixedTeamCosts: '',
  outsourcingCost: '',
  monthlyBudget: '',
}
