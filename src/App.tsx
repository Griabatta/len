import { Header } from './components/layout/Header'
import { CurrentTeam } from './components/sections/CurrentTeam'
import { Finance } from './components/sections/Finance'
import { Overview } from './components/sections/Overview'
import { Recommendation } from './components/sections/Recommendation'
import { Scenarios } from './components/sections/Scenarios'
import { Staffing } from './components/sections/Staffing'
import { Traffic } from './components/sections/Traffic'
import { StaffingCalculatorProvider } from './state/StaffingCalculatorContext'

function App() {
  return (
    <StaffingCalculatorProvider>
      <Header />
      <main className="page">
        <Overview />
        <Traffic />
        <CurrentTeam />
        <Staffing />
        <Scenarios />
        <Finance />
        <Recommendation />
      </main>
    </StaffingCalculatorProvider>
  )
}

export default App
