import React, { useState, useEffect } from 'react'

function App() {
  const [supabaseStatus, setSupabaseStatus] = useState('等待配置...')
  const [deepseekStatus, setDeepseekStatus] = useState('等待配置...')

  // 模拟检查服务状态
  const checkServices = async () => {
    try {
      // 这里可以添加真实的服务检查逻辑
      setSupabaseStatus('✅ 已连接 (本地模式)')
      setDeepseekStatus('✅ 已就绪 (本地模式)')
    } catch (error) {
      setSupabaseStatus('❌ 连接失败')
      setDeepseekStatus('❌ 连接失败')
    }
  }

  useEffect(() => {
    checkServices()
  }, [])

  return (
    <div style={{ 
      padding: '2rem', 
      textAlign: 'center',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white',
      minHeight: '100vh',
      fontFamily: 'Arial, sans-serif'
    }}>
      <h1>🎉 CodeBuddy 本地运行成功！</h1>
      <p>您的AI编程小伙伴已在本地准备就绪...</p>
      
      <div style={{ 
        background: 'rgba(255, 255, 255, 0.2)', 
        padding: '2rem', 
        borderRadius: '1rem',
        margin: '2rem 0'
      }}>
        <h2>环境状态</h2>
        <p>Supabase: <span style={{ color: 'lightgreen' }}>{supabaseStatus}</span></p>
        <p>DeepSeek AI: <span style={{ color: 'lightgreen' }}>{deepseekStatus}</span></p>
      </div>

      <div style={{ marginTop: '2rem' }}>
        <h3>下一步操作：</h3>
        <ol style={{ textAlign: 'left', maxWidth: '500px', margin: '0 auto' }}>
          <li>确保本地环境正常运行</li>
          <li>在 `src/App.jsx` 中添加真实的服务连接代码</li>
          <li>测试所有功能</li>
          <li>重新部署到云端</li>
        </ol>
      </div>
    </div>
  )
}

export default App