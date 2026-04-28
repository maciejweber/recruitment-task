import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { TreeProvider } from './context/TreeContext'
import { ExpandProvider } from './context/ExpandContext'
import Home from './pages/Home'
import TreeView from './pages/TreeView'
import NodeDetail from './pages/NodeDetail'

function App() {
  return (
    <TreeProvider>
      <ExpandProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/tree" element={<TreeView />} />
            <Route path="/tree/*" element={<NodeDetail />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </ExpandProvider>
    </TreeProvider>
  )
}

export default App
