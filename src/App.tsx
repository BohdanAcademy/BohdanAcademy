import { useEffect } from 'react'
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import { AmbientVideo } from './ambient'
import { Analytics } from './pages/Analytics'
import { ChartPage } from './pages/Chart'
import { Journal } from './pages/Journal'
import { Accounts, Calculator, ImportPage, Market, Playbook, Profile, QuickLog, ReviewPage } from './pages/More'
import { Landing, Legal, Pricing, PublicProfile, Roast } from './pages/Public'
import { Shell } from './pages/Shell'
import { Today } from './pages/Today'
import { useStore } from './store'

function DemoGate() {
  const { enterDemo } = useStore()
  const nav = useNavigate()
  useEffect(() => {
    enterDemo()
    nav('/app', { replace: true })
    // Demo starts once per visit to /demo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return null
}

export default function App() {
  return (
    <>
      <AmbientVideo />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/demo" element={<DemoGate />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/roast" element={<Roast />} />
        <Route path="/legal" element={<Legal />} />
        <Route path="/u/:handle" element={<PublicProfile />} />
        <Route path="/app" element={<Shell />}>
          <Route index element={<Today />} />
          <Route path="journal" element={<Journal book="live" />} />
          <Route path="backtest" element={<Journal book="backtest" />} />
          <Route path="chart" element={<ChartPage book="live" />} />
          <Route path="analytics" element={<Analytics book="live" />} />
          <Route path="accounts" element={<Accounts />} />
          <Route path="market" element={<Market />} />
          <Route path="calc" element={<Calculator />} />
          <Route path="import" element={<ImportPage />} />
          <Route path="log" element={<QuickLog />} />
          <Route path="playbook" element={<Playbook />} />
          <Route path="review" element={<ReviewPage />} />
          <Route path="profile" element={<Profile />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}
