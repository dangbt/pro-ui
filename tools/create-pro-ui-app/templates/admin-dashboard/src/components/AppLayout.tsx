import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Layout, Button, useTheme } from '@dangbt/pro-ui'
import { LayoutDashboard, Users, Settings, Moon, Sun } from 'lucide-react'

const nav = [
  { label: 'Dashboard', href: '/dashboard', icon: <LayoutDashboard size={16} /> },
  { label: 'Users', href: '/users', icon: <Users size={16} /> },
  { label: 'Settings', href: '/settings', icon: <Settings size={16} /> },
]

export function AppLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const { theme, setTheme } = useTheme()
  const isDark = theme === 'dark'

  return (
    <Layout>
      <Layout.Sider>
        <Layout.Nav>
          <Layout.Nav.Group label="Main">
            {nav.map((item) => (
              <Layout.Nav.Item
                key={item.href}
                icon={item.icon}
                label={item.label}
                active={location.pathname === item.href}
                onClick={() => navigate(item.href)}
              />
            ))}
          </Layout.Nav.Group>
        </Layout.Nav>
      </Layout.Sider>
      <Layout.Body>
        <Layout.Header>
          <span className="font-bold text-primary text-lg tracking-tight">ProAdmin</span>
          <Button
            variant="ghost"
            size="sm"
            onPress={() => setTheme(isDark ? 'light' : 'dark')}
            aria-label="Toggle theme"
            className="ml-auto"
          >
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
          </Button>
        </Layout.Header>
        <Layout.Content>
          <Outlet />
        </Layout.Content>
      </Layout.Body>
    </Layout>
  )
}
